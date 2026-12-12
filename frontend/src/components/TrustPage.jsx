import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileCheck2, ShieldCheck, ScrollText, Lock, Scale, Mail } from "lucide-react";

/**
 * /trust  Engagement standard, disclosure policy, evidence and claims policy, privacy.
 * PUBLIC. Plain statements of how Senueren works. Mirrored in scripts/prerender.mjs.
 */

const SITE_URL = "https://senueren.co.za";
const CONTACT_EMAIL = "info@senueren.co.za";

const useSEO = ({ title, description, path }) => {
  useEffect(() => {
    document.title = title;
    const set = (sel, attr, val) => {
      const el = document.head.querySelector(sel);
      if (el) el.setAttribute(attr, val);
    };
    set('meta[name="description"]', "content", description);
    set('meta[property="og:description"]', "content", description);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:url"]', "content", `${SITE_URL}${path}`);
    set('link[rel="canonical"]', "href", `${SITE_URL}${path}`);
  }, [title, description, path]);
};

const ENGAGEMENT = [
  ["Written authorization", "Before any testing you confirm in writing that you own the target or that it sits inside a published program scope. No authorization, no testing."],
  ["Named target and window", "The repository, commit or version, and environment are written down, with the dates testing may run."],
  ["Rules of engagement", "Source review and local reproduction by default. No testing against production systems, no denial of service, no social engineering and no access to real user data unless you ask for it in writing."],
  ["What is excluded", "Anything not named in the scope. A review is a defined, independent assessment of that scope. It is not a comprehensive audit and not a compliance certification."],
  ["Severity", "Each finding is rated Critical, High, Medium, Low or Informational by impact and exploitability, and the reasoning is written out so you can disagree with it."],
  ["Retest", "Security Triage has no retest. The MCP Security Review includes one retest of the original findings, requested within 30 days of the report. New scope is quoted separately."],
  ["Closure", "The engagement ends with a short closure statement: what was fixed, what was verified, and what risk remains."],
];

const REPORT = [
  ["Summary", "What you need to know, in one page."],
  ["Scope and method", "What was assessed, at which commit, and how."],
  ["Attack surface", "The parts of the system the review exercised."],
  ["Findings", "Evidence, impact and severity for each one."],
  ["Reproduction", "The steps or test that demonstrates each finding."],
  ["Remediation", "A concrete fix for each finding."],
  ["Retest", "Whether each fix was verified, where a retest applies."],
  ["Limits", "What was not assessed and what risk remains."],
];

const CLAIMS = [
  ["A vulnerability is confirmed", "A proof of concept that runs against the project's own code"],
  ["A pull request is merged", "The merged state on the upstream repository"],
  ["A fix is verified", "A retest against the original proof of concept"],
  ["A service is operational", "A live probe you can run yourself"],
  ["A release is deployed", "The commit reported by the live engine's signed receipts"],
  ["A receipt is independently verifiable", "A verifier in the public repository and the published key set"],
];

const Card = ({ icon, title, children, id, testid }) => (
  <section id={id} className="scroll-mt-28 bg-[#0B1424]/70 border border-white/[0.06] rounded-2xl p-7 md:p-9 backdrop-blur" data-testid={testid}>
    <div className="flex items-center gap-3 mb-5">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E3A8A]/40 to-[#065F46]/30 border border-white/10 flex items-center justify-center text-[#22D3EE]">{icon}</div>
      <h2 className="text-2xl font-bold text-white font-['Outfit']">{title}</h2>
    </div>
    {children}
  </section>
);

const Rows = ({ rows }) => (
  <dl className="divide-y divide-white/[0.06]">
    {rows.map(([k, v]) => (
      <div key={k} className="py-3.5 grid md:grid-cols-[220px_1fr] gap-1 md:gap-6">
        <dt className="text-sm font-semibold text-white">{k}</dt>
        <dd className="text-sm text-[#94A3B8] leading-relaxed">{v}</dd>
      </div>
    ))}
  </dl>
);

