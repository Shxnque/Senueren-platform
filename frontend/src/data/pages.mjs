// Page data shared by the React pages and scripts/prerender.mjs, so the crawlable text and the
// rendered page cannot drift apart. Plain data only: no imports, no JSX.

export const FOUNDER_BUILT = [
  { name: "Quesen", what: "A deterministic authorization and decision layer for AI agents. A typed action context goes in, a verdict comes out with reason codes, a pinned ruleset revision and an input hash, so a third party can replay it. There is no language model in the decision path, and a failure refuses the action.",
    proof: [
      { label: "Run it in the browser against the live engine", to: "/try" },
      { label: "Python SDK on PyPI", href: "https://pypi.org/project/quesen-sdk/" },
      { label: "TypeScript SDK on npm", href: "https://www.npmjs.com/package/quesen-sdk" },
      { label: "Offline verifiers for signed receipts", href: "https://github.com/Shxnque/quesen/tree/main/verify" },
    ] },
  { name: "Shinren", what: "Senueren's security research practice: source-level review of smart contracts and protocol code (EVM and Soroban/Rust) and of the tool boundaries of AI agents and MCP servers. A finding is labelled with the level of evidence it actually reached, from observed in source to retested after the fix.",
    proof: [
      { label: "Method and the evidence ladder", to: "/shinren" },
      { label: "Case studies", to: "/case-studies" },
      { label: "A sample report", to: "/sample-report" },
    ] },
];

export const FOUNDER_FINDINGS = [
  { title: "Vault drain through a caller-supplied authorizer", where: "Zenith-options/contracts #120", stack: "Soroban / Rust", level: "Runtime-confirmed",
    note: "The withdraw path trusted an authorizer the caller supplied. Reproduced with a cross-contract Soroban test, then reported.", href: "https://github.com/Zenith-options/contracts/issues/120" },
  { title: "Vote weight reused across votes defeats quorum", where: "veracindarella/votechain-contracts #92", stack: "Soroban / Rust", level: "Runtime-confirmed",
    note: "Voting power was read from the live balance with no snapshot. One 100-token stake cast 300 votes and passed a 250 quorum in a test against the real contracts.", href: "https://github.com/veracindarella/votechain-contracts/issues/92" },
  { title: "ERC-20 pre-audit with a reproducible clean result", where: "CallistoSecurity/Smart-contract-auditing #90", stack: "EVM", level: "Retested",
    note: "Recompiled source matched the on-chain bytecode and the interface held no privileged selectors. Delivered with a script anyone can rerun, and the scope limit stated.", href: "https://github.com/CallistoSecurity/Smart-contract-auditing/issues/90" },
  { title: "Capability scope matched by substring, default open", where: "Resomnium/cellos #1", stack: "Agent authorization", level: "Reported",
    note: "A broader-named grant satisfied a narrower check, and an unmatched scope was allowed. Proposed a segment-exact matcher that fails closed.", href: "https://github.com/Resomnium/cellos/issues/1" },
  { title: "Reference verifier and specification disagree on one input", where: "NOSAI-Federation/common-agent-authority-records #1", stack: "Protocol specification", level: "Reported",
    note: "Found by running two verifiers of the same release on mutated test vectors. Low severity; reported 15 December 2026 with a reproduction.", href: "https://github.com/NOSAI-Federation/common-agent-authority-records/issues/1" },
];

