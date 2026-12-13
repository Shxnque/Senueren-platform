import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Mail, MessageCircle } from "lucide-react";

/**
 * /sample-report        Illustrative, redacted Shinren assessment report (format sample).
 * /capability-statement One-page security capability statement.
 * PUBLIC. Mirrored in scripts/prerender.mjs. Claims here follow /trust: nothing unshipped,
 * no clients implied, findings labelled only at the level proven.
 */

const SITE_URL = "https://senueren.co.za";
const CONTACT_EMAIL = "info@senueren.co.za";
const WA = `https://wa.me/27673267417?text=${encodeURIComponent("Hi Senueren, I have a question about a security review.")}`;
const scopeMail = (subject) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
  "Repository, commit and component in scope:\nI own it or it is inside a published program (yes/no):\nWhat worries you most:\nDeadline, if any:\n")}`;

const useSEO = ({ title, description, path }) => {
  useEffect(() => {
    document.title = title;
    const set = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val); };
    set('meta[name="description"]', "content", description);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", description);
    set('meta[property="og:url"]', "content", `${SITE_URL}${path}`);
    set('link[rel="canonical"]', "href", `${SITE_URL}${path}`);
  }, [title, description, path]);
};

const Shell = ({ eyebrow, title, lead, children }) => (
  <div className="min-h-screen pt-28 pb-24">
    <div className="max-w-4xl mx-auto px-6 md:px-12">
      <div className="h-px w-14 bg-gradient-to-r from-[#22D3EE] to-[#10B981] mb-6" />
      <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">{eyebrow}</p>
      <h1 className="text-4xl md:text-5xl tracking-tight font-bold text-white font-['Outfit'] leading-[1.08]">{title}</h1>
      <p className="text-base md:text-lg text-[#94A3B8] mt-6 max-w-3xl leading-relaxed">{lead}</p>
      <div className="mt-10 space-y-6">{children}</div>
    </div>
  </div>
);

const Block = ({ title, children, testid }) => (
  <section className="bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-6 md:p-8 backdrop-blur" data-testid={testid}>
    <h2 className="text-base md:text-lg font-bold text-white font-['Outfit'] mb-3">{title}</h2>
    <div className="text-sm text-[#CBD5E1] leading-relaxed space-y-3">{children}</div>
  </section>
);

const Contact = ({ subject, testid }) => (
  <div className="flex flex-wrap gap-3" data-testid={testid}>
    <a href={scopeMail(subject)} data-testid={`${testid}-email`} className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#050B1A] bg-gradient-to-r from-[#22D3EE] to-[#34D399]">
      <Mail size={15} /> Send scope by email
    </a>
    <a href={WA} target="_blank" rel="noreferrer" data-testid={`${testid}-whatsapp`} className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[#E2E8F0] border border-[#34D399]/40 hover:border-[#34D399] transition-colors">
      <MessageCircle size={15} /> Ask on WhatsApp
    </a>
  </div>
);

const FINDINGS = [
  { id: "F-01", sev: "High", rung: "Runtime-confirmed", title: "Tool handler authorizes on a caller-supplied tenant identifier",
    ev: "tools/export.py line 41 reads tenant_id from the tool arguments and passes it to the storage query. test_f01_cross_tenant.py creates two tenants and reads tenant B's export with tenant A's session. Result: 1 passed.",
    impact: "Any authenticated caller, or a prompt-injected agent acting for one, reads another tenant's exports.",
    fix: "Derive the tenant from the authenticated session, not from arguments. Reject a mismatching argument with an error.",
    retest: "Fixed at commit [redacted]. The original test now fails with 403, as intended. Verified." },
  { id: "F-02", sev: "Medium", rung: "Reproduced", title: "Approval is checked when the plan is made, not when the tool runs",
    ev: "The approval record stores a plan id. execute_step() does not compare the approved parameters with the parameters it runs. Reproduced locally by editing the amount between approval and execution.",
    impact: "An approved small action can be executed as a larger one. Not exercised against a live system.",
    fix: "Bind approval to a hash of the exact action and check it at execution, or consume a single-use grant for that action.",
    retest: "Not fixed at retest. Remains open; owner accepted the risk until the next release." },
  { id: "O-01", sev: "Observation", rung: "Observed", title: "Tool descriptions are loaded from a remote manifest without a pin",
    ev: "Seen in source only. No exploit attempted and none claimed.",
    impact: "If the manifest host is compromised, descriptions shown to the model can change. Likelihood not assessed.",
    fix: "Pin the manifest by hash and review changes.",
    retest: "Out of retest scope." },
];

export const SampleReportPage = () => {
  useSEO({
    title: "Sample Security Assessment Report (Redacted Format Sample) | Senueren Shinren",
    description: "What a Shinren security assessment report looks like: scope, method, findings with evidence and reproduction, severity reasoning, remediation, retest and stated limits. An illustrative, redacted format sample, not a client report.",
    path: "/sample-report",
  });
  return (
    <Shell eyebrow="Shinren · sample report" title="What you receive at the end of a review."
      lead="This is a format sample. The target is fictional and the findings were written to show how evidence, severity and limits are presented. It is not a client report and it implies no client. Real public findings, each labelled at the level actually proven, are on the evidence page.">
      <div className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/[0.05] p-4 text-sm text-[#FBBF24]" data-testid="sample-report-disclaimer">
        Illustrative sample. Fictional target. Names, commits and file paths are placeholders.
      </div>
      <Block title="1. Summary" testid="sample-report-summary">
        <p>Review of one MCP server (&quot;[redacted] export server&quot;) at commit [redacted], 72-hour MCP Security Review. Two findings and one observation. One High finding was fixed and verified at retest. One Medium finding remains open.</p>
      </Block>
      <Block title="2. Scope and method">
        <p><span className="text-white font-semibold">In scope:</span> the MCP server repository at the named commit, its seven tools, and the approval-to-execution path. <span className="text-white font-semibold">Out of scope:</span> the hosting account, the model provider, third-party dependencies beyond their use in the handlers, production data.</p>
        <p><span className="text-white font-semibold">Method:</span> source review against the fixed fifteen-point checklist, local reproduction in a clean checkout, one proof-of-concept test per confirmed finding. No testing against production.</p>
      </Block>
      <Block title="3. Findings" testid="sample-report-findings">
        <div className="space-y-5">
          {FINDINGS.map((f) => (
            <div key={f.id} className="border-t border-white/[0.06] pt-4 first:border-0 first:pt-0" data-testid={`sample-report-${f.id.toLowerCase()}`}>
              <p className="text-white font-semibold">{f.id} · {f.title}</p>
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#22D3EE] mt-1">{f.sev} · evidence level: {f.rung}</p>
              <p className="mt-2"><span className="text-[#8A98AD]">Evidence and reproduction: </span>{f.ev}</p>
              <p><span className="text-[#8A98AD]">Impact: </span>{f.impact}</p>
              <p><span className="text-[#8A98AD]">Remediation: </span>{f.fix}</p>
              <p><span className="text-[#8A98AD]">Retest: </span>{f.retest}</p>
            </div>
          ))}
        </div>
      </Block>
      <Block title="4. Severity reasoning">
        <p>Each rating states impact and exploitability separately so you can disagree with it. F-01 is High, not Critical, because exploitation needs an authenticated session. An observation is something seen in source that was not reproduced; it is never counted as a vulnerability.</p>
      </Block>
      <Block title="5. Limits and remaining risk">
        <p>This is an independent assessment of the stated scope at the stated commit over 72 hours. It is not a comprehensive audit, not a certification, and not a guarantee that the system is free of vulnerabilities. Code outside the scope and changes after the commit were not assessed. F-02 remains open.</p>
      </Block>
      <Block title="6. Closure statement">
        <p>Fixed and verified: F-01. Open, risk accepted by the owner: F-02. Not retested: O-01. Engagement closed on [date].</p>
      </Block>
      <div className="flex flex-wrap gap-x-6 gap-y-3 items-center">
        <Contact subject="Security review: scope request" testid="sample-report-contact" />
        <Link to="/evidence#shinren" data-testid="sample-report-evidence-link" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22D3EE] hover:underline">Real public findings <ArrowRight size={13} /></Link>
        <Link to="/trust" data-testid="sample-report-trust-link" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22D3EE] hover:underline">Engagement standard <ArrowRight size={13} /></Link>
      </div>
    </Shell>
  );
};

const PROOF = [
  ["Caller-supplied authorizer lets an attacker drain another account's collateral (Soroban options vault, pre-mainnet source review)", "Runtime-confirmed", "https://github.com/Zenith-options/contracts/issues/120"],
  ["Governance vote-weight recycling defeats quorum (Soroban)", "Runtime-confirmed", "https://github.com/veracindarella/votechain-contracts/issues/92"],
  ["Arbitrary file read through an MCP-exposed tool, fix merged upstream", "Remediated", "https://github.com/instavm/open-skills/pull/12"],
  ["Release workflows persisted the checkout token, fix merged upstream", "Remediated", "https://github.com/rohitgollarahalli/mcpx/pull/208"],
  ["ERC-20 pre-audit closed as verified clean with a reproducible bytecode match", "Retested", "https://github.com/CallistoSecurity/Smart-contract-auditing/issues/90"],
];

export const CapabilityPage = () => {
  useSEO({
    title: "Security Capability Statement: MCP, AI-Agent and Smart-Contract Authorization Review | Senueren",
    description: "One page on what Senueren's Shinren practice reviews (MCP servers, AI-agent permission boundaries, smart-contract authorization), how it works, the public evidence behind it, and what it does not claim.",
    path: "/capability-statement",
  });
  return (
    <Shell eyebrow="Shinren · capability statement" title="Security capability statement."
      lead="Senueren is an independent, founder-run security practice in Cape Town, South Africa. Shinren is the review method. This page says what we review, how, what public evidence stands behind it, and what we do not claim.">
      <Block title="What we review" testid="capability-what">
        <ul className="list-disc pl-5 space-y-1.5">
          <li><span className="text-white font-semibold">MCP server security review:</span> tool authorization, confused-deputy conditions, token passthrough, secret exposure, SSRF, tool poisoning, unsafe file and command access.</li>
          <li><span className="text-white font-semibold">AI-agent permission security:</span> what an agent is allowed to do against what it can be made to do, and the gap between approval and execution.</li>
          <li><span className="text-white font-semibold">Smart-contract authorization review:</span> access control, caller-supplied authority, session-key scope, governance weight, on EVM (Solidity) and Soroban (Rust).</li>
        </ul>
      </Block>
      <Block title="How we work">
        <p>Written authorization and a named commit before any testing. Source review and local reproduction by default; nothing is tested against production unless you ask in writing. Every confirmed finding has a proof of concept that runs. Each finding is labelled at the level actually proven: observed, reproduced, runtime-confirmed, reported, remediated, retested.</p>
      </Block>
      <Block title="Public evidence" testid="capability-proof">
        <p>All of this is public research and open-source contribution, filed under the GitHub account Shxnque. None of it was a paid client engagement.</p>
        <ul className="space-y-2">
          {PROOF.map(([t, rung, url]) => (
            <li key={url}><a href={url} target="_blank" rel="noreferrer" className="text-[#22D3EE] hover:underline inline-flex items-start gap-1.5">{t} <ExternalLink size={12} className="mt-1 shrink-0" /></a> <span className="text-[#8A98AD]">· {rung}</span></li>
          ))}
        </ul>
        <Link to="/evidence" data-testid="capability-evidence-link" className="inline-flex items-center gap-1.5 font-semibold text-[#22D3EE] hover:underline">Full evidence list <ArrowRight size={13} /></Link>
      </Block>
      <Block title="Engagements">
        <p>Security Triage, $450, 48 hours, one MCP server or one agent/tool boundary. MCP Security Review, $900, 72 hours, with one retest. Targeted Protocol Security Assessment for one agreed smart-contract component or security boundary, individually quoted. Paid by invoice before work starts.</p>
        <Link to="/services" data-testid="capability-services-link" className="inline-flex items-center gap-1.5 font-semibold text-[#22D3EE] hover:underline">Scope and prices <ArrowRight size={13} /></Link>
      </Block>
      <Block title="What we do not claim" testid="capability-limits">
        <p>No paying clients are named because none are claimed here. We do not issue compliance certifications. This is a small, founder-run practice, so engagements are scheduled to capacity and a start date is confirmed in writing. Contest and bounty results are never described as commissioned audits. A review is an assessment of a stated scope, not a guarantee of security. If your procurement needs insurance or company documents, ask before scoping.</p>
      </Block>
      <Contact subject="Security review: scope request" testid="capability-contact" />
    </Shell>
  );
};
