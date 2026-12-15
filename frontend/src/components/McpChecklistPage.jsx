import { useSEO, PageShell, Section, Go, Faq, ReviewCta } from "./pageKit";
import { MCP_CHECKS, MCP_FAQ } from "../data/pages.mjs";

/* /mcp-security-checklist. The fifteen names are the fixed checklist on /services
   (SURFACE_CHECKS). The explanations are how each is tested in a review. */

export default function McpChecklistPage() {
  useSEO({
    title: "MCP Server Security Checklist: 15 Checks | Senueren",
    description: "The fifteen checks Senueren runs against an MCP server or AI agent tool boundary, and how to test each: authorization, SSRF, token passthrough and more.",
    path: "/mcp-security-checklist",
  });
  return (
    <PageShell testId="mcp-checklist-page" eyebrow="Guide · Model Context Protocol" title="MCP server security checklist"
      lede="The fifteen checks we run against every MCP server and agent tool boundary we review, with how to test each one. Use it on your own server. It is the fixed checklist behind our reviews, published in full.">
      <Section title="The fifteen checks" testId="mcp-checklist-list">
        <ol className="divide-y divide-[#1A2332]">
          {MCP_CHECKS.map(([k, v], i) => (
            <li key={k} className="py-5 first:pt-0 last:pb-0 grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4" data-testid={`mcp-check-${i + 1}`}>
              <span className="text-[#00FFD4] font-['Outfit'] font-bold text-lg tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-white font-semibold">{k}</h3>
                <p className="text-[#8B9BB4] text-sm md:text-base leading-relaxed mt-2">{v}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Where the checklist stops" testId="mcp-checklist-limits">
        <p className="text-[#8B9BB4] leading-relaxed max-w-3xl">
          A checklist finds known shapes of mistake. It does not model how several agents share authority, and it does not prove that an approved action is the one that runs. For that second problem we build Quesen, which binds a decision to the exact call so the executor can refuse anything else.
        </p>
        <p className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
          <Go to="/agent-authorization" testId="mcp-checklist-authorization-link" className="text-sm font-semibold">How agent authorization works</Go>
          <Go to="/try" testId="mcp-checklist-try-link" className="text-sm font-semibold">Try the engine</Go>
        </p>
      </Section>

      <Faq items={MCP_FAQ} testId="mcp-checklist-faq" />

      <ReviewCta testId="mcp-checklist-cta" title="Have us run it"
        body="Security Triage runs all fifteen checks against one MCP server or agent tool boundary in 48 hours for $450, with a reproduction for each finding." />
    </PageShell>
  );
}
