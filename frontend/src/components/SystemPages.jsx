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
    description: "Quesen is a deterministic decision infrastructure for autonomous agents. Same input, same decision, no LLM in the scoring path, fully replayable audit trail. Trusted by autonomous systems that cannot afford probabilistic risk.",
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
            No LLM in the scoring path. No randomness. Every response is fully reproducible and audit-ready.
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
            <InfoCard icon={<Network size={22} />} title="On-chain enrichment" desc="Optional, chain-agnostic enrichment across major EVM networks. Deterministic contract-state signals wired into the decision path." />
            <InfoCard icon={<Terminal size={22} />} title="MCP endpoint" desc="Hosted Model Context Protocol endpoint over Streamable HTTP at api.senueren.co.za/mcp. Six tools: tsc_validate (TSC v2 decision with a signed receipt, API key required), validate, simulate, report, health, version. For MCP clients that support remote HTTP servers." />
            <InfoCard icon={<Code2 size={22} />} title="Framework surfaces" desc="Python · JavaScript / TypeScript · LangChain / LangGraph · CrewAI · AutoGen · raw HTTP." />
            <InfoCard icon={<Layers size={22} />} title="Multi-tenant + metered" desc="Per-key pricing, per-minute rate limiting, isolated key registries. Zero external dependencies for scale." />
          </div>
        </section>

        {/* Three-line integration */}
        <section>
          <SectionHeader eyebrow="Integration" title="Three lines. Not more." subtitle="Identical pattern in every SDK. Stripe-style ergonomics, deterministic-agent posture." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-[#22D3EE] tracking-[0.2em] uppercase mb-3">Python</p>
              <CodeBlock>{`from quesen_sdk import QuesenClient

q = QuesenClient(api_key="…")

if q.validate(**signals).decision == "SKIP":
    return  # respect the deterministic answer`}</CodeBlock>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#22D3EE] tracking-[0.2em] uppercase mb-3">JavaScript / TypeScript</p>
              <CodeBlock>{`import { QuesenClient } from "quesen-sdk";

const q = new QuesenClient({ apiKey: process.env.QUESEN_API_KEY });

if ((await q.validate(signals)).decision === "SKIP") return;`}</CodeBlock>
            </div>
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
                  <span className="text-[12px] font-bold font-mono" style={{ color: c }}>{k}</span>
                  <span className="text-[10px] text-[#64748B] leading-tight max-w-[150px]">{d}</span>
                </span>
                {i < arr.length - 1 && <ChevronRight size={13} className="text-[#334155]" />}
              </div>
            ))}
          </div>
          <p className="mt-6 text-[12px] text-[#64748B] leading-relaxed max-w-3xl">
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
                <p className="text-[13px] text-[#94A3B8] leading-relaxed mb-4 flex-grow">{f.d}</p>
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
