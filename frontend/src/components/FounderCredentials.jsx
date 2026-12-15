import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, ShieldCheck } from "lucide-react";

/* Founder learning credentials. Every field below was read from the public Credly record
   for that badge on 2026-12-15 (title, issuer, type, level, issue date). Artwork is the
   issuer's badge image, served from this site so the section needs no third-party script
   or frame and still renders when Credly is unreachable. */
const QUESEN_REPO = "https://github.com/Shxnque/quesen";

export const CREDENTIALS = [
  {
    id: "cd6b2e61-dfc2-40b1-bb49-05559d124af4",
    slug: "lfd121",
    title: "LFD121: Developing Secure Software",
    issuer: "The Linux Foundation",
    level: "Foundational",
    issued: "15 December 2026",
    image: "/credentials/lfd121.png",
    area: "Secure software development",
    supports: "Secure implementation and code assessment: designing so that a failure refuses the action instead of allowing it.",
    status: "practice",
    evidence: [
      { label: "Quesen decisions fail closed, with reason codes and a replayable receipt", to: "/evidence#quesen" },
      { label: "How this site is hardened, and what the host cannot enforce", href: "https://github.com/Shxnque/Senueren-platform/blob/main/docs/SECURITY-HEADERS.md" },
    ],
  },
  {
    id: "5301a6da-c5c8-4afb-adfa-451c3f9508af",
    slug: "lfs182",
    title: "LFS182: Securing Your Software Supply Chain with Sigstore",
    issuer: "The Linux Foundation",
    level: "Foundational",
    issued: "15 December 2026",
    image: "/credentials/lfs182.png",
    area: "Software supply-chain security",
    supports: "Artifact integrity, signing and provenance: a third party can check what was produced and by which key.",
    status: "practice",
    evidence: [
      { label: "Ed25519-signed Quesen receipts, with verifiers anyone can run offline", href: `${QUESEN_REPO}/tree/main/verify` },
      { label: "SDK release workflow that records Sigstore-signed build provenance (Python)", href: "https://github.com/Shxnque/quesen-sdk-py/blob/main/.github/workflows/release.yml" },
      { label: "The same for the JavaScript SDK", href: "https://github.com/Shxnque/quesen-sdk-js/blob/main/.github/workflows/release.yml" },
    ],
    next: "The first registry release built this way. A build of 0.9.0 was signed and verified on 15 December 2026; the 0.8.0 packages on PyPI and npm were uploaded by hand and carry no provenance.",
  },
  {
    id: "2e5f5895-0dc0-4ab1-860d-8391befb9cda",
    slug: "purple-teaming",
    title: "Foundations of Purple Teaming",
    issuer: "AttackIQ",
    level: "Foundational",
    issued: "15 December 2026",
    image: "/credentials/purple-teaming.png",
    area: "Purple teaming",
    supports: "Adversarial testing paired with defensive validation: attack the control, then show the control holding.",
    status: "practice",
    evidence: [
      { label: "Adversarial cases run against the live engine: a refused grant, a forged PASS, a replayed grant", to: "/try" },
      { label: "Shinren findings, each labelled by the evidence rung it reached", to: "/evidence#shinren" },
    ],
    next: "A written purple-team exercise method for agent and MCP tool boundaries. Not published yet.",
  },
  {
    id: "039a74f1-5162-47ff-b5c2-0dcd8d5fecc0",
    slug: "cybersecurity-fundamentals",
    title: "Cybersecurity Fundamentals",
    issuer: "IBM SkillsBuild",
    level: "Intermediate",
    issued: "15 December 2026",
    image: "/credentials/cybersecurity-fundamentals.png",
    area: "Foundational cybersecurity",
    supports: "Security principles and assessment method: threat types, prevention, detection and response as a shared vocabulary for reviews.",
    status: "practice",
    evidence: [
      { label: "The Shinren review method", to: "/shinren" },
      { label: "Engagement terms and scope boundaries", to: "/trust" },
    ],
  },
];

export const credlyUrl = (id) => `https://www.credly.com/badges/${id}/public_url`;

