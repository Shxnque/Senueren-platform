import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Shield, ExternalLink, Layers,
  Terminal, Code2, Zap, Cpu, Network, GitBranch, BookOpen,
  ChevronRight, Server, Lock, Eye, Activity, LineChart, Compass,
  Radar, Binary, Boxes, Sparkles
} from "lucide-react";

/**
 * System detail pages — /quesen /shinren.
 *
 * PUBLIC surface. Every string in this file has been reviewed against the
 * public-safe whitelist. Internal doctrine language, production endpoints,
 * capital figures, campaign names, broker names, and enshrine internals are
 * kept in the sovereign repo and never rendered here.
 *
 * Aesthetic: deep navy background, blue-to-emerald gradient accents,
 * institutional restraint. No mascots, no exposed URLs.
 */

/* ── SEO helper ── */
const useSEO = ({ title, description, path = "/" }) => {
  useEffect(() => {
    const SITE_URL = "https://senueren.co.za";
    const fullUrl = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    document.title = title;
    const setMeta = (selector, attr, value) => {
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement(selector.startsWith("meta") ? "meta" : "link");
        const m = selector.match(/\[(.+?)="(.+?)"\]/);
        if (m) el.setAttribute(m[1], m[2]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };
    if (description) {
      setMeta('meta[name="description"]', "content", description);
      setMeta('meta[property="og:description"]', "content", description);
      setMeta('meta[name="twitter:description"]', "content", description);
    }
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[property="og:url"]', "content", fullUrl);
    setMeta('meta[name="twitter:url"]', "content", fullUrl);
    setMeta('link[rel="canonical"]', "href", fullUrl);
  }, [title, description, path]);
};

/* ── Section primitives ── */

const SectionHeader = ({ eyebrow, title, subtitle }) => (
  <div className="mb-14">
    <div className="h-px w-14 bg-gradient-to-r from-[#22D3EE] to-[#10B981] mb-6" />
    <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">{eyebrow}</p>
    <h2 className="text-3xl sm:text-4xl tracking-tight font-bold text-white font-['Outfit']">{title}</h2>
    {subtitle && (
      <p className="text-[#94A3B8] mt-4 max-w-2xl text-sm leading-relaxed">{subtitle}</p>
    )}
  </div>
);

const InfoCard = ({ icon, title, desc }) => (
  <div className="bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-6 hover:border-[#22D3EE]/30 transition-colors duration-300 h-full backdrop-blur">
    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1E3A8A]/40 to-[#065F46]/30 border border-white/10 flex items-center justify-center text-[#22D3EE] mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-white mb-2 font-['Outfit']">{title}</h3>
    <p className="text-sm text-[#94A3B8] leading-relaxed">{desc}</p>
  </div>
);

const CodeBlock = ({ children }) => (
  <pre className="bg-[#050B1A]/80 border border-white/[0.06] rounded-xl p-5 overflow-x-auto text-xs md:text-sm text-[#E2E8F0] leading-relaxed backdrop-blur">
    <code>{children}</code>
  </pre>
);

const StatusBadge = () => (
  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#10B981]/10 border border-[#10B981]/30 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#10B981]">
    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
    Operational
  </div>
);

const PillGroup = ({ items }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((it) => (
      <span key={it} className="px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-xs text-[#CBD5E1]">
        {it}
      </span>
    ))}
  </div>
);

/* ════════════════════════════════════════════════════════════════
   /quesen
════════════════════════════════════════════════════════════════ */