const TrustPage = () => {
  useSEO({
    title: "Trust and Policies — Engagement Standard, Disclosure, Evidence and Privacy | Senueren",
    description: "How Senueren works: the Shinren engagement standard and report structure, the retest policy, responsible disclosure, the evidence required behind every public claim, and what this site and the Quesen API do with your data.",
    path: "/trust",
  });

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="max-w-5xl mx-auto px-6 md:px-12 space-y-8">
        <header className="mb-6">
          <div className="h-px w-14 bg-gradient-to-r from-[#22D3EE] to-[#10B981] mb-6" />
          <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Trust and policies</p>
          <h1 className="text-4xl md:text-5xl tracking-tight font-bold text-white font-['Outfit'] leading-[1.08] max-w-3xl">
            How we work, written down before you ask.
          </h1>
          <p className="text-base md:text-lg text-[#94A3B8] mt-6 max-w-2xl leading-relaxed">
            The rules a security review runs under, how we disclose what we find, what evidence stands behind each
            claim on this site, and what happens to your data.
          </p>
          <nav className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold" data-testid="trust-jump-nav">
            <a href="#engagement" className="text-[#22D3EE] hover:underline">Engagement standard</a>
            <a href="#report" className="text-[#22D3EE] hover:underline">Report structure</a>
            <a href="#disclosure" className="text-[#22D3EE] hover:underline">Disclosure</a>
            <a href="#claims" className="text-[#22D3EE] hover:underline">Evidence and claims</a>
            <a href="#privacy" className="text-[#22D3EE] hover:underline">Privacy</a>
          </nav>
        </header>

        <Card id="engagement" icon={<FileCheck2 size={18} />} title="Shinren engagement standard" testid="trust-engagement">
          <p className="text-sm text-[#94A3B8] leading-relaxed mb-3">Every paid review follows the same steps, so you know what you are buying and we know what we are allowed to do.</p>
          <Rows rows={ENGAGEMENT} />
          <Link to="/services" data-testid="trust-services-link" className="inline-flex items-center gap-1.5 mt-5 text-sm font-semibold text-[#22D3EE] hover:underline">Reviews and prices <ArrowRight size={13} /></Link>
        </Card>

        <Card id="report" icon={<ScrollText size={18} />} title="What a report contains" testid="trust-report">
          <p className="text-sm text-[#94A3B8] leading-relaxed mb-3">A report separates confirmed vulnerabilities from observations and design limitations. Nothing is called a vulnerability unless it was reproduced.</p>
          <Rows rows={REPORT} />
        </Card>

        <Card id="disclosure" icon={<ShieldCheck size={18} />} title="Responsible disclosure" testid="trust-disclosure">
          <div className="space-y-3 text-sm text-[#94A3B8] leading-relaxed">
            <p><span className="text-white font-semibold">When we find something in your project.</span> We report it to the asset owner first, through the project's stated security contact where one exists. Exploit detail that would put users at risk is shared privately, not published. Public write-ups state the level actually proven, from source observation to a running proof of concept.</p>
            <p><span className="text-white font-semibold">When you find something in ours.</span> Email <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Security report")}`} className="text-[#22D3EE] hover:underline" data-testid="trust-disclosure-email">{CONTACT_EMAIL}</a> with the affected endpoint or repository and steps to reproduce. Please do not open a public issue for a security problem. Testing the hosted Quesen API with a free sandbox key is welcome; do not attempt denial of service or access to other accounts' data. We will acknowledge your report and tell you what we did about it.</p>
          </div>
        </Card>

        <Card id="claims" icon={<Scale size={18} />} title="Evidence and claims policy" testid="trust-claims">
          <p className="text-sm text-[#94A3B8] leading-relaxed mb-3">We sell trust, so every public claim has to be traceable. A planned feature, an experimental endpoint or an unverified finding is not described as a shipped capability.</p>
          <Rows rows={CLAIMS} />
          <p className="text-sm text-[#94A3B8] leading-relaxed mt-4">We do not claim customers, pilots or revenue that are not public. If an upstream repository disappears and an entry can no longer be checked, the entry is removed.</p>
          <Link to="/evidence" data-testid="trust-evidence-link" className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-[#22D3EE] hover:underline">See the evidence <ArrowRight size={13} /></Link>
        </Card>

        <Card id="privacy" icon={<Lock size={18} />} title="Privacy" testid="trust-privacy">
          <div className="space-y-3 text-sm text-[#94A3B8] leading-relaxed">
            <p><span className="text-white font-semibold">This website</span> has no contact form, no analytics scripts and no advertising trackers. It loads fonts from Google Fonts and, on a few pages, asks the Quesen API for its public status from your browser.</p>
            <p><span className="text-white font-semibold">Email and WhatsApp.</span> If you contact us, we use what you send to reply and to carry out the work you ask for. We do not sell it or pass it to third parties.</p>
            <p><span className="text-white font-semibold">The Quesen API</span> processes the request you send in order to return a decision, and limits request rates per API key and per network address. Do not put secrets or personal data in a request: describe the action, not the payload.</p>
            <p><span className="text-white font-semibold">Review material.</span> Code and findings from a paid review are confidential to you unless you agree in writing to publication.</p>
          </div>
        </Card>

        <section className="flex flex-wrap items-center gap-4 bg-[#0B1424]/70 border border-[#34D399]/25 rounded-2xl p-6 backdrop-blur" data-testid="trust-contact">
          <Mail size={18} className="text-[#34D399]" />
          <p className="text-sm text-[#CBD5E1] leading-relaxed flex-1 min-w-[240px]">Questions about any of this, or need it in a contract? Write to us and we will answer in plain terms.</p>
          <Link to="/contact" data-testid="trust-contact-link" className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[#050B1A] bg-gradient-to-r from-[#22D3EE] to-[#34D399]">Contact <ArrowRight size={15} /></Link>
        </section>
      </div>
    </div>
  );
};

export default TrustPage;