export const FOUNDER_UPSTREAM = [
  { what: "EIP-712 per-key session grant reference, with Foundry tests", where: "Conrad-sudo/sh-protocol #2", state: "Merged", date: "29 Sep 2026", href: "https://github.com/Conrad-sudo/sh-protocol/pull/2" },
  { what: "Tests for the untested retry paths", where: "thingctx/thingctx #138", state: "Merged", date: "20 Sep 2026", href: "https://github.com/thingctx/thingctx/pull/138" },
  { what: "Quesen mapped onto the shared agent-governance vocabulary", where: "NOSAI-Federation/agent-governance-vocabulary #151", state: "Merged", date: "11 Sep 2026", href: "https://github.com/NOSAI-Federation/agent-governance-vocabulary/pull/151" },
  { what: "Deterministic KYC decision agent example", where: "agentguard-ai/tealtiger #453", state: "Merged", date: "17 Aug 2026", href: "https://github.com/agentguard-ai/tealtiger/pull/453" },
  { what: "Warn on unrecognised config keys instead of dropping them", where: "dheerajjha/mcp-migrate #246", state: "Merged", date: "16 Aug 2026", href: "https://github.com/dheerajjha/mcp-migrate/pull/246" },
  { what: "Dangerous-workflow check treats committer name and email as untrusted input", where: "ossf/scorecard #5250", state: "Open", date: "opened 26 Sep 2026", href: "https://github.com/ossf/scorecard/pull/5250" },
];

export const FOUNDER_STANDARDS = [
  { label: "Model Context Protocol: permission specification for tool calls (#2498)", href: "https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/2498" },
  { label: "Universal Commerce Protocol: provenance from cart to checkout (#724)", href: "https://github.com/Universal-Commerce-Protocol/ucp/discussions/724" },
  { label: "AP2: when a checkout change needs renewed authorization (#332)", href: "https://github.com/google-agentic-commerce/AP2/discussions/332" },
];

export const SOROBAN_READS = [
  ["Who authorized the call", "Every state-changing entry point is traced to the address whose authorization it requires. A function that accepts the authorizing address as an argument, or checks one address and moves another's funds, is the first thing we look for."],
  ["Initialization and admin", "Whether the first caller can take the admin role, whether initialization can run twice, and what the admin can do to funds that are already locked."],
  ["Upgrade authority", "Who can replace the contract code, whether there is a delay, and what that means for users with funds inside."],
  ["State machines", "Each status a record can hold and every transition between them. A claim that ignores a cancelled state, or a time check written the wrong way round, is found by enumerating transitions, not by scanning."],
  ["Snapshots and accounting", "Whether voting power, shares or balances are read at a fixed point or live, and whether the contract's token balance always covers what its records say it owes."],
  ["Storage lifetime", "Soroban state expires unless its time to live is extended. We check that entries which must outlive a long lock or vesting period cannot be archived first."],
  ["Batch and cross-contract paths", "Loops that take funds and record them separately, and calls into other contracts whose failure or re-entry the caller did not plan for."],
];

export const SOROBAN_PUBLIC_WORK = [
  { title: "Vault drain through a caller-supplied authorizer", where: "Zenith-options/contracts #120", level: "Runtime-confirmed",
    note: "A pre-mainnet options vault trusted an authorizer supplied by the caller on its withdraw path, so one account could authorize a withdrawal of another's collateral. We reproduced it with a cross-contract test in the Soroban test environment and reported it to the project.",
    href: "https://github.com/Zenith-options/contracts/issues/120" },
  { title: "Vote weight reused across votes defeats quorum", where: "veracindarella/votechain-contracts #92", level: "Runtime-confirmed",
    note: "Voting power was read from the live token balance with no per-proposal snapshot. In a test against the real governance and token contracts, one 100-token stake cast 300 votes and passed a 250 quorum. We posted the fix: snapshot at proposal creation.",
    href: "https://github.com/veracindarella/votechain-contracts/issues/92" },
];

export const SOROBAN_DELIVERED = [
  "A review of one agreed component at a frozen commit: its authorization and its invariants",
  "A proof of concept that runs for every confirmed finding, written against your code in the Soroban test environment",
  "Each finding labelled with the evidence level it reached, so a source observation is never presented as a confirmed exploit",
  "A written report in our published structure",
  "One retest of the original findings after you fix them",
];

