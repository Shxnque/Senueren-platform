import { useSEO, PageShell, Section, Ext, Go, Faq, ReviewCta } from "./pageKit";
import { SOROBAN_READS as READS, SOROBAN_PUBLIC_WORK as PUBLIC_WORK, SOROBAN_DELIVERED as DELIVERED, SOROBAN_FAQ } from "../data/pages.mjs";

/* /soroban-security-review. Service facts mirror the Targeted Protocol Security Assessment
   tier on /services. The two findings are public and linked. */

export default function SorobanReviewPage() {
  useSEO({
    title: "Soroban Smart Contract Security Review (Rust) | Senueren",
    description: "Security review of one Soroban (Rust) contract component at a frozen commit. Every confirmed finding ships with a proof of concept you can run.",
    path: "/soroban-security-review",
  });
  return (
    <PageShell testId="soroban-page" eyebrow="Shinren · Stellar Soroban" title="Soroban smart contract security review"
      lede="A targeted review of one Soroban (Rust) component at a frozen commit: a vault, an escrow, a governance module, an access-control path. You get the findings that hold up, each with a proof of concept you can run yourself.">
      <Section title="What the review reads for" testId="soroban-reads"
        intro="Soroban removes some classes of bug that EVM contracts have and adds its own. These are the places where the contracts we have reviewed went wrong.">
        <dl className="grid md:grid-cols-2 gap-x-10 gap-y-7">
          {READS.map(([k, v]) => (
            <div key={k}>
              <dt className="text-white font-semibold">{k}</dt>
              <dd className="text-[#8B9BB4] text-sm leading-relaxed mt-2">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Public Soroban findings" testId="soroban-public-work"
        intro="Both were found in public source, reproduced with a test that executes the fault, and reported to the project.">
        <ul className="divide-y divide-[#1A2332]">
          {PUBLIC_WORK.map((w, i) => (
            <li key={w.href} className="py-5 first:pt-0 last:pb-0" data-testid={`soroban-work-${i}`}>
              <h3 className="text-white font-semibold">{w.title} <span className="text-[#22D3EE] text-xs font-semibold ml-2 whitespace-nowrap">{w.level}</span></h3>
              <p className="text-[#8B9BB4] text-sm leading-relaxed mt-2">{w.note}</p>
              <Ext href={w.href} testId={`soroban-work-${i}-link`} className="text-sm mt-2">{w.where}</Ext>
            </li>
          ))}
        </ul>
        <p className="mt-6"><Go to="/case-studies" testId="soroban-case-studies-link" className="text-sm font-semibold">Read both as case studies</Go></p>
      </Section>

      <Section title="What you receive" testId="soroban-delivered">
        <ul className="space-y-3">
          {DELIVERED.map((d) => <li key={d} className="text-[#C7D2E0] leading-relaxed pl-5 relative before:content-[''] before:absolute before:left-0 before:top-[0.7em] before:w-2 before:h-px before:bg-[#00FFD4]">{d}</li>)}
        </ul>
        <p className="text-[#8B9BB4] text-sm leading-relaxed mt-6">
          Terms: written authorization and scope first, first payment before work, source review and local reproduction only. <Go to="/trust" testId="soroban-trust-link">Engagement terms</Go>
        </p>
      </Section>

      <Faq items={SOROBAN_FAQ} testId="soroban-faq" />

      <ReviewCta testId="soroban-cta" title="Send the commit and the component"
        body="Tell us the repository, the frozen commit and the one component you want reviewed. We reply with a written scope and a quote within one working day." />
    </PageShell>
  );
}
