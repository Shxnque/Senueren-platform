import { Github, Linkedin, Mail, MapPin } from "lucide-react";
import FounderCredentials from "./FounderCredentials";
import { useSEO, PageShell, Section, Ext, Go, ReviewCta } from "./pageKit";
import { FOUNDER_BUILT as BUILT, FOUNDER_FINDINGS as FINDINGS, FOUNDER_UPSTREAM as UPSTREAM, FOUNDER_STANDARDS as STANDARDS } from "../data/pages.mjs";

/* /founder. Every row links to a public record. States and dates were read from the
   GitHub API on 2026-12-15; update them here when a record changes. */
export const LINKEDIN_URL = "https://www.linkedin.com/in/quelumwilson";
const GITHUB_URL = "https://github.com/Shxnque";

const Proof = ({ item, testId }) => (item.to
  ? <Go to={item.to} testId={testId} className="text-sm">{item.label}</Go>
  : <Ext href={item.href} testId={testId} className="text-sm">{item.label}</Ext>);

const StateTag = ({ state }) => (
  <span className={`inline-block text-[11px] font-bold tracking-[0.12em] uppercase px-2.5 py-1 rounded-full border ${state === "Merged" ? "text-[#34D399] border-[#34D399]/40" : "text-[#FBBF24] border-[#FBBF24]/40"}`}>{state}</span>
);

export default function FounderPage() {
  useSEO({
    title: "Quelum Wilson, Founder of Senueren | Security Engineering",
    description: "Quelum Wilson founded Senueren Group in Cape Town and builds Quesen, an authorization layer for AI agents. Security findings and merged work, each linked.",
    path: "/founder",
  });
  return (
    <PageShell testId="founder-page" eyebrow="Founder" title="Quelum Wilson"
      lede="I founded Senueren Group in Cape Town. I build Quesen, a deterministic authorization layer for AI agents, and I lead Shinren, our security research practice. This page lists the work with a link to each public record, so you can check it instead of taking my word.">
      <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm -mt-4" data-testid="founder-links">
        <span className="inline-flex items-center gap-2 text-[#8B9BB4]"><MapPin size={14} className="text-[#00FFD4]" /> Cape Town, South Africa</span>
        <a href={LINKEDIN_URL} target="_blank" rel="me noopener noreferrer" data-testid="founder-linkedin-link" className="inline-flex items-center gap-2 text-white hover:text-[#00FFD4] transition-colors"><Linkedin size={14} className="text-[#00FFD4]" /> LinkedIn</a>
        <a href={GITHUB_URL} target="_blank" rel="me noopener noreferrer" data-testid="founder-github-link" className="inline-flex items-center gap-2 text-white hover:text-[#00FFD4] transition-colors"><Github size={14} className="text-[#00FFD4]" /> GitHub (Shxnque)</a>
        <a href="mailto:info@senueren.co.za" data-testid="founder-email-link" className="inline-flex items-center gap-2 text-white hover:text-[#00FFD4] transition-colors"><Mail size={14} className="text-[#00FFD4]" /> info@senueren.co.za</a>
      </div>

      <Section title="What I build" testId="founder-built">
        <div className="grid md:grid-cols-2 gap-8">
          {BUILT.map((b) => (
            <div key={b.name} data-testid={`founder-built-${b.name.toLowerCase()}`}>
              <h3 className="text-xl font-bold text-white font-['Outfit']">{b.name}</h3>
              <p className="text-[#8B9BB4] leading-relaxed mt-3 text-sm md:text-base">{b.what}</p>
              <ul className="mt-4 space-y-2">
                {b.proof.map((p, i) => <li key={p.label}><Proof item={p} testId={`founder-built-${b.name.toLowerCase()}-proof-${i}`} /></li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="research" title="Security findings" testId="founder-findings"
        intro="Each is public and labelled with the evidence level it reached. Runtime-confirmed means a proof of concept executed the fault against the real code. Reported means the owner has it and has not yet acted.">
        <ul className="divide-y divide-[#1A2332]">
          {FINDINGS.map((f, i) => (
            <li key={f.href} className="py-5 first:pt-0 last:pb-0 grid md:grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-2" data-testid={`founder-finding-${i}`}>
              <div>
                <h3 className="text-white font-semibold">{f.title}</h3>
                <p className="text-[#8B9BB4] text-sm leading-relaxed mt-1.5">{f.note}</p>
                <Ext href={f.href} testId={`founder-finding-${i}-link`} className="text-sm mt-2">{f.where}</Ext>
              </div>
              <p className="text-xs text-[#8B9BB4] md:text-right whitespace-nowrap"><span className="text-[#22D3EE] font-semibold">{f.level}</span><br />{f.stack}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="open-source" title="Open-source contributions" testId="founder-upstream"
        intro="Changes sent to other projects under my GitHub account. Merged means the maintainers accepted the change into their code.">
        <ul className="divide-y divide-[#1A2332]">
          {UPSTREAM.map((u, i) => (
            <li key={u.href} className="py-4 first:pt-0 last:pb-0 grid md:grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-2 items-center" data-testid={`founder-upstream-${i}`}>
              <div>
                <p className="text-white">{u.what}</p>
                <Ext href={u.href} testId={`founder-upstream-${i}-link`} className="text-sm mt-1">{u.where}</Ext>
              </div>
              <p className="text-xs text-[#8B9BB4] md:text-right"><StateTag state={u.state} /><span className="block mt-1.5">{u.date}</span></p>
            </li>
          ))}
        </ul>
        <h3 className="text-white font-semibold mt-8">Standards discussions</h3>
        <p className="text-[#8B9BB4] text-sm leading-relaxed mt-2">Design input on how agent permissions and payment authority should be specified. These are discussions, not adopted standards.</p>
        <ul className="mt-3 space-y-2">
          {STANDARDS.map((s, i) => <li key={s.href}><Ext href={s.href} testId={`founder-standards-${i}-link`} className="text-sm">{s.label}</Ext></li>)}
        </ul>
        <p className="mt-6"><Go to="/evidence" testId="founder-evidence-link" className="text-sm font-semibold">The full evidence record</Go></p>
      </Section>

      <FounderCredentials />

      <ReviewCta testId="founder-cta" title="Work with me"
        body="Senueren takes fixed-scope security reviews for MCP servers and agent tool boundaries, and targeted assessments of one smart-contract component at a frozen commit. Scope is agreed in writing before work starts." />
    </PageShell>
  );
}