const BadgeArt = ({ src, title }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div className="w-24 h-24 md:w-28 md:h-28 flex-shrink-0 rounded-2xl bg-[#0A0E17] border border-[#1A2332] flex items-center justify-center overflow-hidden">
      {failed ? (
        <ShieldCheck size={32} className="text-[#00FFD4]" aria-hidden="true" />
      ) : (
        <img src={src} alt={`${title} badge`} width="96" height="96" loading="lazy" decoding="async"
          onError={() => setFailed(true)}
          className="w-20 h-20 md:w-24 md:h-24 object-contain transition-transform duration-500 group-hover:scale-105" />
      )}
    </div>
  );
};

const EvidenceLink = ({ item, testId }) => {
  const cls = "inline-flex items-start gap-1.5 text-sm text-[#C7D2E0] hover:text-[#00FFD4] transition-colors";
  if (item.to) {
    return <Link to={item.to} className={cls} data-testid={testId}><ArrowRight size={14} className="mt-1 flex-shrink-0 text-[#00FFD4]" /><span>{item.label}</span></Link>;
  }
  return <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls} data-testid={testId}><ExternalLink size={14} className="mt-1 flex-shrink-0 text-[#00FFD4]" /><span>{item.label}</span></a>;
};

const CredentialRow = ({ c }) => (
  <li className="group grid md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-6 md:gap-8 py-8 border-t border-[#1A2332]" data-testid={`credential-${c.slug}`}>
    <BadgeArt src={c.image} title={c.title} />
    <div>
      <h3 className="text-lg font-bold text-white font-['Outfit'] leading-snug" data-testid={`credential-${c.slug}-title`}>{c.title}</h3>
      <p className="text-sm text-[#C7D2E0] mt-1" data-testid={`credential-${c.slug}-issuer`}>Issued by {c.issuer}</p>
      <p className="text-xs text-[#8B9BB4] mt-2">Learning badge · {c.level} · Issued {c.issued}</p>
      <a href={credlyUrl(c.id)} target="_blank" rel="noopener noreferrer" data-testid={`credential-${c.slug}-verify-link`}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#00FFD4] hover:underline">
        Verify on Credly <ExternalLink size={13} />
      </a>
    </div>
    <div>
      <p className="text-xs font-bold tracking-[0.15em] uppercase text-[#00FFD4] mb-2">{c.area}</p>
      <p className="text-sm text-[#8B9BB4] leading-relaxed mb-4">{c.supports}</p>
      <p className="text-xs font-bold tracking-[0.15em] uppercase text-[#8B9BB4] mb-2">Where it shows in the work</p>
      <ul className="space-y-2">
        {c.evidence.map((e, i) => <li key={e.label}><EvidenceLink item={e} testId={`credential-${c.slug}-evidence-${i}`} /></li>)}
      </ul>
      {c.next && (
        <p className="mt-4 text-sm text-[#8B9BB4] leading-relaxed" data-testid={`credential-${c.slug}-next`}>
          <span className="text-[#FBBF24] font-semibold">Next: </span>{c.next}
        </p>
      )}
    </div>
  </li>
);

export const FounderCredentials = () => (
  <section id="credentials" className="scroll-mt-28 bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10" data-testid="founder-credentials">
    <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#00FFD4] mb-3">Founder · Quelum Wilson</p>
    <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 font-['Outfit']">Security engineering &amp; professional development</h2>
    <p className="text-[#8B9BB4] leading-relaxed max-w-3xl" data-testid="founder-credentials-scope">
      Four learning credentials earned by the founder, each verifiable at its issuer's record on Credly. They are course badges held by Quelum Wilson personally. They are not professional certifications, and they are not certifications held by Senueren as a company. Beside each one is the engineering work where that subject is applied, so the claim can be checked against something that runs.
    </p>
    <ul className="mt-8">
      {CREDENTIALS.map((c) => <CredentialRow key={c.id} c={c} />)}
    </ul>
    <p className="border-t border-[#1A2332] pt-6 text-sm text-[#C7D2E0] leading-relaxed" data-testid="founder-credentials-principle">
      Credentials establish learning. Engineering evidence establishes capability. Verified delivery establishes trust.
    </p>
  </section>
);

export default FounderCredentials;