export const SOROBAN_FAQ = [
  ["How much does a Soroban security review cost?", "It is quoted individually before any work starts, because the scope decides the price. The smallest engagement is one component of up to about 500 lines and takes about one week. Larger scopes are quoted in steps of that size."],
  ["Is this a full audit?", "No. It is a targeted assessment of one agreed component or security boundary at a frozen commit. It is not a comprehensive audit, a certification or a guarantee, and the report says so."],
  ["Do you test against mainnet or testnet deployments?", "No. The work is source review and local reproduction in the Soroban test environment. Nothing is run against a deployed contract."],
  ["What do you need from us to start?", "The repository and the exact commit, the one component in scope, written confirmation that you own the code or that it sits inside a published program, and the first payment."],
  ["Who does the review?", "Quelum Wilson, the founder of Senueren. One reviewer, named on the report."],
];

export const MCP_CHECKS = [
  ["MCP tool authorization", "Does each tool check that this caller may perform this action on this resource, or does it only check that the caller is connected? List every tool and write down what it verifies before acting."],
  ["Confused-deputy conditions", "The server holds credentials the caller does not. Look for any tool where the caller chooses the target (a path, a URL, a tenant, a record) and the server reaches it with its own authority."],
  ["Privilege escalation", "Can a low-privilege caller reach an admin function by chaining tools, changing its own role, or calling a tool that was meant to be internal?"],
  ["Secret exposure", "Search tool results, error messages, logs and resource listings for API keys, tokens and connection strings. A model that can read a secret can be made to repeat it."],
  ["Token passthrough", "A server should not accept a token issued for another service and forward it downstream. Check that tokens are validated as issued to this server, with the right audience."],
  ["SSRF", "Any tool that fetches a URL can be pointed at internal addresses, cloud metadata endpoints or the loopback interface. Check for an allowlist and for redirects that step around it."],
  ["Tool poisoning and malicious tool descriptions", "Tool names and descriptions are read by the model as instructions. Check whether a description can change after approval, and whether text from one server can steer calls to another."],
  ["Excessive permissions", "Compare what each tool needs with what the server's credentials allow. A read tool running with a write-capable key is one prompt injection away from a write."],
  ["Cross-agent authority", "When one agent hands work to another, which identity and which permissions travel with it? Look for a sub-agent that ends up with more authority than the user who started the task."],
  ["Unsafe filesystem access", "Test path arguments with parent-directory segments, absolute paths and symbolic links. The check must run on the resolved path, not on the string the caller sent."],
  ["Command execution", "Find every place where input reaches a shell, an interpreter or a template. Arguments should be passed as a list to a fixed program, never joined into a command string."],
  ["Data exfiltration", "Combine a tool that reads private data with a tool that sends data out (HTTP, email, a webhook). If one session can call both without a human step, injected text can move the data."],
  ["Missing auditability", "After an incident, can you tell which caller invoked which tool with which arguments, and what was decided? If the log cannot answer that, the review says so."],
  ["Replayability", "Can a captured request, approval or signed grant be sent again and accepted? Look for a nonce, an expiry and a single-use check on anything that authorizes an action."],
  ["Authorization-versus-execution mismatch", "The action that was approved and the action that runs must be the same bytes. Check whether arguments can change between the permission decision and the call."],
];

export const MCP_FAQ = [
  ["Can I use this checklist myself?", "Yes. It is the same fifteen points we run in a paid review. Running it yourself will catch the obvious cases; a review adds a reproduction for each finding and a second pair of eyes."],
  ["What does a review of an MCP server cost?", "Security Triage is $450 and takes 48 hours: the full checklist against one MCP server or one agent tool boundary, with findings in priority order. The MCP Security Review is $900 and takes 72 hours, and adds authorization-versus-execution mapping, a 30-minute walkthrough and one retest."],
  ["Do you test our production server?", "No. The review is source review and local reproduction against one commit you name in writing. Nothing is run against production."],
  ["Is this a certification?", "No. It is a fixed-scope review. It is not a comprehensive audit, a certification or a guarantee."],
];

