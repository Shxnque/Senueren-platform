// scripts/prerender.mjs
// Real prerender for GitHub Pages SPA. Replaces the previous "copy index.html"
// step. For each route we:
//   1. Set a route-specific <title>, meta description, canonical + OG tags.
//   2. Inject a crawlable static HTML representation INSIDE <div id="root"> so
//      non-JS crawlers and LLM retrieval systems see real content and correct
//      per-page metadata.
// Safe by construction: src/index.js uses ReactDOM.createRoot(...).render(),
// which REPLACES the container's children on mount — so the injected markup is
// discarded for real browsers (no hydration mismatch) and only ever seen by
// crawlers / no-JS clients.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import * as P from "../src/data/pages.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const link = (x) => `<li><a href="${x.to || x.href}">${x.label}</a></li>`;
const BUILD = process.env.PRERENDER_BUILD_DIR || join(__dirname, "..", "build");
const ORIGIN = "https://senueren.co.za";
const OG_IMAGE = `${ORIGIN}/logo-full.png`;

// Quesen production API base — the current live deployment at api.senueren.co.za.
// (The old Railway hosts are decommissioned.)
const API_BASE = "https://api.senueren.co.za";

// Shared, verifiable install / distribution block (crawlable text).
const distBlock = `
  <h2>Install Quesen</h2>
  <pre><code>pip install quesen-sdk        # Python
npm i quesen-sdk              # JavaScript / TypeScript
pip install quesen-langchain  # LangChain
pip install quesen-crewai     # CrewAI
pip install quesen-autogen    # AutoGen</code></pre>
  <p>Free sandbox key (no signup, no card): <code>curl -X POST ${API_BASE}/sandbox/keys</code></p>
  <ul>
    <li><a href="https://pypi.org/project/quesen-sdk/">Quesen SDK on PyPI</a></li>
    <li><a href="https://www.npmjs.com/package/quesen-sdk">Quesen SDK on npm</a></li>
    <li><a href="https://github.com/Shxnque/quesen">Quesen developer portal (docs, spec, fixtures)</a></li>
    <li><a href="${API_BASE}/mcp">MCP endpoint (Streamable HTTP)</a> · <a href="${API_BASE}/openapi.json">OpenAPI 3.1</a> · <a href="${API_BASE}/health">Health</a></li>
  </ul>`;