export const QuesenPage = () => {
  useSEO({
    title: "Quesen — Deterministic AI Agent Authorization, Governance & Decision Infrastructure",
    description: "Quesen is a deterministic decision infrastructure for autonomous agents. Same input, same decision, no LLM in the scoring path, signed receipts anyone can verify, and single-use execution grants an executor consumes before it acts.",
    path: "/quesen",
  });

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-24">

        {/* Hero */}
        <section>
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px w-14 bg-gradient-to-r from-[#22D3EE] to-[#10B981]" />
            <StatusBadge />
          </div>
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Risk Engineering</p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-bold text-white font-['Outfit'] leading-[1.05] max-w-4xl">
            The deterministic decision layer
            <span className="block bg-gradient-to-r from-[#4F8CFF] via-[#22D3EE] to-[#34D399] bg-clip-text text-transparent">
              for autonomous systems.
            </span>
          </h1>
          <p className="text-lg text-[#94A3B8] mt-8 max-w-2xl leading-relaxed">
            Quesen answers one question for every autonomous agent, <em>should this action proceed?</em>
            The answer is a signed, reproducible decision. Where an action must not run without approval,
            the executor demands an <a href="#grants" className="text-[#22D3EE] hover:text-[#34D399] font-medium">execution grant</a>:
            a single-use permission for one exact action, issued only on <code className="text-[#34D399]">PASS</code> and
            consumed right before execution. No LLM in the scoring path. No randomness.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/try" data-testid="quesen-hero-try-link" className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-[#050B1A] bg-gradient-to-r from-[#22D3EE] to-[#34D399] hover:shadow-[0_0_40px_rgba(34,211,238,0.35)] transition-all">
              Try Quesen free <ArrowRight size={16} />
            </Link>
            <Link to="/evidence" data-testid="quesen-hero-evidence-link" className="inline-flex items-center gap-2 px-6 py-3 border border-[#22D3EE]/30 bg-[#22D3EE]/[0.04] hover:border-[#22D3EE]/60 text-[#E2E8F0] rounded-full font-semibold text-sm transition-all">
              See the evidence <ArrowRight size={14} />
            </Link>
            <Link to="/quesen/servers" data-testid="quesen-hero-servers-link" className="inline-flex items-center gap-2 px-6 py-3 border border-white/10 hover:border-[#22D3EE]/40 text-[#E2E8F0] rounded-full font-semibold text-sm transition-all">
              Distribution &amp; Servers <ArrowRight size={14} />
            </Link>
            <Link to="/contact" data-testid="quesen-hero-enterprise-link" className="inline-flex items-center gap-2 px-6 py-3 border border-white/10 hover:border-[#22D3EE]/40 text-[#94A3B8] hover:text-[#E2E8F0] rounded-full font-semibold text-sm transition-all">
              Request enterprise access <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>

        {/* Why deterministic */}
        <section>
          <SectionHeader
            eyebrow="Positioning"
            title="Why deterministic trust matters."
            subtitle="Autonomous agents cannot delegate action-authority to a system they cannot audit. Every Quesen decision is reproducible in isolation."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoCard icon={<Eye size={22} />} title="Fully transparent" desc="Every response includes the engine version and the exact decision parameters. Nothing hidden, nothing implied." />
            <InfoCard icon={<Lock size={22} />} title="No LLM in decisions" desc="Zero probabilistic scoring. Boolean predicates only. No hallucination surface, no drift, no silent regressions." />
            <InfoCard icon={<Server size={22} />} title="Byte-identical replays" desc="Regression-tested on every commit. Two calls with the same input return the same decision. Always." />
          </div>
        </section>

        {/* Capabilities */}
        <section>
          <SectionHeader
            eyebrow="Capabilities"
            title="What ships today."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <InfoCard icon={<Shield size={22} />} title="Deterministic scoring" desc="Normalized-input decision engine combining structural, behavioural, and semantic signals via versioned rules." />
            <InfoCard icon={<GitBranch size={22} />} title="Conflict matrix" desc="An explicit, expanding set of adversarial-pattern predicates. Every trigger carries a stable ID and human-readable justification." />
            <InfoCard icon={<Lock size={22} />} title="Execution grants" desc="A signed, single-use grant bound to one exact action and one executor. Refused on anything but PASS, consumed atomically before execution. Live on the hosted engine." />
            <InfoCard icon={<Terminal size={22} />} title="MCP endpoint" desc="Hosted Model Context Protocol endpoint over Streamable HTTP at api.senueren.co.za/mcp. Eight tools: tsc_validate (TSC v2 decision with a signed receipt), grant_request and grant_consume (execution grants), which need an API key, plus validate, simulate, report, health, version. For MCP clients that support remote HTTP servers." />
            <InfoCard icon={<Code2 size={22} />} title="Framework surfaces" desc="Python · JavaScript / TypeScript · LangChain / LangGraph · CrewAI · AutoGen · raw HTTP." />
            <InfoCard icon={<Layers size={22} />} title="Multi-tenant + metered" desc="Per-key accounting, per-minute rate limiting, isolated key registries. Zero external dependencies for scale." />
          </div>
        </section>

        {/* Integration: decision guard */}
        <section>
          <SectionHeader eyebrow="Integration" title="Act only on a positive decision." subtitle="The guard is one comparison. Anything that is not an explicit go stops the action: REVIEW and SKIP on the risk score, REVIEW, BLOCK and SKIP on the security context." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-[#22D3EE] tracking-[0.2em] uppercase mb-3">Python</p>
              <CodeBlock>{`from quesen_sdk import QuesenClient

q = QuesenClient(api_key="…")

if q.validate(**signals).decision != "PROCEED":
    return  # REVIEW and SKIP both stop here`}</CodeBlock>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#22D3EE] tracking-[0.2em] uppercase mb-3">JavaScript / TypeScript</p>
              <CodeBlock>{`import { QuesenClient } from "quesen-sdk";

const q = new QuesenClient({ apiKey: process.env.QUESEN_API_KEY });

if ((await q.validate(signals)).decision !== "PROCEED") return;`}</CodeBlock>
            </div>
          </div>
          <p className="text-sm text-[#94A3B8] leading-relaxed mt-5 max-w-3xl" data-testid="quesen-two-surfaces-note">
            Two decision surfaces, two fixed vocabularies. <code className="text-[#E2E8F0]">POST /validate</code> (counterparty
            risk score) returns PROCEED, REVIEW or SKIP. <code className="text-[#E2E8F0]">POST /tsc/validate</code> (typed
            security context) returns PASS, REVIEW, BLOCK or SKIP with a signed receipt. A guard like this is advice
            followed by your own code. For enforcement, use a grant.
          </p>
        </section>

        {/* Execution grants */}
        <section id="grants" data-testid="quesen-grants-section">
          <SectionHeader
            eyebrow="Enforcement"
            title="Execution grants: the decision the executor can demand."
            subtitle="A decision alone is advice. A grant is a signed, single-use permission for one exact action, which the tool server, payment service or file service consumes before it acts."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <InfoCard icon={<Shield size={22} />} title="Issued on PASS only" desc="The engine evaluates the context itself. REVIEW, BLOCK and SKIP return 403 with the signed decision and no grant. A decision supplied by the caller is rejected." />
            <InfoCard icon={<Binary size={22} />} title="Bound to one action" desc="The grant carries the hash of subject, operation, target and parameters. Change any of them and consumption is refused, without burning the grant." />
            <InfoCard icon={<Lock size={22} />} title="One executor, one use" desc="Only the named executor account can consume it, once, in a single atomic step. A second attempt returns 409. Lifetime is 60 seconds by default, 300 at most." />
            <InfoCard icon={<Eye size={22} />} title="Signed both ways" desc="The grant and the consumption receipt are Ed25519-signed with a key used for nothing else. Revocable before use." />
          </div>
          <CodeBlock>{`import requests
API = "https://api.senueren.co.za"

# Agent: ask for a grant for one exact action
r = requests.post(f"{API}/tsc/grants", headers={"X-API-Key": AGENT_KEY}, json={
    "context":  tsc_context,          # the typed security context
    "action":   action,               # {subject, action, target, parameters}
    "audience": EXECUTOR_KEY_SHA256,  # the executor account this grant is for
})
if r.status_code != 200:              # REVIEW / BLOCK / SKIP -> 403, no grant
    raise PermissionError(r.json())
grant = r.json()["grant"]

# Executor: consume first, act second. Anything but 200 means do not run.
c = requests.post(f"{API}/tsc/grants/consume", headers={"X-API-Key": EXECUTOR_KEY},
                  json={"grant": grant, "action": action}, timeout=5)
if c.status_code != 200:
    raise PermissionError("no valid grant, action not executed")
run(action)`}</CodeBlock>
          <div className="mt-5 bg-[#0B1424]/70 border border-[#FBBF24]/25 rounded-xl p-5 backdrop-blur" data-testid="quesen-grants-boundary">
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              <span className="text-[#FBBF24] font-semibold">Where enforcement actually exists.</span> A grant protects an
              action only where the executor refuses to run it without a successful consume, and fails closed on any
              error or timeout. An executor that never asks is not protected. A valid signature checked offline shows who
              issued a grant, not that it is unused, so executors must consume, not just verify. Grants are
              available over HTTP and over MCP (<code className="text-[#E2E8F0]">quesen.grant_request</code>,{" "}
              <code className="text-[#E2E8F0]">quesen.grant_consume</code>); the SDK helpers and executor guards are in
              the public SDK repositories and not yet in the published packages. Sensitive actions (payments, code
              execution, data egress, writes) reach PASS only when an attester vouches for the authority. The hosted
              default registers none, so they stop at REVIEW or BLOCK until you onboard one, as described below.
            </p>
            <a href="https://github.com/Shxnque/quesen/blob/main/docs/execution-grants.md" target="_blank" rel="noreferrer" data-testid="quesen-grants-spec-link" className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[#22D3EE] hover:underline">
              Grant specification, error codes and threat model <ExternalLink size={13} />
            </a>
          </div>
        </section>

        {/* Attester onboarding */}
        <section id="attesters" className="scroll-mt-28" data-testid="quesen-attesters-section">
          <SectionHeader
            eyebrow="Onboarding"
            title="How a sensitive action reaches PASS."
            subtitle="The caller asking for a decision cannot vouch for itself. Authority for a payment, a write or an egress has to come from an attester: a key registered with the engine that signs a short-lived token for the scopes and destinations it is allowed to vouch for."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-6 backdrop-blur" data-testid="quesen-attester-sandbox">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#22D3EE] mb-2">Evaluating · free sandbox</p>
              <h3 className="text-lg font-bold text-white font-['Outfit'] mb-2">Self-attest in the sandbox</h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                A sandbox key registers one attester for itself with <code className="text-[#E2E8F0]">POST /sandbox/attesters</code>,
                signs a token, and can then take a sensitive action to PASS and receive a grant. It works only for the
                key that registered it, and every receipt and grant that relied on it is labelled{" "}
                <code className="text-[#E2E8F0]">sandbox_self_attested</code> inside the signed payload. It shows you
                the engine; it is not independent trust.
              </p>
              <Link to="/try" data-testid="quesen-attester-try-link" className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-[#22D3EE] hover:underline">Run it in the browser <ArrowRight size={13} /></Link>
            </div>
            <div className="bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-6 backdrop-blur" data-testid="quesen-attester-byo">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#34D399] mb-2">Pilots · by conversation</p>
              <h3 className="text-lg font-bold text-white font-['Outfit'] mb-2">Bring your own attester</h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                You run the attester (your identity provider, policy service or approval step) and keep its private key.
                You send us the public key and the scopes and hosts it may vouch for, in writing. We register it, and it
                appears at <code className="text-[#E2E8F0]">GET /tsc/version</code>. Decisions it supports carry no sandbox label.
              </p>
              <a href="https://github.com/Shxnque/quesen/blob/main/docs/attester-onboarding.md" target="_blank" rel="noreferrer" data-testid="quesen-attester-doc-link" className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-[#22D3EE] hover:underline">Attester onboarding guide <ExternalLink size={13} /></a>
            </div>
          </div>
        </section>

        {/* Plans: priced, bought by invoice */}
        <section id="plans" className="scroll-mt-28" data-testid="quesen-plans-section">
          <SectionHeader
            eyebrow="Plans"
            title="What each plan includes, and how to buy one."
            subtitle="The sandbox is free and immediate. Paid plans are bought by invoice: you ask, we send an invoice in US dollars, and your production key is issued when it is paid. There is no card checkout."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { n: "Sandbox", r: "Free, self-serve", f: ["Key in one call, no sign-up", "Risk score, typed security decisions, signed receipts", "Execution grants and sandbox self-attest", "30 requests a minute"], cta: { to: "/try", l: "Get a key" } },
              { n: "Starter", r: "$49 a month", f: ["One production key", "120 requests a minute", "25,000 calls a month", "Email support"] },
              { n: "Professional", r: "$249 a month", f: ["Agent fleets", "600 requests a minute", "250,000 calls a month", "Your own attester registered for a pilot"] },
              { n: "Enterprise", r: "$1,499 a month", f: ["3,000 requests a minute", "2,000,000 calls a month", "Written service terms and procurement paperwork", "Dedicated contact"] },
            ].map((p) => (
              <div key={p.n} className="bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-6 backdrop-blur flex flex-col" data-testid={`quesen-plan-${p.n.toLowerCase()}`}>
                <h3 className="text-lg font-bold text-white font-['Outfit']">{p.n}</h3>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#34D399] mt-1 mb-4">{p.r}</p>
                <ul className="space-y-2 flex-grow">
                  {p.f.map((x) => <li key={x} className="text-sm text-[#CBD5E1] leading-relaxed flex gap-2"><span className="text-[#22D3EE]">·</span>{x}</li>)}
                </ul>
                {p.cta ? (
                  <Link to={p.cta.to} data-testid={`quesen-plan-${p.n.toLowerCase()}-cta`} className="inline-flex items-center gap-1.5 mt-5 text-sm font-semibold text-[#22D3EE] hover:underline">
                    {p.cta.l} <ArrowRight size={13} />
                  </Link>
                ) : (
                  <a
                    href={`mailto:info@senueren.co.za?subject=${encodeURIComponent(`Quesen ${p.n} plan: invoice request`)}&body=${encodeURIComponent("Company or name to invoice:\nBilling email:\nPlan: " + p.n + "\nWhat the key will be used for:\nStart date wanted:\n")}`}
                    data-testid={`quesen-plan-${p.n.toLowerCase()}-cta`}
                    className="inline-flex items-center gap-1.5 mt-5 text-sm font-semibold text-[#22D3EE] hover:underline"
                  >
                    Request an invoice <ArrowRight size={13} />
                  </a>
                )}
              </div>
            ))}
          </div>
          <div id="plan-terms" className="scroll-mt-28 mt-6 bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-6 backdrop-blur" data-testid="quesen-plan-terms">
            <h3 className="text-lg font-bold text-white font-['Outfit'] mb-3">Plan terms</h3>
            <ul className="space-y-2 text-sm text-[#CBD5E1] leading-relaxed">
              <li><span className="text-white font-medium">What you get.</span> One production API key at the plan's rate limit, for the same engine and endpoints as the sandbox.</li>
              <li><span className="text-white font-medium">When it starts.</span> We reply to an invoice request within one working day. The key is issued within two working days of cleared payment, and the paid month starts the day the key is sent.</li>
              <li><span className="text-white font-medium">Renewal.</span> Nothing renews by itself. We send the next invoice seven days before the month ends; if it is not paid, the key is switched off at month end.</li>
              <li><span className="text-white font-medium">Cancellation.</span> By email at any time. The key works to the end of the paid month. A started month is not refunded; a month paid for but not started is refunded in full.</li>
              <li><span className="text-white font-medium">What is not automated yet.</span> The monthly call allowance is a limit in these terms, not a meter in the engine, and there is no automatic overage charge. If you outgrow a plan we move you to the next one with a new invoice.</li>
              <li><span className="text-white font-medium">Not for sale yet.</span> Call packs appear in the API catalogue but cannot be delivered against an invoice, so we do not sell them here.</li>
            </ul>
            <p className="text-xs text-[#94A3B8] mt-4">The same prices are served at <code className="text-[#E2E8F0]">GET /billing/plans</code>, which also states that plans are bought by invoice.</p>
          </div>
        </section>

        {/* Which key verifies what */}
        <section id="keys" data-testid="quesen-keys-section">
          <SectionHeader
            eyebrow="Verification"
            title="Four signatures, four keys."
            subtitle="Each artefact has its own key, so one cannot be passed off as another. Three are public-key signatures anyone can check offline. One is a server-held secret."
          />
          <div className="overflow-x-auto bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl backdrop-blur">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="text-xs tracking-[0.14em] uppercase text-[#8A98AD] border-b border-white/[0.08]">
                  <th className="py-3.5 px-5 font-semibold">Artefact</th>
                  <th className="py-3.5 px-5 font-semibold">Signature</th>
                  <th className="py-3.5 px-5 font-semibold">Keys published at</th>
                  <th className="py-3.5 px-5 font-semibold">Who can verify</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {[
                  ["Decision receipt (/tsc/validate)", "Ed25519", "GET /tsc/keys", "Anyone, offline"],
                  ["Execution grant and consumption receipt", "Ed25519, separate key", "GET /tsc/grants/keys", "Anyone can check the issuer offline. Only a successful consume shows the grant is unused, unexpired and unrevoked"],
                  ["Settlement receipt (/asp/redeem)", "Ed25519 envelope, separate key", "GET /asp/keys", "Anyone, offline"],
                  ["ASP quote, and the legacy signature field on settlement receipts", "HMAC-SHA256, server-held secret", "Not published (shared-secret scheme)", "Only the server: POST /asp/quotes/verify"],
                ].map((r) => (
                  <tr key={r[0]} className="border-b border-white/[0.05] last:border-0 align-top">
                    <td className="py-3.5 px-5 text-white font-medium">{r[0]}</td>
                    <td className="py-3.5 px-5 text-[#CBD5E1]">{r[1]}</td>
                    <td className="py-3.5 px-5"><code className="text-[#22D3EE] text-sm">{r[2]}</code></td>
                    <td className="py-3.5 px-5 text-[#94A3B8] leading-relaxed">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-[#94A3B8] leading-relaxed mt-5 max-w-3xl">
            A signature proves who issued a record and that it was not altered. It does not prove the inputs were true
            or that the action ran. The <code className="text-[#E2E8F0]">confidence</code> value on a decision is context
            completeness weighted by verified provenance, by a formula published at <code className="text-[#E2E8F0]">GET /tsc/ruleset</code>.
            It is not a probability, not authority, and no rule reads it. Risk is decided separately: the rules run in a
            fixed order and the first one that matches decides, so a BLOCK stands whatever the confidence is.
          </p>
          <a
            href="https://api.senueren.co.za/tsc/ruleset" target="_blank" rel="noreferrer" data-testid="quesen-ruleset-manifest-link"
            className="mt-6 block bg-[#0B1424]/70 border border-[#22D3EE]/30 rounded-2xl p-6 backdrop-blur hover:border-[#22D3EE]/60 transition-colors max-w-3xl"
          >
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#22D3EE] mb-2">Start here if you are reviewing Quesen</p>
            <h3 className="text-lg font-bold text-white font-['Outfit'] mb-2 inline-flex items-center gap-2">The ruleset manifest <ExternalLink size={15} /></h3>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Every rule the engine runs, in order: seven rules, first match decides, no model and no network in the
              decision. It defines what counts as an egress, publishes the confidence formula, and states the trust
              model: a caller cannot establish trust for its own decision. Served live with its hash at{" "}
              <code className="text-[#E2E8F0]">GET /tsc/ruleset</code>.
            </p>
          </a>
        </section>

        {/* MCP tool schemas */}
        <section id="mcp-tools" data-testid="quesen-mcp-tools-section">
          <SectionHeader
            eyebrow="MCP"
            title="Eight tools, and what each accepts."
            subtitle="The same schemas the endpoint returns to an MCP client on tools/list, readable here and at GET /mcp/tools without a client."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { n: "quesen.tsc_validate", k: "API key required", a: "tsc_version, subject, action, target, provenance, client_request_id", d: "Typed security context decision: PASS, REVIEW, BLOCK or SKIP with a signed receipt. Same code path as POST /tsc/validate." },
              { n: "quesen.grant_request", k: "API key required", a: "context, action, audience, ttl_seconds", d: "Evaluates the context and, on PASS only, issues a signed single-use grant bound to one action and one executor. Same code path as POST /tsc/grants." },
              { n: "quesen.grant_consume", k: "API key required", a: "grant, action", d: "Called by the executor right before it acts. Consumes the grant atomically or refuses. Same code path as POST /tsc/grants/consume." },
              { n: "quesen.validate", k: "No key", a: "domain_age_days, engagement_ratio, scam_keyword_count, client_request_id", d: "Counterparty risk score: PROCEED, REVIEW or SKIP. The earlier scoring engine, not a security-context check, and no signed receipt." },
              { n: "quesen.simulate", k: "No key", a: "domain_age_days, engagement_ratio, scam_keyword_count, weights_override, thresholds_override, client_request_id", d: "Counterfactual score under changed weights or thresholds, compared with the baseline." },
              { n: "quesen.report", k: "API key required", a: "request_id, outcome, notes, realized_pnl, elapsed_seconds, venue, signal_hash, client_request_id", d: "Outcome feedback for an earlier decision." },
              { n: "quesen.health", k: "No key", a: "none", d: "Liveness and engine version." },
              { n: "quesen.version", k: "No key", a: "none", d: "Engine configuration: weights, thresholds, versions." },
            ].map((t) => (
              <div key={t.n} className="bg-[#0B1424]/70 border border-white/[0.06] rounded-xl p-5 backdrop-blur" data-testid={`quesen-mcp-tool-${t.n.split(".")[1]}`}>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <code className="text-sm text-white font-medium">{t.n}</code>
                  <span className="text-xs text-[#8A98AD] whitespace-nowrap">{t.k}</span>
                </div>
                <p className="text-sm text-[#94A3B8] leading-relaxed mb-2">{t.d}</p>
                <p className="text-sm text-[#CBD5E1] leading-relaxed"><span className="text-[#8A98AD]">Arguments: </span><code>{t.a}</code></p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <a href="https://api.senueren.co.za/mcp/tools" target="_blank" rel="noreferrer" data-testid="quesen-mcp-live-schemas-link" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22D3EE] hover:underline">Live JSON schemas <ExternalLink size={13} /></a>
            <a href="https://github.com/Shxnque/quesen/blob/main/docs/mcp.md" target="_blank" rel="noreferrer" data-testid="quesen-mcp-docs-link" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22D3EE] hover:underline">MCP setup guide <ExternalLink size={13} /></a>
          </div>
        </section>

        {/* Public SDK repos */}
        <section>
          <SectionHeader eyebrow="Distribution" title="Public SDK repositories." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { name: "quesen-sdk-py", desc: "Official Python SDK.", url: "https://github.com/Shxnque/quesen-sdk-py" },
              { name: "quesen-langchain", desc: "LangChain / LangGraph tool integration.", url: "https://github.com/Shxnque/quesen-langchain" },
              { name: "quesen-crewai", desc: "CrewAI tool integration.", url: "https://github.com/Shxnque/quesen-crewai" },
              { name: "quesen-autogen", desc: "AutoGen v0.4+ function-tool integration.", url: "https://github.com/Shxnque/quesen-autogen" },
              { name: "quesen-sdk-js", desc: "Official JavaScript / TypeScript SDK. Published on npm (npm i quesen-sdk).", url: "https://github.com/Shxnque/quesen-sdk-js" },
              { name: "MCP · Streamable HTTP", desc: "Hosted endpoint at api.senueren.co.za/mcp. Configuration guide in the public repository.", url: "https://github.com/Shxnque/quesen/blob/main/docs/mcp.md" },
            ].map((r) => (
              <a key={r.name} href={r.url} target={r.url.startsWith("http") ? "_blank" : undefined} rel={r.url.startsWith("http") ? "noreferrer" : undefined} className="group bg-[#0B1424]/70 border border-white/[0.06] rounded-xl p-5 hover:border-[#22D3EE]/40 transition-all backdrop-blur">
                <div className="flex items-start justify-between mb-2">
                  <code className="text-sm text-white font-medium">{r.name}</code>
                  <ExternalLink size={14} className="text-[#94A3B8] group-hover:text-[#22D3EE] transition-colors" />
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{r.desc}</p>
              </a>
            ))}
          </div>
        </section>

        {/* Evidence bridge: ties the product page to its public proof */}
        <section>
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] p-8 md:p-10 bg-[#0B1424]/70 backdrop-blur" data-testid="quesen-evidence-bridge">
            <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ background: "radial-gradient(circle at 15% 20%, rgba(34,211,238,0.12), transparent 55%)" }} />
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Proof, not promises</p>
                <h3 className="text-2xl md:text-3xl font-bold text-white font-['Outfit'] mb-3">The engineering behind Quesen, in the open.</h3>
                <p className="text-[#94A3B8] text-sm leading-relaxed">
                  Merged upstream contributions, open pull requests, and a live decision engine you can probe
                  yourself. Every status is verified against live GitHub state, with nothing inflated. This is
                  the same evidence discipline Quesen applies to every decision.
                </p>
              </div>
              <Link to="/evidence" data-testid="quesen-evidence-bridge-cta" className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-[#050B1A] bg-gradient-to-r from-[#22D3EE] to-[#34D399] hover:shadow-[0_0_40px_rgba(34,211,238,0.35)] transition-all whitespace-nowrap">
                View the evidence <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* Enterprise CTA */}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] p-10 md:p-16 text-center bg-gradient-to-br from-[#0B1424] via-[#0D1E3A] to-[#052E2E]">
          <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ background: "radial-gradient(circle at 30% 20%, rgba(34,211,238,0.15), transparent 60%), radial-gradient(circle at 80% 80%, rgba(16,185,129,0.12), transparent 60%)" }} />
          <div className="relative">
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Selective engagement</p>
            <h2 className="text-3xl md:text-5xl font-bold text-white font-['Outfit'] mb-5 max-w-3xl mx-auto">
              Enterprise & institutional access is by conversation.
            </h2>
            <p className="text-[#94A3B8] max-w-2xl mx-auto mb-10 leading-relaxed">
              Every integration is deliberate. We prioritise partners whose autonomous systems cannot afford probabilistic risk.
            </p>
            <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-[#050B1A] bg-gradient-to-r from-[#22D3EE] to-[#34D399] hover:shadow-[0_0_40px_rgba(34,211,238,0.4)] transition-all">
              Start a conversation <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════════
   /shinren
════════════════════════════════════════════════════════════════ */

export const ShinrenPage = () => {
  useSEO({
    title: "Shinren — Protocol Intelligence & Security Research | Senueren",
    description: "Shinren is Senueren's security research infrastructure for autonomous on-chain systems. Evidence-first analysis, discipline-driven findings pipeline, gated on-chain triage.",
    path: "/shinren",
  });

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-24">

        <section>
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px w-14 bg-gradient-to-r from-[#22D3EE] to-[#10B981]" />
            <StatusBadge />
          </div>
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Protocol Intelligence</p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-bold text-white font-['Outfit'] leading-[1.05] max-w-4xl">
            Security research infrastructure
            <span className="block bg-gradient-to-r from-[#4F8CFF] via-[#22D3EE] to-[#34D399] bg-clip-text text-transparent">
              for the autonomous on-chain economy.
            </span>
          </h1>
          <p className="text-lg text-[#94A3B8] mt-8 max-w-2xl leading-relaxed">
            Shinren is Senueren's discipline-first analysis toolchain for on-chain protocols and autonomous smart-contract systems.
            Every finding is evidence-gated before it reaches a customer.
          </p>
        </section>

        <section>
          <SectionHeader eyebrow="Architecture" title="An analysis stack, not a scanner." subtitle="Composable subsystems that plug into a single, evidence-first findings pipeline." />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <InfoCard icon={<Radar size={22} />} title="Reconnaissance" desc="Automated scope profiling, contract family recognition and surface prioritisation before any deep analysis." />
            <InfoCard icon={<Binary size={22} />} title="Static analysis" desc="Multi-domain scanner suite covering privilege, reentrancy, access control, arithmetic, oracle exposure, and upgradeability." />
            <InfoCard icon={<Boxes size={22} />} title="Shared primitives" desc="Registry of semantic patterns so every scanner speaks a common language and findings compose cleanly." />
            <InfoCard icon={<Shield size={22} />} title="Findings schema" desc="Structured finding format with trust modelling and duplication-risk estimation. No noise reaches the report." />
            <InfoCard icon={<GitBranch size={22} />} title="Compilation orchestration" desc="Multi-version compiler management with source-vs-bytecode verification. Real bytecode against declared source." />
            <InfoCard icon={<Terminal size={22} />} title="Campaign orchestrator" desc="Runs a full-scope research campaign end-to-end. Optional operator notifications; discipline stays inside the toolchain." />
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="Discipline" title="Every finding is earned." subtitle="Findings are gated by a fixed evidence rulebook before they enter the submission queue. Claim without evidence is not admissible." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoCard icon={<Compass size={22} />} title="Evidence over conviction" desc="No finding ships without on-chain trigger, boundary condition, and impact evidence. Theory-only claims are rejected inside the toolchain." />
            <InfoCard icon={<Sparkles size={22} />} title="Defensibility gate" desc="Every submission passes a defensibility review, 'is this defensible to a protocol team?', before it leaves." />
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="Integration" title="Wired to Quesen." subtitle="Every submission-ready finding is validated by Quesen's deterministic decision engine before it exits the toolchain." />
          <div className="bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-8 backdrop-blur">
            <p className="text-[#94A3B8] text-sm leading-relaxed">
              Findings that Quesen returns <code className="text-[#22D3EE] px-1">SKIP</code> stay blocked pending revision.
              Findings that clear the gate enter the submission queue with a full audit trail. The result: fewer, higher-signal deliverables.
            </p>
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="Methodology" title="The evidence ladder." subtitle="Every finding is labelled at the rung actually reached. A source-level observation is never presented as a runtime vulnerability unless a proof-of-concept executes the fault." />
          <div className="flex flex-wrap items-center gap-2">
            {[
              ["Observed", "Seen in public source / design", "#94A3B8"],
              ["Reproduced", "Reproduced against the real code", "#FBBF24"],
              ["Runtime-confirmed", "PoC executes the fault", "#22D3EE"],
              ["Reported", "Filed responsibly to the owner", "#A78BFA"],
              ["Remediated", "Fix landed", "#34D399"],
              ["Retested", "Fix verified against the PoC", "#34D399"],
            ].map(([k, d, c], i, arr) => (
              <div key={k} className="flex items-center gap-2">
                <span className="inline-flex flex-col px-3 py-2 rounded-xl bg-white/[0.03] border" style={{ borderColor: `${c}44` }}>
                  <span className="text-[13px] font-bold font-mono" style={{ color: c }}>{k}</span>
                  <span className="text-[11px] text-[#8A98AD] leading-tight max-w-[150px]">{d}</span>
                </span>
                {i < arr.length - 1 && <ChevronRight size={13} className="text-[#334155]" />}
              </div>
            ))}
          </div>
          <p className="mt-6 text-[13px] text-[#8A98AD] leading-relaxed max-w-3xl">
            Active assessment of any system begins only inside a published program scope or a signed authorization; discovery records a request, it never starts an audit. Sensitive exploit detail is disclosed privately to the asset owner.
          </p>
        </section>

        <section>
          <SectionHeader eyebrow="Selected findings" title="Proven in public, at the rung we reached." subtitle="Public, verifiable engagements — including niche VMs (Soroban/Rust), not only EVM. The full record lives on the evidence page." />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { repo: "Zenith-options/contracts #120", rung: "Runtime-confirmed", rc: "#22D3EE", t: "Caller-supplied-authorizer vault drain (Soroban)", d: "CRITICAL: withdraw path trusted a caller-supplied authorizer, enabling a drain of another account's collateral. Reproduced with a native cross-contract Soroban PoC, then reported.", u: "https://github.com/Zenith-options/contracts/issues/120" },
              { repo: "veracindarella/votechain-contracts #92", rung: "Runtime-confirmed", rc: "#22D3EE", t: "Governance vote-weight recycling defeats quorum", d: "A single 100-token stake drove 300 votes and passed a 250-quorum proposal — no per-proposal snapshot. Elevated to a cargo-test PoC; snapshot-at-creation remediation posted.", u: "https://github.com/veracindarella/votechain-contracts/issues/92" },
              { repo: "Conrad-sudo/sh-protocol PR#2", rung: "Merge-ready", rc: "#34D399", t: "Per-key session-key scope (EIP-712 SessionGrant)", d: "Owner-signed, per-call (target, selector) scope for ERC-4337/7579 session keys; merge-ready library verified against the real Execution[] path. forge test 9/9 pass on solc 0.8.33.", u: "https://github.com/Conrad-sudo/sh-protocol/pull/2" },
              { repo: "CallistoSecurity #90 (ZINZ)", rung: "Retested", rc: "#34D399", t: "ERC-20 pre-audit — VERIFIED CLEAN, reproducibly", d: "solc-js recompile structurally matches on-chain bytecode; interface enumerated (ERC-20 + Burnable, 0 privileged selectors); delivered with a reproducible verify.py and an honestly-stated limitation.", u: "https://github.com/CallistoSecurity/Smart-contract-auditing/issues/90" },
              { repo: "open-trust-layer/protocol #35", rung: "Reported", rc: "#A78BFA", t: "Review-target source-binding inconsistency", d: "On an invited external review of a frozen commit, the in-tree security policy routed reviewers to closed trackers for a superseded target — a binding/identity-drift defect. Proposed a promotion-gate CI assertion.", u: "https://github.com/open-trust-layer/protocol/issues/35" },
              { repo: "Resomnium/cellos #1", rung: "Reported", rc: "#A78BFA", t: "Capability scope: substring bypass + fail-open", d: "Agent capability enforcement used substring containment and defaulted fail-open. Proposed a typed, segment-exact, fail-closed matcher plus a recomputable AuditEntry.", u: "https://github.com/Resomnium/cellos/issues/1" },
            ].map((f) => (
              <a key={f.repo} href={f.u} target="_blank" rel="noreferrer" className="group bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-6 hover:border-[#22D3EE]/40 transition-all backdrop-blur flex flex-col">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <code className="text-sm text-white font-semibold break-all">{f.repo}</code>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-[0.06em] uppercase whitespace-nowrap" style={{ color: f.rc, backgroundColor: `${f.rc}18`, border: `1px solid ${f.rc}44` }}>{f.rung}</span>
                </div>
                <h3 className="text-[15px] font-bold text-white font-['Outfit'] mb-2 leading-snug">{f.t}</h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed mb-4 flex-grow">{f.d}</p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] group-hover:gap-2.5 transition-all">View on GitHub <ExternalLink size={12} /></span>
              </a>
            ))}
          </div>
          <div className="mt-8">
            <Link to="/evidence" className="inline-flex items-center gap-2 text-sm font-semibold text-[#22D3EE] hover:gap-3 transition-all">See the full evidence record <ArrowRight size={16} /></Link>
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="Engagement" title="Who this is for." />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoCard icon={<Shield size={22} />} title="Protocol teams" desc="Pre-audit surface mapping, ongoing safety monitoring, deployment-gate reviews." />
            <InfoCard icon={<Eye size={22} />} title="Security consortia" desc="Discipline-first triage layer between raw findings and public disclosure." />
            <InfoCard icon={<Layers size={22} />} title="Autonomous agent operators" desc="Pre-flight validation on any contract an agent is about to interact with." />
          </div>
          <div className="mt-10">
            <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-[#050B1A] bg-gradient-to-r from-[#22D3EE] to-[#34D399] hover:shadow-[0_0_40px_rgba(34,211,238,0.35)] transition-all">
              Request briefing <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default QuesenPage;