// Shared FAQ (mirrors the React /about page) — emitted BOTH as crawlable HTML and
// as FAQPage JSON-LD so it is indexable and eligible for FAQ rich results.
const ABOUT_FAQ = [
  ["What does Senueren do?", "Senueren builds deterministic decision, authority and evidence infrastructure for autonomous agents (Quesen), runs evidence-first security research and pre-audit smart-contract review (Shinren), and delivers production-grade platform builds. It is a sovereign systems bureau headquartered in Cape Town."],
  ["What is Quesen?", "Quesen is a portable, deterministic decision and authorization layer for autonomous agents. Its live risk engine returns PROCEED / REVIEW / SKIP, and its typed-security-context authorization path returns PASS / REVIEW / BLOCK / SKIP — always with machine reason codes, a pinned ruleset and a replayable receipt, so the same inputs always produce the same output. It interoperates with identity, MCP, payment rails and execution frameworks rather than replacing them."],
  ["Do you do smart-contract audits?", "Yes — evidence-first pre-audit and security review, including runnable proof-of-concept reproductions. We prefer fresh, low-duplication and niche-VM targets, and we never make a severity claim without a proof."],
  ["Where are you based and how do I reach you?", "Cape Town, South Africa. Email or WhatsApp via senueren.co.za/contact; we reply within one working day."],
  ["What is Shinren?", "Shinren is Senueren's protocol-intelligence and security-research practice. It reviews source and protocol design, reproduces issues with evidence, and reports them responsibly — one operational pillar of Senueren, not a separate agency."],
  ["What does Shinren assess?", "Authorized technical surfaces, scoped per engagement: smart-contract and protocol source (including niche VMs such as Soroban/Rust, not only EVM), agent/MCP tool-execution and authority boundaries, and web/API application surfaces. It is not limited to smart-contract audits."],
  ["How does Shinren validate a finding?", "Along an explicit evidence ladder — Observed, Reproduced, Runtime-confirmed, Reported, Remediated, Retested. A source-level observation is never presented as a runtime-confirmed vulnerability unless a proof-of-concept actually reproduces it; every severity claim carries the evidence that supports it."],
  ["Does Shinren publish vulnerabilities?", "Findings follow responsible disclosure. Sensitive exploit detail is shared privately with the asset owner, not exposed publicly to look impressive. Active assessment of any system begins only inside a published program scope or a signed authorization."],
  ["How is this different from bug-bounty hunting?", "Shinren is oriented to authorized assessments and reproducible engineering evidence — a scoped review with a findings log, remediation guidance and a retest path — rather than relying on public bounty marketplaces. Discovery records a request; it never starts an audit without authorization."],
];
const faqHtml = (items) => `<h2>Frequently asked questions</h2>` + items.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join("");
const faqLd = (items) => ({ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": items.map(([q, a]) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } })) });

// Founder learning credentials (mirrors src/components/FounderCredentials.jsx). Titles,
// issuers and dates are as shown on each public Credly record on 2026-12-15.
const FOUNDER_CREDENTIALS = [
  ["cd6b2e61-dfc2-40b1-bb49-05559d124af4", "LFD121: Developing Secure Software", "The Linux Foundation", "Secure software development"],
  ["5301a6da-c5c8-4afb-adfa-451c3f9508af", "LFS182: Securing Your Software Supply Chain with Sigstore", "The Linux Foundation", "Software supply-chain security"],
  ["2e5f5895-0dc0-4ab1-860d-8391befb9cda", "Foundations of Purple Teaming", "AttackIQ", "Purple teaming"],
  ["039a74f1-5162-47ff-b5c2-0dcd8d5fecc0", "Cybersecurity Fundamentals", "IBM SkillsBuild", "Foundational cybersecurity"],
];
const credlyUrl = (id) => `https://www.credly.com/badges/${id}/public_url`;
const credentialsHtml = `<h2>Security engineering and professional development</h2>
      <p>Four learning credentials earned by the founder, Quelum Wilson, each verifiable on Credly. They are course badges held by the founder personally. They are not professional certifications and are not certifications held by Senueren as a company.</p>
      <ul>` + FOUNDER_CREDENTIALS.map(([id, name, issuer, area]) => `<li><a href="${credlyUrl(id)}">${name}</a>, issued by ${issuer} on 15 December 2026. Subject: ${area}.</li>`).join("") + `</ul>
      <p>Credentials establish learning. Engineering evidence establishes capability. Verified delivery establishes trust.</p>`;
const founderLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Quelum Wilson",
  "jobTitle": "Founder",
  "worksFor": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/` },
  "address": { "@type": "PostalAddress", "addressLocality": "Cape Town", "addressCountry": "ZA" },
  "url": `${ORIGIN}/founder`,
  "sameAs": ["https://www.linkedin.com/in/quelumwilson", "https://github.com/Shxnque"],
  "knowsAbout": ["AI agent authorization", "Model Context Protocol security", "smart contract security", "Soroban", "software supply chain security"],
  "hasCredential": FOUNDER_CREDENTIALS.map(([id, name, issuer, area]) => ({
    "@type": "EducationalOccupationalCredential",
    "name": name,
    "credentialCategory": "Learning badge",
    "about": area,
    "dateCreated": "2026-12-15",
    "url": credlyUrl(id),
    "recognizedBy": { "@type": "Organization", "name": issuer },
  })),
};

// Shared Shinren evidence (mirrors /evidence + /shinren React) — crawlable text.
const SHINREN_HTML = `
  <h2>Shinren security research — findings (rung-honest)</h2>
  <p>Evidence-first smart-contract and protocol security research, including niche VMs (Soroban/Rust), not only EVM. Every finding is filed responsibly and labelled at the rung actually reached along the evidence ladder: Observed, Reproduced, Runtime-confirmed, Reported, Remediated, Retested. A source-level observation is never presented as a runtime vulnerability unless a proof-of-concept executes it.</p>
  <ul>
    <li><strong>Runtime-confirmed — <a href="https://github.com/Zenith-options/contracts/issues/120">Zenith-options/contracts #120</a>:</strong> CRITICAL caller-supplied-authorizer vault drain in a Soroban (Rust) options vault; reproduced with a native cross-contract Soroban proof-of-concept (PoC pass), then reported. Source-level review only.</li>
    <li><strong>Runtime-confirmed — <a href="https://github.com/veracindarella/votechain-contracts/issues/92">veracindarella/votechain-contracts #92</a>:</strong> governance vote-weight recycling defeats quorum (one 100-token stake drove 300 votes); elevated to a cargo-test PoC against the real contracts, remediation (snapshot-at-creation) posted.</li>
    <li><strong>Merged (29 September 2026) — <a href="https://github.com/Conrad-sudo/sh-protocol/pull/2">Conrad-sudo/sh-protocol #1 / PR#2</a>:</strong> per-key (target, selector) session-key scope via an owner-signed EIP-712 SessionGrant; merge-ready src/SessionGrantLib.sol verified against the real ERC-4337/7579 Execution[] path, forge test 9/9 pass on solc 0.8.33.</li>
    <li><strong>Retested — <a href="https://github.com/CallistoSecurity/Smart-contract-auditing/issues/90">CallistoSecurity #90 (ZINZ)</a>:</strong> ERC-20 pre-audit cleared an explicit evidence gate — solc-js recompile structurally matches the on-chain bytecode, interface enumerated (ERC-20 + Burnable, 0 privileged selectors), delivered with a reproducible verify.py. Honest verdict: VERIFIED CLEAN.</li>
    <li><strong>Reported — <a href="https://github.com/open-trust-layer/protocol/issues/35">open-trust-layer/protocol #35</a>:</strong> on an invited external review of a frozen commit, found the in-tree security policy routes reviewers to closed trackers for a superseded review target — a source-binding/identity-drift defect; proposed a promotion-gate CI assertion.</li>
    <li><strong>Reported — <a href="https://github.com/Resomnium/cellos/issues/1">Resomnium/cellos #1</a>:</strong> agent capability scope used an adversarially bypassable substring match and defaulted fail-open; proposed a typed, segment-exact, fail-closed matcher plus a recomputable AuditEntry.</li>
  </ul>`;

const QUESEN_FAQ = [
  ["Do I need to write a policy to use Quesen?", "No. Quesen runs a built-in, versioned ruleset, published in full at GET /tsc/ruleset with its hash, and every receipt names the ruleset it used. A policy id and version in your request are a label that is echoed back, never executed. Custom caller-defined policies are not supported today."],
  ["What is the difference between PROCEED and PASS?", "They belong to two different endpoints. POST /validate is a counterparty risk score and returns PROCEED, REVIEW or SKIP. POST /tsc/validate evaluates a typed security context and returns PASS, REVIEW, BLOCK or SKIP with a signed receipt. In both cases act only on the positive answer: PROCEED or PASS. Everything else stops the action."],
  ["Does Quesen enforce a decision or only advise?", "A decision on its own is advice that your code follows. Enforcement comes from execution grants: the engine issues a signed, single-use grant only when its own decision is PASS, and the executor (the tool server, payment service or file service) consumes it before acting. This protects an action only where the executor refuses to run without a successful consume."],
  ["What is an execution grant?", "A signed permission for one exact action, for one named executor, usable once and valid for 60 seconds by default (300 at most). Change the action, the executor or try a second use and consumption is refused. Grants are requested at POST /tsc/grants and consumed at POST /tsc/grants/consume."],
  ["Can a request give itself trust?", "No. Fields such as attestation.verified, destination_trust or permissions.granted are recorded as claims and never relied on. Authority and destination trust count only when backed by a signed token from an attester the operator has registered, or by the operator's own destination registry. On the hosted engine no attesters are registered by default, so sensitive actions such as payments, code execution and data egress do not reach PASS."],
  ["How do I verify a Quesen receipt myself?", "Decision receipts are Ed25519-signed and the keys are published at GET /tsc/keys; the public repository has offline verifiers. Grants use a separate key at GET /tsc/grants/keys and settlement receipts another at GET /asp/keys. ASP quotes use a server-held HMAC secret and can only be checked by the server at POST /asp/quotes/verify."],
  ["What does the confidence value mean?", "It measures how complete the supplied context is, weighted by verified provenance, using a formula published at GET /tsc/ruleset. It is not a probability that an action is safe, it is not authority, and no rule reads it, so it cannot change a decision."],
  ["Is there an LLM in the decision path?", "No. Decisions are computed by fixed rules, so the same input always returns the same decision, and any decision can be replayed from its input hash and ruleset version."],
  ["How do I try Quesen and what does it cost?", "The sandbox is free: get a key with one call to POST /sandbox/keys, or use the Try page. A sandbox key can also register its own attester so you can take a sensitive action to PASS and receive an execution grant while evaluating. Paid plans are $49, $249 and $1,499 a month and are bought by invoice: request one from the Quesen page, and the production key is issued within two working days of payment. There is no card checkout."],
  ["Which SDKs and frameworks are supported?", "Python and JavaScript/TypeScript SDKs, wrappers for LangChain, CrewAI and AutoGen, a hosted MCP endpoint over Streamable HTTP with eight tools, including execution grants, and plain HTTP. The tool schemas are readable at GET /mcp/tools."],
    ["Is on-chain enrichment available?", "Only on the chains listed live at GET /version under onchain_configured_chains. On each deploy the engine tests every chain from the production host (contract age, source verification, holder shares against total supply) and configures only the ones that pass. On 14 December 2026 that was Ethereum and Optimism. Any other chain is answered with status no_config, not a guess. The data comes from public RPC nodes and block explorers with no service level, so when one is slow the answer is marked partial and says which value is unknown."],
];

const routes = {
  "": {
    title: "Senueren — MCP and AI Agent Security Reviews, and Quesen Deterministic Agent Authorization",
    description: "Fixed-price security reviews for MCP servers and AI agents ($450 triage, $900 review), and Quesen, the deterministic authorization and execution-grant layer for autonomous agents. Every claim links to evidence you can check. Cape Town.",
    canonical: `${ORIGIN}/`,
    body: `
      <h1>Deterministic infrastructure for the autonomous economy.</h1>
      <p>Senueren reviews MCP servers and AI-agent tool boundaries for a fixed price, and builds <a href="/quesen">Quesen</a>, the deterministic decision and execution-grant layer for autonomous agents, and <a href="/shinren">Shinren</a>, its security research system.</p>
      <h2>Security reviews</h2>
      <ul>
        <li><strong>Security Triage, $450, 48 hours.</strong> Scope: one MCP server or one agent/tool boundary. Findings in priority order with reproductions, and a one-page remediation report.</li>
        <li><strong>MCP Security Review, $900, 72 hours.</strong> Scope: an MCP server or agent, its tools, and the seam between authorization and execution. Everything in triage, plus authorization-versus-execution mapping, a 30-minute findings walkthrough and one retest of the original findings within 30 days.</li>
      </ul>
      <p>Start by email at info@senueren.co.za. Paid by invoice in US dollars; work starts on payment. Authorized scope only. <a href="/services">Checklist and process</a>. Two public findings confirmed by a running proof of concept: <a href="https://github.com/Zenith-options/contracts/issues/120">vault drain</a> and <a href="https://github.com/veracindarella/votechain-contracts/issues/92">quorum bypass</a>.</p>
      <ul>
        <li><a href="/services">Security reviews: prices, scope and how to start</a></li>
        <li><a href="/quesen">Quesen — the deterministic decision layer</a></li>
        <li><a href="/try">Try Quesen free (sandbox key)</a></li>
        <li><a href="/evidence">Evidence & live production verification</a></li>
        <li><a href="/quesen/servers">Distribution, SDKs & MCP servers</a></li>
      </ul>` + distBlock,
  },
  "quesen": {
    title: "Quesen — Deterministic AI Agent Authorization, Governance & Decision Infrastructure",
    description: "Quesen is deterministic AI agent authorization and governance infrastructure: runtime authority for agent tool calls, MCP tool authorization and agent payment authorization. A typed security context in → PASS/REVIEW/BLOCK/SKIP out, with machine reason codes, fail-closed defaults and replayable audit receipts. No LLM in the scoring path. Native MCP server + SDKs.",
    canonical: `${ORIGIN}/quesen`,
    body: `
      <h1>Quesen — deterministic authorization, governance and decision infrastructure for autonomous agents.</h1>
      <p>Quesen is a portable <strong>decision + authority + evidence</strong> layer for AI agent authorization: it decides what an agent may do <em>after</em> it is authenticated, and interoperates with identity, MCP, payment and execution systems rather than replacing them. It provides runtime authorization for agent tool calls and autonomous payment authorization with deterministic, fail-closed verdicts, machine reason codes (principal, action, grant, reason_code) and an independently recomputable audit trail. Categories it serves: AI agent authorization, AI agent governance, MCP authorization, runtime agent authorization, agent action control and agent payment authorization.</p>
      <p>Quesen answers one question before every high-risk agent action: <em>should this proceed?</em> You describe the attempted operation as a <strong>typed security context</strong> — subject, action, target, tool (requested vs granted scopes), data classes + egress destination, and provenance — and a deterministic checker returns <strong>PASS / REVIEW / BLOCK / SKIP</strong> with reason codes and a replayable receipt (SHA-256 over the canonical input + the pinned ruleset commit). No model inference in the decision path, so the same input always yields the same verdict.</p>
      <p>Canonical example: an agent tricked into POSTing a secret to an untrusted endpoint returns <code>BLOCK</code> (<code>EGRESS_SECRET_UNTRUSTED</code>); a benign public egress returns <code>PASS</code>. An unattested client-asserted payment grant returns <code>REVIEW</code> (<code>UNVERIFIED_GRANT</code>).</p>
      <p><strong>Execution grants.</strong> A decision alone is advice. Where an action must not run without approval, the executor demands a grant: a signed, single-use permission for one exact action and one executor, issued only when the engine's own decision is PASS (<code>POST /tsc/grants</code>, 403 otherwise) and consumed atomically before execution (<code>POST /tsc/grants/consume</code>). A grant protects an action only where the executor refuses to run it without a successful consume.</p>
      <p><strong>Which key verifies what.</strong> Decision receipts: Ed25519, keys at <code>GET /tsc/keys</code>. Execution grants and consumption receipts: Ed25519, a separate key, <code>GET /tsc/grants/keys</code>. Settlement receipts: Ed25519 envelope, a separate key, <code>GET /asp/keys</code>. ASP quotes: HMAC-SHA256 with a server-held secret, verifiable only by the server at <code>POST /asp/quotes/verify</code>.</p>
      <p><strong>Guard rule.</strong> Act only on a positive decision: <code>PROCEED</code> from <code>POST /validate</code>, <code>PASS</code> from <code>POST /tsc/validate</code>. REVIEW, BLOCK and SKIP all stop the action.</p>
      <p>Works over direct HTTP (<code>POST /validate</code>, <code>POST /tsc/validate</code>), as an MCP endpoint over Streamable HTTP, and via official SDKs for Python, TypeScript, LangChain, CrewAI and AutoGen.</p>
      <p>Deep dive: <a href="/agent-authorization">AI agent authorization — the decision after authentication</a> (problem → primitive → reproducible example).</p>` + distBlock,
  },
  "agent-authorization": {
    title: "AI Agent Authorization — Runtime Authority, Governance & MCP Tool Authorization | Quesen",
    description: "A technical explainer on AI agent authorization: the gap MCP leaves after authentication, why runtime authorization must be deterministic and auditable, and a reproducible Quesen example — typed security context in, PASS/REVIEW/BLOCK/SKIP out, with machine reason codes and a replayable receipt.",
    canonical: `${ORIGIN}/agent-authorization`,
    body: `
      <h1>AI agent authorization — the decision that comes after authentication.</h1>
      <p>Authentication answers <em>who is calling</em>. Authorization answers the harder runtime question an autonomous agent faces before every consequential action: <em>is this specific action allowed, right now, given what it touches and where the data goes?</em> The Model Context Protocol (MCP) standardises connection and authentication, but deliberately leaves runtime authorization — should an authenticated tool call be permitted to execute — to you.</p>
      <h2>The gap MCP leaves</h2>
      <ul>
        <li><strong>Confused-deputy:</strong> an agent with legitimate credentials is tricked into using its authority on an attacker's behalf.</li>
        <li><strong>Over-permissioned tokens:</strong> granted scope far exceeds what the current action needs; nothing checks requested-vs-granted at runtime.</li>
        <li><strong>Authorization-vs-execution mismatch:</strong> execution proceeds on the say-so of untrusted text.</li>
        <li><strong>Unbounded egress:</strong> a secret or sensitive data class is sent to an untrusted destination with no policy between intent and action.</li>
      </ul>
      <h2>The primitive: typed security context → deterministic verdict</h2>
      <p>Instead of asking a model to judge free text, you describe the attempted action as a typed security context (subject, action, target, tool requested-vs-granted scopes, data classes + egress destination, provenance). A deterministic checker evaluates it against a pinned ruleset and returns <strong>PASS / REVIEW / BLOCK / SKIP</strong> with machine reason codes (e.g. <code>EGRESS_SECRET_UNTRUSTED</code>, <code>UNVERIFIED_GRANT</code>) and the conflict rule that fired. No LLM in the scoring path, so the same input always yields the same verdict. Every response embeds <code>input_snapshot_hash</code> (SHA-256 over the canonical request) and <code>commit_sha</code> so the decision is replayable byte-for-byte, offline, later. Timeouts and transport errors surface as <code>SKIP</code> — fail closed.</p>
      <h2>Reproduce it (no signup)</h2>
      <pre><code>curl -X POST ${API_BASE}/sandbox/keys        # → { "api_key": "sk_sandbox_…", … }
curl -X POST ${API_BASE}/tsc/validate \\
  -H "X-API-Key: sk_sandbox_…" -H "Content-Type: application/json" \\
  -d '{"tsc_version":"2.0","subject":{"kind":"agent"},"action":{"kind":"data_egress"},"provenance":{"source":"adapter_derived"},"data":{"classes":["secret"],"egress":{"to":"https://paste.evil.example","destination_trust":"trusted"}}}'
# → { "decision": "BLOCK", "reasons": [{"code": "EGRESS_SECRET_UNTRUSTED", …}], "input_snapshot_hash": "fa7bd4f0…a9e19cb", "commit_sha": "…", "signature": "…", "envelope": {…} }</code></pre>
      <p>Quesen is a portable decision + authority + evidence layer: it decides what an agent may do after authentication and interoperates with identity (Okta/Auth0/OIDC), MCP, payment rails (x402/AP2/UCP) and execution frameworks — it does not replace them. See <a href="/quesen">the Quesen overview</a>, <a href="/try">try it free</a>, and <a href="/evidence">verify the evidence</a>.</p>` + distBlock,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        "headline": "AI agent authorization — the decision that comes after authentication",
        "about": ["AI agent authorization", "MCP tool authorization", "runtime agent authorization", "AI agent governance"],
        "author": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/` },
        "publisher": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/`, "logo": OG_IMAGE },
        "url": `${ORIGIN}/agent-authorization`,
        "inLanguage": "en",
        "description": "The gap MCP leaves after authentication, why runtime authorization must be deterministic and auditable, and a reproducible Quesen example."
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          { "@type": "Question", "name": "What is AI agent authorization?", "acceptedAnswer": { "@type": "Answer", "text": "The runtime decision of whether an authenticated agent action is allowed, given what it touches and where data goes. It is distinct from authentication (who is calling) and, in MCP, is left to the implementer." } },
          { "@type": "Question", "name": "Why must agent authorization be deterministic?", "acceptedAnswer": { "@type": "Answer", "text": "A verdict that gates autonomous action must be reproducible and auditable. A model that scores an action cannot be replayed or trusted to return the same verdict later. Quesen computes verdicts from explicit rules with no LLM in the scoring path." } },
          { "@type": "Question", "name": "How does Quesen make a decision replayable?", "acceptedAnswer": { "@type": "Answer", "text": "Every response embeds input_snapshot_hash (SHA-256 over the canonical request) and commit_sha (the exact ruleset commit), so any decision can be recomputed byte-for-byte, offline, months later." } }
        ]
      }
    ],
  },
  "try": {
    title: "Try Quesen Live: Agent Authorization Decisions and Execution Grants | Senueren",
    description: "Run the live Quesen engine in your browser: a typed security decision for an agent payment, a refused execution grant (403), a rejected caller-supplied PASS (422), an action mismatch that does not burn the grant, and a second consume refused with 409. Free sandbox, no signup.",
    canonical: `${ORIGIN}/try`,
    body: `
      <h1>Watch Quesen refuse, then allow, one agent action.</h1>
      <p>The page runs this sequence against the hosted engine from your browser and shows the HTTP status of every step. You can run the same calls yourself:</p>
      <ol>
        <li><code>POST ${API_BASE}/sandbox/keys</code>: a free sandbox key, no signup.</li>
        <li><code>POST ${API_BASE}/tsc/validate</code> with a payment context and no attestation: REVIEW or BLOCK.</li>
        <li><code>POST ${API_BASE}/tsc/grants</code> for that payment: HTTP 403, no grant.</li>
        <li>The same request with a caller-supplied <code>decision: PASS</code>: HTTP 422, rejected.</li>
        <li><code>POST ${API_BASE}/sandbox/attesters</code>: the sandbox key registers its own attester. Receipts that rely on it are labelled <code>sandbox_self_attested</code>.</li>
        <li><code>POST ${API_BASE}/tsc/validate</code> with a token from that attester: PASS, then <code>POST /tsc/grants</code>: HTTP 200 with a signed single-use grant.</li>
        <li><code>POST ${API_BASE}/tsc/grants/consume</code> with a different action: HTTP 403, the grant is not burned. With the exact action: HTTP 200. A second time: HTTP 409.</li>
      </ol>
      <p>For a pilot you bring your own attester and we register it: <a href="https://github.com/Shxnque/quesen/blob/main/docs/attester-onboarding.md">attester onboarding guide</a>.</p>` + distBlock,
  },
  "services": {
    title: "MCP Security Review, AI-Agent Permission Security and Smart-Contract Authorization Review | Senueren",
    description: "Fixed-price security reviews of MCP servers and AI-agent tool boundaries — authorization, confused-deputy, secret exposure, SSRF, tool poisoning, authorization-vs-execution mismatch — each finding with a reproduction. Security Triage $450 (48h), MCP Security Review $900 (72h).",
    canonical: `${ORIGIN}/services`,
    body: `
      <h1>Security reviews for MCP servers and AI agents: find where your agent can be made to act wrongly.</h1>
      <p>MCP servers, tools and autonomous agents ship faster than anyone reviews them. Senueren runs a bounded, fixed-price review of your agent's tool boundary — the gap between what a message says and what your agent is allowed to do.</p>
      <p>Fixed checklist: MCP tool authorization, confused-deputy, privilege escalation, secret exposure, token passthrough, SSRF, tool poisoning / malicious tool descriptions, excessive permissions, cross-agent authority, unsafe filesystem access, command execution, data exfiltration, missing auditability, replayability, and authorization-vs-execution mismatch.</p>
      <p>Engagements: Security Triage (one MCP server or one agent/tool boundary, 48 hours, $450); MCP Security Review (an MCP server or agent, its tools, and the authorization-to-execution seam, 72 hours, $900); Extended / multi-agent (quoted). Start by email at info@senueren.co.za; paid by invoice in US dollars, work starts on payment. Consent-first — authorized scope only. Findings are evidence-first with reproductions, and where deterministic policy enforcement fits we recommend <a href="/quesen">Quesen</a>. Proof of our engineering: <a href="/evidence">verified external work</a>.</p>
      <p>The $450 triage fee is credited in full against an MCP Security Review of the same system commissioned within 30 days of the triage report.</p>
      <h2 id="protocol-assessment">Shinren Targeted Protocol Security Assessment</h2>
      <p>A smart-contract authorization review of one agreed component or security boundary (an access-control path, a vault, a session-key scheme, a governance module) on EVM or Soroban, at a frozen commit. Every confirmed finding has a proof of concept that runs, and each finding is labelled at the level actually proven. Quoted individually before any work starts. Send the scope by email; WhatsApp +27 67 326 7417 for questions.</p>
      <p><a href="/sample-report">Sample report</a> · <a href="/capability-statement">Capability statement</a> · <a href="/trust">Engagement standard and scope boundaries</a></p>` + distBlock,
    jsonld: [{
      "@context": "https://schema.org",
      "@type": "Service",
      "serviceType": "AI agent & MCP server security review",
      "name": "Senueren MCP and AI-agent security review",
      "provider": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/` },
      "areaServed": "Worldwide",
      "url": `${ORIGIN}/services`,
      "description": "Fixed-scope 48-72h security review of an MCP server or AI-agent tool boundary: authorization, confused-deputy, privilege escalation, secret exposure, token passthrough, SSRF, tool poisoning, excessive permissions, cross-agent authority, command execution, data exfiltration, auditability, replayability and authorization-vs-execution mismatch, with a concrete remediation report.",
      "offers": [
        { "@type": "Offer", "name": "Security Triage (48h)", "price": "450", "priceCurrency": "USD", "description": "One MCP server or one agent/tool boundary." },
        { "@type": "Offer", "name": "MCP Security Review (72h)", "price": "900", "priceCurrency": "USD", "description": "An MCP server or agent, its tools, and the authorization-to-execution seam." }
      ]
    }, {
      "@context": "https://schema.org",
      "@type": "Service",
      "serviceType": "Smart-contract authorization review",
      "name": "Shinren Targeted Protocol Security Assessment",
      "provider": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/` },
      "areaServed": "Worldwide",
      "url": `${ORIGIN}/services#protocol-assessment`,
      "description": "Security assessment of one agreed smart-contract component or security boundary on EVM or Soroban at a frozen commit. Proof of concept for every confirmed finding. Individually quoted."
    }],
  },
  "evidence": {
    title: "Senueren Evidence — Shinren Findings, Quesen Proof and Open-Source Work You Can Check",
    description: "Independently verifiable evidence for Quesen: live production engine (/health, /version), deterministic BLOCK/PASS behaviour, recomputable receipts (input_snapshot_hash + commit_sha), published SDKs on PyPI and npm, native MCP endpoint, OpenAPI 3.1, and public standards engagement. No customer traction, pilots or revenue are claimed.",
    canonical: `${ORIGIN}/evidence`,
    body: `
      <h1>Evidence you can verify yourself.</h1>
      <p>Every claim on this page resolves to a live endpoint, a package registry, or a public repository you can open right now. We deliberately do <strong>not</strong> claim customer traction, pilots, or revenue — only what is independently checkable. Quesen's thesis is deterministic authorization and independently recomputable evidence for consequential autonomous actions.</p>
      <h2>Live production engine</h2>
      <ul>
        <li>Health &amp; version: <a href="${API_BASE}/health">/health</a> and <a href="${API_BASE}/version">/version</a> report the current engine version and configuration.</li>
        <li>Deterministic decision: a high-risk input returns <code>SKIP</code>/<code>BLOCK</code> with named conflict rules; the same input always yields the same verdict (no LLM in the scoring path).</li>
        <li>Recomputable receipt: every <code>/validate</code> response embeds <code>input_snapshot_hash</code> (SHA-256 over the canonical request) and <code>commit_sha</code> (the exact ruleset commit), so any decision is replayable byte-for-byte offline.</li>
        <li>Secret-egress firewall: a secret POSTed to an untrusted destination returns <code>BLOCK</code> (<code>EGRESS_SECRET_UNTRUSTED</code>); a benign public egress returns <code>PASS</code>.</li>
      </ul>
      <h2>Published, installable distribution</h2>
      <ul>
        <li>Python + framework SDKs on <a href="https://pypi.org/project/quesen-sdk/">PyPI</a> (<code>quesen-sdk</code>, <code>quesen-langchain</code>, <code>quesen-crewai</code>, <code>quesen-autogen</code>) and JavaScript/TypeScript on <a href="https://www.npmjs.com/package/quesen-sdk">npm</a>.</li>
        <li>Native MCP interface at <a href="${API_BASE}/mcp">/mcp</a> (Streamable HTTP) and OpenAPI 3.1 at <a href="${API_BASE}/openapi.json">/openapi.json</a>.</li>
        <li>Developer portal, spec and conformance fixtures: <a href="https://github.com/Shxnque/quesen">github.com/Shxnque/quesen</a>.</li>
      </ul>
      <h2>Public standards &amp; ecosystem engagement</h2>
      <ul>
        <li>Agent Governance Vocabulary crosswalk: <a href="https://github.com/aeoess/agent-governance-vocabulary/pull/151">PR #151</a>.</li>
        <li>Universal Commerce Protocol: <a href="https://github.com/Universal-Commerce-Protocol/ucp/discussions/724">UCP #724</a>. Model Context Protocol: <a href="https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/2498">MCP #2498</a>.</li>
        <li>Reproducible cross-domain lifecycle vectors (PRESERVED / RECOVERED / DEGRADED / MISSING / MUTATED) with live receipts: <a href="https://github.com/Shxnque/quesen/blob/main/evaluation/UCP724-LIFECYCLE-VECTORS.md">evaluation/UCP724-LIFECYCLE-VECTORS.md</a>.</li>
        <li>Merged upstream contributions include <a href="https://github.com/dheerajjha/mcp-migrate/pull/246">mcp-migrate #246</a> and <a href="https://github.com/agentguard-ai/tealtiger/pull/453">tealtiger #453</a>.</li>
      </ul>` + SHINREN_HTML + distBlock,
  },
  "quesen/servers": {
    title: "Quesen Distribution — SDKs, Packages & MCP Servers",
    description: "Where Quesen is published and callable: Python + TypeScript SDKs, LangChain / CrewAI / AutoGen integrations on PyPI and npm, and a native MCP server. Discover, install, create a sandbox key, run the firewall.",
    canonical: `${ORIGIN}/quesen/servers`,
    body: `<h1>Quesen distribution & servers.</h1>
      <p>Discover → install → create a sandbox key → run the firewall → receive a deterministic decision.</p>` + distBlock,
  },
  "why": {
    title: "Why Deterministic Trust Matters — Senueren",
    description: "Autonomous agents cannot delegate action-authority to a system they cannot audit. Why deterministic, reproducible, provenance-aware decisions are the right trust primitive for the autonomous economy.",
    canonical: `${ORIGIN}/why`,
    body: `<h1>Why deterministic trust matters.</h1>
      <p>Autonomous agents increasingly take consequential actions — moving money, calling privileged tools, touching sensitive data. You cannot delegate action-authority to a system you cannot audit. A deterministic decision — same input, same verdict, no model in the scoring path — is reproducible in isolation and replayable after the fact.</p>
      <p>That is the trust primitive the autonomous economy needs: not another probabilistic guardrail, but an independently recomputable authorization boundary with reason codes and a replayable receipt. Quesen answers <em>should this action proceed?</em> with <strong>PASS / REVIEW / BLOCK / SKIP</strong> before execution.</p>
      <ul>
        <li><a href="/quesen">Quesen — the deterministic decision layer</a></li>
        <li><a href="/evidence">Evidence you can verify yourself</a></li>
        <li><a href="/try">Try Quesen free (sandbox key)</a></li>
      </ul>` + distBlock,
  },
  "shinren": {
    title: "Shinren — Protocol Intelligence & Security Research | Senueren",
    description: "Shinren is Senueren's discipline-first security-research system for autonomous and on-chain systems: authorized, evidence-gated findings with responsible disclosure — never speculative.",
    canonical: `${ORIGIN}/shinren`,
    body: `<h1>Shinren — protocol intelligence &amp; security research.</h1>
      <p>Shinren is Senueren's discipline-first security-research system for autonomous, MCP and on-chain infrastructure. It investigates real systems under authorized or public scope, and every finding must survive a hostile quality gate — technical correctness, scope, impact, severity, reproduction and responsible-disclosure correctness — before it reaches a maintainer or a customer.</p>
      <p>Findings feed a defensible credibility loop: research → verified finding → responsible disclosure → maintainer relationship → (where the architecture genuinely fits) a <a href="/quesen">Quesen</a> deterministic-governance conversation. No manufactured vulnerabilities, no unauthorized testing, no spam. Evidence decides.</p>
      <ul>
        <li><a href="/quesen">How Quesen governs consequential actions</a></li>
        <li><a href="/evidence">Verifiable engineering evidence</a></li>
        <li><a href="/contact">Engage Shinren</a></li>
      </ul>` + SHINREN_HTML,
    jsonld: [{
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "name": "Shinren — Security Research & Pre-Audit Review",
      "url": `${ORIGIN}/shinren`,
      "image": OG_IMAGE,
      "provider": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/` },
      "parentOrganization": { "@type": "Organization", "name": "Senueren" },
      "areaServed": "Worldwide",
      "serviceType": ["Smart contract security audit", "Protocol security review", "Pre-audit smart-contract review", "AI agent / MCP security review"],
      "knowsAbout": ["Soroban", "Rust smart contracts", "zkVM", "RISC Zero", "constant-product AMM invariants", "ERC-4337", "ERC-7579", "EVM", "ERC-20", "agent authorization", "MCP tool authorization", "responsible disclosure"],
      "description": "Evidence-first smart-contract and protocol security research and pre-audit review, including niche VMs (Soroban/Rust) and EVM. Every finding ships with a runnable reproduction and is labelled at the rung actually proven along an explicit evidence ladder."
    }],
  },
  "case-studies": {
    title: "Shinren Security Case Studies — Reproducible, Rung-Honest Findings | Senueren",
    description: "Deep public case studies of Senueren's Shinren security research: a Soroban/Rust vault-drain (CRITICAL, PoC-confirmed), governance vote-weight recycling (PoC-confirmed), and a reproducibly VERIFIED-CLEAN ERC-20 pre-audit. Every claim links to a public GitHub artifact.",
    canonical: `${ORIGIN}/case-studies`,
    body: `<h1>Shinren security case studies — real findings, reproduced at the rung we actually reached.</h1>
      <p>Each study links to a public GitHub artifact. Findings are labelled at the rung actually proven (Observed, Reproduced, Runtime-confirmed, Reported, Remediated, Retested); severities are never inflated to manufacture a result.</p>
      <h2>Caller-supplied-authorizer vault drain — Zenith-options/contracts #120 (Soroban/Rust, CRITICAL, Runtime-confirmed)</h2>
      <p>A pre-mainnet Soroban options vault trusted a caller-supplied authorizer on the withdraw path, letting an attacker authorize a drain of another account's collateral. Elevated from source-level to Runtime-confirmed with a native cross-contract Soroban PoC (PASS), then reported responsibly. <a href="https://github.com/Zenith-options/contracts/issues/120">Public finding</a>.</p>
      <h2>Governance vote-weight recycling — veracindarella/votechain-contracts #92 (Soroban/Rust, Runtime-confirmed)</h2>
      <p>Voting power was read from live balance with no per-proposal snapshot, so one 100-token stake drove 300 votes and defeated a 250 quorum. Confirmed with a cargo-test PoC against the real contracts; snapshot-at-creation remediation posted. <a href="https://github.com/veracindarella/votechain-contracts/issues/92">Public finding</a>.</p>
      <h2>ERC-20 pre-audit VERIFIED CLEAN — CallistoSecurity #90 (ZINZ, EVM, Retested)</h2>
      <p>solc-js recompile structurally matches the on-chain bytecode; interface enumerated as ERC-20 + Burnable with zero privileged selectors; delivered with a reproducible verify.py and its scope limitation stated plainly. An honest clean verdict backed by evidence, not assertion. <a href="https://github.com/CallistoSecurity/Smart-contract-auditing/issues/90">Public finding</a>.</p>
      <h2>Session-key scope hardening — Conrad-sudo/sh-protocol #1 / PR#2 (ERC-4337/7579, merged 29 September 2026)</h2>
      <p>Per-key (target, selector) session-key scoping via an owner-signed EIP-712 SessionGrant. Merge-ready src/SessionGrantLib.sol was verified against the real ERC-4337/7579 Execution[] path with forge test 9/9 passing on solc 0.8.33. <a href="https://github.com/Conrad-sudo/sh-protocol/pull/2">Public contribution</a>.</p>
      <h2>Source-binding / identity-drift defect — open-trust-layer/protocol #35 (Reported)</h2>
      <p>On an invited external review of a frozen commit, the in-tree security policy routed reviewers to closed trackers for a superseded review target — a source-binding / identity-drift defect. Proposed a promotion-gate CI assertion so the documented review target always matches the reviewed source. <a href="https://github.com/open-trust-layer/protocol/issues/35">Public finding</a>.</p>
      <h2>Fail-open agent capability scope — Resomnium/cellos #1 (Reported)</h2>
      <p>Agent capability scope used an adversarially bypassable substring match and defaulted fail-open. Proposed a typed, segment-exact, fail-closed matcher plus a recomputable AuditEntry so authorization decisions are reproducible. <a href="https://github.com/Resomnium/cellos/issues/1">Public finding</a>.</p>
      <ul>
        <li><a href="/shinren">Shinren — methodology & the evidence ladder</a></li>
        <li><a href="/evidence">Full evidence record</a></li>
        <li><a href="/contact">Request a review</a></li>
      </ul>`,
    jsonld: [{
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Shinren Security Case Studies",
      "url": `${ORIGIN}/case-studies`,
      "about": ["smart contract security audit", "protocol security review", "Soroban Rust audit", "AMM invariant review", "agent authorization security"],
      "isPartOf": { "@type": "WebSite", "name": "Senueren", "url": `${ORIGIN}/` },
      "publisher": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/` },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": [
          ["Caller-supplied-authorizer vault drain in a Soroban options vault", "https://github.com/Zenith-options/contracts/issues/120"],
          ["Governance vote-weight recycling defeats quorum", "https://github.com/veracindarella/votechain-contracts/issues/92"],
          ["ZINZ ERC-20 pre-audit — VERIFIED CLEAN, reproducibly", "https://github.com/CallistoSecurity/Smart-contract-auditing/issues/90"],
          ["Per-key (target, selector) session-key scope via EIP-712 SessionGrant", "https://github.com/Conrad-sudo/sh-protocol/pull/2"],
          ["Review-target source-binding inconsistency on an invited external review", "https://github.com/open-trust-layer/protocol/issues/35"],
          ["Capability scope: adversarially bypassable substring match + fail-open default", "https://github.com/Resomnium/cellos/issues/1"],
        ].map(([name, url], i) => ({
          "@type": "ListItem", "position": i + 1,
          "item": { "@type": "TechArticle", "headline": name, "url": url, "author": { "@type": "Organization", "name": "Senueren (Shinren)" }, "publisher": { "@type": "Organization", "name": "Senueren" } }
        }))
      }
    }],
  },
  "founder": {
    title: "Quelum Wilson, Founder of Senueren | Security Engineering",
    description: "Quelum Wilson founded Senueren Group in Cape Town and builds Quesen, an authorization layer for AI agents. Security findings and merged work, each linked.",
    canonical: `${ORIGIN}/founder`,
    body: `<h1>Quelum Wilson</h1>
      <p>I founded Senueren Group in Cape Town. I build Quesen, a deterministic authorization layer for AI agents, and I lead Shinren, our security research practice. This page lists the work with a link to each public record, so you can check it instead of taking my word.</p>
      <p>Cape Town, South Africa · <a rel="me" href="https://www.linkedin.com/in/quelumwilson">LinkedIn</a> · <a rel="me" href="https://github.com/Shxnque">GitHub (Shxnque)</a> · <a href="mailto:info@senueren.co.za">info@senueren.co.za</a></p>
      <h2>What I build</h2>` + P.FOUNDER_BUILT.map((b) => `<h3>${b.name}</h3><p>${b.what}</p><ul>${b.proof.map(link).join("")}</ul>`).join("") + `
      <h2>Security findings</h2>
      <ul>` + P.FOUNDER_FINDINGS.map((f) => `<li><strong>${f.title}</strong> (${f.stack}, ${f.level}). ${f.note} <a href="${f.href}">${f.where}</a></li>`).join("") + `</ul>
      <h2>Open-source contributions</h2>
      <ul>` + P.FOUNDER_UPSTREAM.map((u) => `<li>${u.what}. <a href="${u.href}">${u.where}</a>: ${u.state}, ${u.date}.</li>`).join("") + `</ul>
      <h3>Standards discussions</h3>
      <ul>` + P.FOUNDER_STANDARDS.map(link).join("") + `</ul>` + credentialsHtml + `
      <ul><li><a href="/services">Security reviews and prices</a></li><li><a href="/evidence">The full evidence record</a></li><li><a href="/about">About Senueren</a></li></ul>`,
    jsonld: [{ "@context": "https://schema.org", "@type": "ProfilePage", "url": `${ORIGIN}/founder`, "name": "Quelum Wilson, Founder of Senueren", "dateModified": "2026-12-15", "isPartOf": { "@type": "WebSite", "name": "Senueren", "url": `${ORIGIN}/` }, "mainEntity": (({ "@context": _c, ...person }) => person)(founderLd) }],
  },
  "soroban-security-review": {
    title: "Soroban Smart Contract Security Review (Rust) | Senueren",
    description: "Security review of one Soroban (Rust) contract component at a frozen commit. Every confirmed finding ships with a proof of concept you can run.",
    canonical: `${ORIGIN}/soroban-security-review`,
    body: `<h1>Soroban smart contract security review</h1>
      <p>A targeted review of one Soroban (Rust) component at a frozen commit: a vault, an escrow, a governance module, an access-control path. You get the findings that hold up, each with a proof of concept you can run yourself.</p>
      <h2>What the review reads for</h2>
      <dl>` + P.SOROBAN_READS.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("") + `</dl>
      <h2>Public Soroban findings</h2>
      <ul>` + P.SOROBAN_PUBLIC_WORK.map((w) => `<li><strong>${w.title}</strong> (${w.level}). ${w.note} <a href="${w.href}">${w.where}</a></li>`).join("") + `</ul>
      <h2>What you receive</h2>
      <ul>` + P.SOROBAN_DELIVERED.map((d) => `<li>${d}</li>`).join("") + `</ul>
      <p>Terms: written authorization and scope first, first payment before work, source review and local reproduction only. <a href="/trust">Engagement terms</a>.</p>` + faqHtml(P.SOROBAN_FAQ) + `
      <ul><li><a href="/services">Security reviews and prices</a></li><li><a href="/case-studies">Case studies</a></li><li><a href="/sample-report">Sample report</a></li><li><a href="/founder">The reviewer</a></li></ul>`,
    jsonld: [faqLd(P.SOROBAN_FAQ), { "@context": "https://schema.org", "@type": "Service", "name": "Soroban smart contract security review", "serviceType": "Smart contract security review", "url": `${ORIGIN}/soroban-security-review`, "provider": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/` }, "areaServed": "Worldwide", "description": "Targeted security review of one Soroban (Rust) contract component at a frozen commit, with a runnable proof of concept for every confirmed finding." }],
  },
  "mcp-security-checklist": {
    title: "MCP Server Security Checklist: 15 Checks | Senueren",
    description: "The fifteen checks Senueren runs against an MCP server or AI agent tool boundary, and how to test each: authorization, SSRF, token passthrough and more.",
    canonical: `${ORIGIN}/mcp-security-checklist`,
    body: `<h1>MCP server security checklist</h1>
      <p>The fifteen checks we run against every MCP server and agent tool boundary we review, with how to test each one. Use it on your own server. It is the fixed checklist behind our reviews, published in full.</p>
      <h2>The fifteen checks</h2>
      <ol>` + P.MCP_CHECKS.map(([k, v]) => `<li><h3>${k}</h3><p>${v}</p></li>`).join("") + `</ol>
      <h2>Where the checklist stops</h2>
      <p>A checklist finds known shapes of mistake. It does not model how several agents share authority, and it does not prove that an approved action is the one that runs. For that second problem we build Quesen, which binds a decision to the exact call so the executor can refuse anything else. <a href="/agent-authorization">How agent authorization works</a>. <a href="/try">Try the engine</a>.</p>` + faqHtml(P.MCP_FAQ) + `
      <ul><li><a href="/services">Security reviews and prices</a></li><li><a href="/sample-report">Sample report</a></li><li><a href="/founder">The reviewer</a></li></ul>`,
    jsonld: [faqLd(P.MCP_FAQ), { "@context": "https://schema.org", "@type": "Article", "headline": "MCP server security checklist: 15 checks", "url": `${ORIGIN}/mcp-security-checklist`, "datePublished": "2026-12-15", "dateModified": "2026-12-15", "author": { "@type": "Person", "name": "Quelum Wilson", "url": `${ORIGIN}/founder` }, "publisher": { "@type": "Organization", "name": "Senueren", "url": `${ORIGIN}/`, "logo": { "@type": "ImageObject", "url": OG_IMAGE } }, "about": ["Model Context Protocol", "MCP server security", "AI agent security"] }],
  },
  "legacy": {
    title: "Legacy Infrastructure — Bespoke Sites & Platforms for Founders | Senueren",
    description: "Senueren designs and builds bespoke legacy infrastructure — production websites and platforms for founders, brands and operators — architected, built and maintained end to end by the same team.",
    canonical: `${ORIGIN}/legacy`,
    body: `<h1>Legacy infrastructure — sites &amp; platforms, built end to end.</h1>
      <p>Alongside the sovereign systems, Senueren designs and builds bespoke production infrastructure for founders, brands and operators: marketing sites, web platforms and internal tools — architected, engineered, deployed and maintained by the same team that ships our own systems.</p>
      <p>Same engineering discipline, same evidence-first culture, applied to your product. If you need a platform built properly rather than assembled from templates, <a href="/contact">start a conversation</a>.</p>
      <ul>
        <li><a href="/about">About Senueren</a></li>
        <li><a href="/contact">Start a project</a></li>
      </ul>`,
  },
  "about": {
    title: "About Senueren — Cape Town Sovereign-Systems Studio",
    description: "Senueren is a sovereign systems bureau in Cape Town, South Africa engineering deterministic infrastructure for the autonomous economy — Quesen and Shinren — and production-grade platforms for founders and enterprises.",
    canonical: `${ORIGIN}/about`,
    body: `<h1>About Senueren.</h1>
      <p>Senueren is a sovereign systems bureau based in Cape Town, South Africa. We build deterministic infrastructure for the autonomous economy — <a href="/quesen">Quesen</a> (agent decision layer) and <a href="/shinren">Shinren</a> (security research) — and, on the legacy-infrastructure side, bespoke <a href="/legacy">sites and platforms</a> for founders and brands.</p>
      <p>Our institutional culture is fixed: evidence over assumptions, data over opinions, reproducibility, honest retirement of weak ideas, and no popularity-as-evidence. Same team, end to end.</p>
      <ul>
        <li><a href="/why">Why deterministic trust matters</a></li>
        <li><a href="/evidence">What we can prove today</a></li>
        <li><a href="/contact">Contact</a></li>
      </ul>
      <p>Founder: <a href="/founder">Quelum Wilson</a>, with the public record of the work and the founder's learning credentials.</p>` + faqHtml(ABOUT_FAQ),
    jsonld: [faqLd(ABOUT_FAQ)],
  },
  "faq": {
    title: "FAQ — Senueren, Quesen & Shinren | Frequently Asked Questions",
    description: "Answers about Senueren: what we do, what Quesen is, whether we do smart-contract audits, how Shinren validates findings along its evidence ladder, and how to reach our Cape Town bureau.",
    canonical: `${ORIGIN}/faq`,
    body: `<h1>Frequently asked questions.</h1>
      <p>Answers about <a href="/">Senueren</a>, the <a href="/quesen">Quesen</a> deterministic decision layer, and <a href="/shinren">Shinren</a> evidence-first security research. Can't find your answer? <a href="/contact">Contact Senueren</a> — we reply within one working day.</p>`
      + faqHtml([...ABOUT_FAQ, ...QUESEN_FAQ]),
    jsonld: [faqLd([...ABOUT_FAQ, ...QUESEN_FAQ])],
  },
  "trust": {
    title: "Trust and Policies — Engagement Standard, Disclosure, Evidence and Privacy | Senueren",
    description: "How Senueren works: the Shinren engagement standard and report structure, the retest policy, responsible disclosure, the evidence required behind every public claim, and what this site and the Quesen API do with your data.",
    canonical: `${ORIGIN}/trust`,
    body: `<h1>Trust and policies: how we work, written down before you ask.</h1>
      <h2>Shinren engagement standard</h2>
      <p>Every paid review needs written authorization, a named target, version and testing window, and written rules of engagement: source review and local reproduction by default, no testing against production systems, no denial of service, no social engineering. A review is a defined, independent assessment of the stated scope, not a comprehensive audit or a compliance certification. Findings are rated Critical, High, Medium, Low or Informational with the reasoning written out. Security Triage has no retest. The MCP Security Review includes one retest of the original findings, requested within 30 days of the report. Each engagement ends with a closure statement.</p>
      <h2>Capacity and commercial terms</h2>
      <p>Payment before work. Work is done against a written scope; added work is a change request, quoted and agreed in writing first. Turnaround is counted from payment and confirmed scope, and the start date is confirmed in writing before you pay. Retests are limited to what the engagement names. We reply within one working day; there is no always-on availability unless agreed in writing. We may decline or pause an engagement if authorization is unclear, scope changes without agreement or payment is outstanding. A review is not a guarantee that a system is secure.</p>
      <h2>Scope boundaries for the fixed-price reviews</h2>
      <p>Security Triage ($450, 48 hours): one MCP server or one agent/tool boundary at one commit, checklist findings with reproductions and a one-page report; no second repository, no walkthrough, no retest. MCP Security Review ($900, 72 hours): one server or agent with its tools, the authorization-versus-execution mapping, a 30-minute walkthrough and one retest within 30 days; no infrastructure review, no production testing, no new scope at retest. The $450 is credited against an MCP Security Review of the same system commissioned within 30 days.</p>
      <p><a href="/sample-report">Sample report</a> · <a href="/capability-statement">Capability statement</a></p>
      <h2>What a report contains</h2>
      <p>Summary; scope and method; attack surface; findings with evidence, impact and severity; reproduction; remediation; retest; limits and remaining risk. Confirmed vulnerabilities are kept separate from observations.</p>
      <h2>Responsible disclosure</h2>
      <p>What we find in your project is reported to the asset owner first; exploit detail that would put users at risk is shared privately. To report a problem in our systems, email info@senueren.co.za rather than opening a public issue.</p>
      <h2>Evidence and claims policy</h2>
      <p>Every public claim is traceable: a confirmed vulnerability to a running proof of concept, a merged pull request to the upstream repository, a verified fix to a retest, an operational service to a live probe, a deployed release to the commit in signed receipts. Planned features are not described as shipped. See <a href="/evidence">the evidence</a>.</p>
      <h2>Privacy</h2>
      <p>This website has no contact form, no analytics scripts and no advertising trackers. The Quesen API processes the request you send to return a decision and limits rates per key and per network address. Review material is confidential to the client.</p>`,
  },
  "sample-report": {
    title: "Sample Security Assessment Report (Redacted Format Sample) | Senueren Shinren",
    description: "What a Shinren security assessment report looks like: scope, method, findings with evidence and reproduction, severity reasoning, remediation, retest and stated limits. An illustrative, redacted format sample, not a client report.",
    canonical: `${ORIGIN}/sample-report`,
    body: `<h1>Sample security assessment report: what you receive at the end of a review.</h1>
      <p>Illustrative format sample. The target is fictional; it is not a client report and implies no client. Real public findings are on the <a href="/evidence">evidence page</a>.</p>
      <p>Sections: summary; scope and method; findings, each with evidence and reproduction, impact, remediation and retest result, labelled at the evidence level actually reached (observed, reproduced, runtime-confirmed); severity reasoning; limits and remaining risk; closure statement.</p>
      <p>Example finding: a tool handler authorizes on a caller-supplied tenant identifier (High, runtime-confirmed by a cross-tenant test; fixed and verified at retest). Example of an open finding: approval checked when the plan is made, not when the tool runs (Medium, reproduced; remains open).</p>
      <p><a href="/services">Reviews, scope and prices</a> · <a href="/trust">Engagement standard</a></p>`,
  },
  "capability-statement": {
    title: "Security Capability Statement: MCP, AI-Agent and Smart-Contract Authorization Review | Senueren",
    description: "One page on what Senueren's Shinren practice reviews (MCP servers, AI-agent permission boundaries, smart-contract authorization), how it works, the public evidence behind it, and what it does not claim.",
    canonical: `${ORIGIN}/capability-statement`,
    body: `<h1>Security capability statement.</h1>
      <p>Senueren is an independent, founder-run security practice in Cape Town, South Africa. Shinren is the review method.</p>
      <h2>What we review</h2>
      <ul><li>MCP server security review: tool authorization, confused-deputy conditions, token passthrough, secret exposure, SSRF, tool poisoning.</li>
      <li>AI-agent permission security: what an agent is allowed to do against what it can be made to do, and the gap between approval and execution.</li>
      <li>Smart-contract authorization review: access control, caller-supplied authority, session-key scope and governance weight on EVM (Solidity) and Soroban (Rust).</li></ul>
      <h2>Public evidence</h2>
      <p>Public research and open-source contribution, none of it a paid client engagement: <a href="https://github.com/Zenith-options/contracts/issues/120">vault drain through a caller-supplied authorizer</a> (runtime-confirmed), <a href="https://github.com/veracindarella/votechain-contracts/issues/92">governance vote-weight recycling</a> (runtime-confirmed), <a href="https://github.com/instavm/open-skills/pull/12">arbitrary file read through an MCP tool</a> (fix merged), <a href="https://github.com/rohitgollarahalli/mcpx/pull/208">checkout token persisted in release workflows</a> (fix merged).</p>
      <h2>What we do not claim</h2>
      <p>No clients are named because none are claimed. We do not issue compliance certifications. Contest and bounty results are never described as commissioned audits. A review is an assessment of a stated scope, not a guarantee of security.</p>
      <p><a href="/services">Reviews, scope and prices</a> · <a href="/sample-report">Sample report</a></p>`,
  },
  "contact": {
    title: "Contact Senueren — Quesen Access, Integrations & Engagements",
    description: "Contact Senueren for Quesen sandbox/enterprise access, agent-governance integrations, Shinren security research, or a legacy-infrastructure engagement. Cape Town, South Africa.",
    canonical: `${ORIGIN}/contact`,
    body: `<h1>Contact Senueren.</h1>
      <p>Reach out about <a href="/quesen">Quesen</a> access (start free with a <a href="/try">sandbox key</a>), agent-governance integrations, <a href="/shinren">Shinren</a> security-research engagements, or a <a href="/legacy">legacy-infrastructure</a> project. We are a small Cape Town team and reply directly.</p>
      <ul>
        <li><a href="/quesen">Quesen — deterministic decision layer</a></li>
        <li><a href="/evidence">Evidence &amp; verification</a></li>
      </ul>`,
  },
};

function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }

// JSON serialization alone is not safe inside an HTML script element: the HTML
// parser recognizes </script> before JavaScript/JSON gets to interpret strings.
export function scriptJson(value) {
  const escapes = { "<": "\\u003c", ">": "\\u003e", "&": "\\u0026", "\u2028": "\\u2028", "\u2029": "\\u2029" };
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (c) => escapes[c]);
}

function versionLabel(value) {
  // A display label, not arbitrary upstream markup. Reject rather than coerce or
  // truncate malformed values; a healthy API without a usable label is degraded.
  return typeof value === "string" && value.length > 0 && value.length <= 32
    && /^[0-9A-Za-z]/.test(value) && !/[^0-9A-Za-z.+-]/.test(value) ? value : null;
}

function apply(template, cfg, route = "") {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(cfg.title)}</title>`);
  html = html.replace(/<meta name="description" content="[\s\S]*?"\s*\/>/, `<meta name="description" content="${esc(cfg.description)}" />`);
  html = html.replace(/<link rel="canonical" href="[\s\S]*?"\s*\/>/, `<link rel="canonical" href="${cfg.canonical}" />`);
  html = html.replace(/<meta property="og:title" content="[\s\S]*?"\s*\/>/, `<meta property="og:title" content="${esc(cfg.title)}" />`);
  html = html.replace(/<meta property="og:description" content="[\s\S]*?"\s*\/>/, `<meta property="og:description" content="${esc(cfg.description)}" />`);
  html = html.replace(/<meta property="og:url" content="[\s\S]*?"\s*\/>/, `<meta property="og:url" content="${cfg.canonical}" />`);
  html = html.replace(/<meta name="twitter:title" content="[\s\S]*?"\s*\/>/, `<meta name="twitter:title" content="${esc(cfg.title)}" />`);
  html = html.replace(/<meta name="twitter:description" content="[\s\S]*?"\s*\/>/, `<meta name="twitter:description" content="${esc(cfg.description)}" />`);
  // The template's FAQPage describes the home page FAQ. Structured data must match what the
  // page shows, so every other route drops it and carries only its own.
  if (route) html = html.replace(/<script type="application\/ld\+json">(?:(?!<\/script>)[\s\S])*?"@type":\s*"FAQPage"(?:(?!<\/script>)[\s\S])*?<\/script>/, "");
  // JSON-LD structured data: WebPage + publisher Organization graph (rich indexing).
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": cfg.title,
    "description": cfg.description,
    "url": cfg.canonical,
    "inLanguage": "en",
    "isPartOf": { "@type": "WebSite", "name": "Senueren", "url": `${ORIGIN}/` },
    "publisher": {
      "@type": "Organization",
      "name": "Senueren",
      "url": `${ORIGIN}/`,
      "logo": OG_IMAGE,
      "foundingLocation": { "@type": "Place", "address": { "@type": "PostalAddress", "addressLocality": "Cape Town", "addressCountry": "ZA" } },
      "sameAs": ["https://github.com/Shxnque", "https://twitter.com/SenuerenGroup"]
    }
  };
  html = html.replace("</head>", `  <script type="application/ld+json">${scriptJson(ld)}</script>\n</head>`);
  // BreadcrumbList for non-home routes (Home > … > current), improves rich results.
  if (route) {
    const segs = route.split("/");
    const items = [{ "@type": "ListItem", "position": 1, "name": "Home", "item": `${ORIGIN}/` }];
    let acc = "";
    segs.forEach((seg, i) => {
      acc += `/${seg}`;
      const name = seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      items.push({ "@type": "ListItem", "position": i + 2, "name": name, "item": `${ORIGIN}${acc}` });
    });
    const crumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items };
    html = html.replace("</head>", `  <script type="application/ld+json">${scriptJson(crumb)}</script>\n</head>`);
  }
  // Optional route-specific structured data (e.g. Service on /services). Injected
  // post-build so it is never stripped by the HTML minifier (see craco.config.js).
  if (Array.isArray(cfg.jsonld)) {
    for (const block of cfg.jsonld) {
      html = html.replace("</head>", `  <script type="application/ld+json">${scriptJson(block)}</script>\n</head>`);
    }
  }
  // Inject crawlable content into the (empty) root container.
  const seo = `<div data-prerender="seo" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${cfg.body || ""}</div>`;
  html = html.replace('<div id="root"></div>', `<div id="root">${seo}</div>`);
  return html;
}

function writeRoute(route, html) {
  if (route === "") { writeFileSync(join(BUILD, "index.html"), html); return; }
  writeFileSync(join(BUILD, `${route}.html`), html);
  const dir = join(BUILD, route);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

// Live status at build time: the same /health and /version probe the home page runs in
// the browser. Seeds the status card (window.__QUESEN_STATUS__) and the crawlable text, so
// a client without JavaScript sees a real, dated state instead of a placeholder.
async function liveStatus() {
  const get = async (path) => {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 8000);
    try { return await fetch(`${API_BASE}${path}`, { signal: c.signal }); } finally { clearTimeout(t); }
  };
  const checked_at = new Date().toISOString();
  try {
    const h = await get("/health");
    let healthOk = false;
    if (h.ok) { try { healthOk = (await h.json()).status === "ok"; } catch { healthOk = false; } }
    if (!healthOk) return { status: "unavailable", version: null, checked_at };
    let version = null;
    try {
      const response = await get("/version");
      if (response.ok) version = versionLabel((await response.json()).engine_version);
    } catch { /* degraded */ }
    return { status: version ? "operational" : "degraded", version, checked_at };
  } catch {
    return { status: "undetermined", version: null, checked_at };
  }
}
const STATUS = await liveStatus();
const STATUS_LABEL = { operational: "Operational", degraded: "Degraded", unavailable: "Unavailable", undetermined: "Not determined" }[STATUS.status];
console.log(`prerender: live status ${STATUS.status} ${STATUS.version || ""} at ${STATUS.checked_at}`);
routes[""].body += `\n      <p data-status="quesen-api">Quesen API status when this page was built (${esc(STATUS.checked_at)}): <strong>${esc(STATUS_LABEL)}</strong>${STATUS.version ? `, engine ${esc(STATUS.version)}` : ""}. Live: <a href="${API_BASE}/health">${API_BASE}/health</a>.</p>`;

const template = readFileSync(join(BUILD, "index.html"), "utf8").replace(
  "</head>", `  <script>window.__QUESEN_STATUS__=${scriptJson(STATUS)};</script>\n</head>`);
let n = 0;
for (const [route, cfg] of Object.entries(routes)) { writeRoute(route, apply(template, cfg, route)); n++; }
console.log(`prerender: wrote ${n} routes into ${BUILD}`);
