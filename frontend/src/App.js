import { useState, useEffect, useRef } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Menu, X, Mail, MapPin, MessageCircle,
  Shield, Brain, Network, Cpu, Lock,
  Eye, Layers, ChevronRight, Globe, Server,
  Activity, Radar, Sparkles, GitBranch, Terminal, LineChart, Zap
} from "lucide-react";
import SenuerenLogo from "./components/SenuerenLogo";
import { SenuerenLogoFull } from "./components/SenuerenLogo";
import { QuesenPage, ShinrenPage } from "./components/SystemPages";
import WhyPage from "./components/WhyPage";
import LegacyPage from "./components/LegacyPage";
import QuesenServersPage from "./components/QuesenServersPage";
import EvidencePage from "./components/EvidencePage";
import TrustPage from "./components/TrustPage";
import { SampleReportPage, CapabilityPage } from "./components/ShinrenDocsPages";
import TryQuesenPage from "./components/TryQuesenPage";
import ServicesPage from "./components/ServicesPage";
import AgentAuthorizationPage from "./components/AgentAuthorizationPage";
import CaseStudiesPage from "./components/CaseStudiesPage";
import FounderPage from "./components/FounderPage";
import SorobanReviewPage from "./components/SorobanReviewPage";
import McpChecklistPage from "./components/McpChecklistPage";

const CONTACT_EMAIL = "info@senueren.co.za";
const CONTACT_WHATSAPP_DISPLAY = "067 326 7417";
const CONTACT_WHATSAPP_INTL = "27673267417"; // +27 (South Africa), no leading 0
const SITE_URL = "https://senueren.co.za";

const useSEO = ({ title, description, path = "/" }) => {
  useEffect(() => {
    const fullTitle = title || "Senueren — Sovereign Systems Bureau";
    const fullUrl = `${SITE_URL}${path.startsWith("#") ? path : `/${path.replace(/^\//, "")}`}`;
    document.title = fullTitle;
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
    setMeta('meta[property="og:title"]', "content", fullTitle);
    setMeta('meta[name="twitter:title"]', "content", fullTitle);
    setMeta('meta[property="og:url"]', "content", fullUrl);
    setMeta('meta[name="twitter:url"]', "content", fullUrl);
    setMeta('link[rel="canonical"]', "href", fullUrl);
  }, [title, description, path]);
};

/* ── Intersection Observer Hook ──
   threshold 0 (any pixel visible triggers) so that sections taller than the
   viewport can NEVER get stuck hidden — the previous 0.15 threshold meant any
   FadeIn block taller than ~6.6x the viewport (common for the FAQ / long cards
   on mobile) could never reach 15% visibility and stayed opacity-0 forever.
   Reveal-once + graceful fallback when IntersectionObserver is unavailable. */
const useInView = (threshold = 0) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") { setIsVisible(true); return; }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setIsVisible(true); obs.disconnect(); }
    }, { threshold, rootMargin: "0px 0px -8% 0px" });
    obs.observe(node);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, isVisible];
};

/* ── Shared FAQ data (also mirrored in scripts/prerender.mjs for crawlable HTML
   + FAQPage JSON-LD). Kept here so the dedicated /faq page and /about render the
   exact same questions the crawler sees. ── */
const GENERAL_FAQ = [
  ["What does Senueren do?", "Senueren builds deterministic decision, authority and evidence infrastructure for autonomous agents (Quesen), runs evidence-first security research and pre-audit smart-contract review (Shinren), and delivers production-grade platform builds. It is a sovereign systems bureau headquartered in Cape Town."],
  ["What is Quesen?", "Quesen is a portable, deterministic decision and authorization layer for autonomous agents. Its live risk engine returns PROCEED / REVIEW / SKIP, and its typed-security-context authorization path returns PASS / REVIEW / BLOCK / SKIP — always with machine reason codes, a pinned ruleset and a replayable receipt, so the same inputs always produce the same output. It interoperates with identity, MCP, payment rails and execution frameworks rather than replacing them."],
  ["Do you do smart-contract audits?", "Yes — evidence-first pre-audit and security review, including runnable proof-of-concept reproductions. We prefer fresh, low-duplication and niche-VM targets, and we never make a severity claim without a proof."],
  ["Where are you based and how do I reach you?", "Cape Town, South Africa. Email or WhatsApp via senueren.co.za/contact; we reply within one working day."],
];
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
const SHINREN_FAQ = [
  ["What is Shinren?", "Shinren is Senueren's protocol-intelligence and security-research practice. It reviews source and protocol design, reproduces issues with evidence, and reports them responsibly — one operational pillar of Senueren, not a separate agency."],
  ["What does Shinren assess?", "Authorized technical surfaces, scoped per engagement: smart-contract and protocol source (including niche VMs such as Soroban/Rust, not only EVM), agent/MCP tool-execution and authority boundaries, and web/API application surfaces. It is not limited to smart-contract audits."],
  ["How does Shinren validate a finding?", "Along an explicit evidence ladder — Observed, Reproduced, Runtime-confirmed, Reported, Remediated, Retested. A source-level observation is never presented as a runtime-confirmed vulnerability unless a proof-of-concept actually reproduces it; every severity claim carries the evidence that supports it."],
  ["Does Shinren publish vulnerabilities?", "Findings follow responsible disclosure. Sensitive exploit detail is shared privately with the asset owner, not exposed publicly to look impressive. Active assessment of any system begins only inside a published program scope or a signed authorization."],
  ["How is this different from bug-bounty hunting?", "Shinren is oriented to authorized assessments and reproducible engineering evidence — a scoped review with a findings log, remediation guidance and a retest path — rather than relying on public bounty marketplaces. Discovery records a request; it never starts an audit without authorization."],
];

const FadeIn = ({ children, delay = 0, className = "" }) => {
  const [ref, isVisible] = useInView();
  return (
    <div ref={ref} className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
};

/* ── Shared Components ── */

const Logo = () => (
  <Link to="/" className="flex items-center" aria-label="Senueren home">
    <SenuerenLogo className="h-12 md:h-14 w-auto" />
  </Link>
);

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => { const el = document.getElementById(hash.slice(1)); if (el) el.scrollIntoView(); }, 60);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return null;
};

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  useEffect(() => { setIsOpen(false); }, [location]);

  // Primary information architecture — a developer-first journey that surfaces
  // the highest-value Quesen path, with Shinren alongside it.
  // Legacy/About/Why live in the footer.
  const primary = [
    { to: "/", label: "Home" },
    { to: "/quesen", label: "Quesen" },
    { to: "/agent-authorization", label: "Authorization" },
    { to: "/try", label: "Try" },
    { to: "/evidence", label: "Evidence" },
    { to: "/services", label: "Reviews" },
    { to: "/shinren", label: "Shinren" },
  ];
  const DOCS_URL = "https://github.com/Shxnque/quesen#readme";
  const linkCls = (active) =>
    `text-sm font-medium transition-colors duration-300 ${active ? "text-[#00FFD4]" : "text-[#E8EDF2] hover:text-[#00FFD4]"}`;

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${(scrolled || isOpen) ? "bg-[#0A0E17] md:bg-[#0A0E17]/80 md:backdrop-blur-xl border-b border-[#1A2332]" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between h-20">
          <Logo />
          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {primary.map((l) => (
              <Link key={l.to} to={l.to} data-testid={`nav-${l.label.toLowerCase()}`}
                className={linkCls(location.pathname === l.to)}>{l.label}</Link>
            ))}
            <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" data-testid="nav-docs"
              className={linkCls(false)}>Docs</a>
            <Link to="/contact" data-testid="nav-contact"
              className={linkCls(location.pathname === "/contact")}>Contact</Link>
          </div>
          <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {isOpen && (
        <div className="md:hidden fixed inset-0 top-20 z-40 bg-[#0A0E17] overflow-y-auto">
          <div className="px-6 py-10 space-y-6">
            {primary.map((l) => (
              <Link key={l.to} to={l.to}
                className={`block text-xl font-medium transition-colors ${location.pathname === l.to ? "text-[#00FFD4]" : "text-[#E8EDF2]"}`}>{l.label}</Link>
            ))}
            <a href={DOCS_URL} target="_blank" rel="noopener noreferrer"
              className="block text-xl font-medium text-[#E8EDF2]">Docs</a>
            <Link to="/contact"
              className={`block text-xl font-medium transition-colors ${location.pathname === "/contact" ? "text-[#00FFD4]" : "text-[#E8EDF2]"}`}>Contact</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-[#060A10] py-24 md:py-32 border-t border-[#1A2332] relative">
    <div className="max-w-7xl mx-auto px-6 md:px-12">
      <div className="grid md:grid-cols-3 gap-10 mb-16">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3 mb-5">
            <SenuerenLogo className="h-12 w-auto" />
            <span className="text-2xl logo-chrome">SENUEREN</span>
          </div>
          <p className="text-[#8B9BB4] text-sm leading-relaxed max-w-md mb-4">
            Senueren is a sovereign systems bureau. We engineer deterministic decision, authority and evidence infrastructure for the autonomous economy — Quesen and Shinren — and build production-grade platforms for founders and enterprises. One team, end to end. Cape Town, global.
          </p>
                  </div>
        <div>
          <h4 className="text-xs font-bold mb-5 text-[#8B9BB4] tracking-[0.2em] uppercase font-['Outfit']">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li><a href={`mailto:${CONTACT_EMAIL}`} className="text-[#00FFD4] hover:underline" data-testid="footer-email-link">{CONTACT_EMAIL}</a></li>
            <li>
              <a
                href={`https://wa.me/${CONTACT_WHATSAPP_INTL}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00FFD4] hover:underline inline-flex items-center gap-2"
                data-testid="footer-whatsapp-link"
              >
                <MessageCircle size={14} /> WhatsApp · {CONTACT_WHATSAPP_DISPLAY}
              </a>
            </li>
            <li>
              <a
                href="https://x.com/SenuerenGroup"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00FFD4] hover:underline inline-flex items-center gap-2"
                data-testid="footer-x-link"
              >
                X · @SenuerenGroup
              </a>
            </li>
            <li><span className="text-[#8B9BB4]">Cape Town, South Africa</span></li>
          </ul>
        </div>
      </div>
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs" data-testid="footer-secondary-nav">
        <span className="text-[#8B9BB4]/60 uppercase tracking-[0.2em] font-['Outfit']">Company</span>
        <Link to="/why" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-why-link">Why Quesen</Link>
        <Link to="/agent-authorization" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-agent-auth-link">Agent Authorization</Link>
        <Link to="/faq" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-faq-link">FAQ</Link>
        <Link to="/case-studies" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-case-studies-link">Case Studies</Link>
        <Link to="/quesen/servers" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-servers-link">Servers</Link>
        <Link to="/about" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-about-link">About</Link>
        <Link to="/founder" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-founder-link">Founder</Link>
        <Link to="/mcp-security-checklist" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-mcp-checklist-link">MCP security checklist</Link>
        <Link to="/soroban-security-review" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-soroban-link">Soroban review</Link>
        <Link to="/legacy" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-legacy-link">Legacy Infrastructure</Link>
        <Link to="/services" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-services-link">Services</Link>
        <Link to="/trust" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-trust-link">Trust &amp; Policies</Link>
        <Link to="/sample-report" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-sample-report-link">Sample report</Link>
        <Link to="/capability-statement" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-capability-link">Capability statement</Link>
        <Link to="/contact" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-contact-link">Contact</Link>
      </div>
      <div className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs" data-testid="footer-ecosystem">
        <span className="text-[#8B9BB4]/60 uppercase tracking-[0.2em] font-['Outfit']">Quesen ecosystem</span>
        <a href="https://glama.ai/mcp/connectors/io.github.Shxnque/quesen" target="_blank" rel="noopener noreferrer" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-glama-link">Glama</a>
        <a href="https://github.com/punkpeye/awesome-mcp-servers" target="_blank" rel="noopener noreferrer" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-awesome-link">Awesome MCP Servers</a>
        <a href="https://github.com/Shxnque/quesen" target="_blank" rel="noopener noreferrer" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-github-link">GitHub</a>
        <a href="https://x.com/SenuerenGroup" target="_blank" rel="noopener noreferrer" className="text-[#8B9BB4] hover:text-[#00FFD4] transition-colors" data-testid="footer-x-eco-link">X</a>
      </div>
      <div className="pt-8 border-t border-[#1A2332]/50 flex flex-col md:flex-row justify-between text-xs text-[#8B9BB4]/60">
        <span>&copy; {new Date().getFullYear()} Senueren. All rights reserved.</span>
        <span className="mt-2 md:mt-0">Cape Town · Studio</span>
      </div>
    </div>
  </footer>
);

/* ── Home Page primitives ────────────────────────────────────────── */

// Internal health endpoint constant. NEVER rendered in visible copy.
const HEALTH_BASE = "https://api.senueren.co.za";

/* Orbital systems diagram — SVG core + 2 orbiting nodes.
   Container rotates slowly; each node counter-rotates to keep labels legible.
   Respects prefers-reduced-motion via the CSS class .orbit-container. */
const OrbitalDiagram = () => {
  const nodes = [
    { key: "quesen",  label: "Quesen",  hue: "#22D3EE", accent: "#4F8CFF", angle:   0, icon: <Cpu size={14} />,     to: "/quesen"  },
    { key: "shinren", label: "Shinren", hue: "#22D3EE", accent: "#22D3EE", angle: 180, icon: <Eye size={14} />,     to: "/shinren" },
  ];
  return (
    <div className="orbital-panel" data-testid="home-hero-orbital-diagram">
      <div className="orbital-inner">
        <svg viewBox="0 0 300 300" className="orbital-svg" aria-hidden="true">
          <defs>
            <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%"  stopColor="#22D3EE" stopOpacity="0.55" />
              <stop offset="60%" stopColor="#4F8CFF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#050B1A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="orbitStroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%"  stopColor="#4F8CFF" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          {/* Core glow halo */}
          <circle cx="150" cy="150" r="120" fill="url(#coreGlow)" />
          {/* Orbit rings */}
          <circle cx="150" cy="150" r="110" fill="none" stroke="url(#orbitStroke)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 4" />
          <circle cx="150" cy="150" r="82"  fill="none" stroke="url(#orbitStroke)" strokeOpacity="0.20" strokeWidth="1" />
          <circle cx="150" cy="150" r="55"  fill="none" stroke="url(#orbitStroke)" strokeOpacity="0.14" strokeWidth="1" />
          {/* Signal ticks along the outer orbit */}
          <g className="orbital-signal-ticks">
            {[0, 60, 120, 180, 240, 300].map((a) => {
              const rad = (a * Math.PI) / 180;
              return (
                <circle key={a}
                  cx={150 + 110 * Math.cos(rad)}
                  cy={150 + 110 * Math.sin(rad)}
                  r="1.4" fill="#22D3EE" opacity="0.7" />
              );
            })}
          </g>
          {/* Central core */}
          <circle cx="150" cy="150" r="26" fill="#0B1424" stroke="url(#orbitStroke)" strokeWidth="1.2" />
          <circle cx="150" cy="150" r="6"  fill="#22D3EE" opacity="0.9">
            <animate attributeName="r" values="6;7.5;6" dur="3.6s" repeatCount="indefinite" />
          </circle>
          <text x="150" y="196" textAnchor="middle" fontSize="10" letterSpacing="4"
            fill="#94A3B8" fontFamily="Outfit, sans-serif">SENUEREN</text>
        </svg>

        {/* Rotating layer with 2 orbiting nodes */}
        <div className="orbit-container">
          {nodes.map((n) => (
            <Link
              key={n.key}
              to={n.to}
              data-testid={`home-hero-orbital-node-${n.key}`}
              className="orbit-node"
              style={{
                transform: `rotate(${n.angle}deg) translate(110px) rotate(-${n.angle}deg)`,
                borderColor: `${n.hue}66`,
                boxShadow: `0 0 24px -8px ${n.accent}55`,
              }}
              aria-label={`Open ${n.label}`}
            >
              <span className="orbit-node-icon" style={{ color: n.hue }}>{n.icon}</span>
              <span className="orbit-node-label">{n.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

/* Live proof strip — real /health + /version fetch with client-measured latency.
   Never renders the production URL. Respects Page Visibility API. */
const BUILD_STATUS = (typeof window !== "undefined" && window.__QUESEN_STATUS__ && window.__QUESEN_STATUS__.checked_at)
  ? window.__QUESEN_STATUS__ : null;

const LiveProof = () => {
  const [state, setState] = useState({
    // Seeded with the result of the same probe run when this page was built (injected by
    // scripts/prerender.mjs), then replaced by a live probe from the visitor's browser.
    status: BUILD_STATUS ? BUILD_STATUS.status : "loading",   // loading | operational | degraded | unavailable | undetermined
    lastCheck: BUILD_STATUS ? new Date(BUILD_STATUS.checked_at) : null,
    latencyMs: null,
    version: BUILD_STATUS ? BUILD_STATUS.version : null,
    reportSchema: null,
  });

  useEffect(() => {
    let alive = true;
    const controller = new AbortController();

    // A probe that never settles would leave the card on "Checking" for good, so every
    // request is bounded: no answer within PROBE_TIMEOUT_MS is reported as "Unreachable".
    const PROBE_TIMEOUT_MS = 8000;
    const bounded = async (url) => {
      const attempt = new AbortController();
      const onUnmount = () => attempt.abort();
      controller.signal.addEventListener("abort", onUnmount);
      const timer = setTimeout(() => attempt.abort(), PROBE_TIMEOUT_MS);
      try {
        return await fetch(url, { signal: attempt.signal, cache: "no-store" });
      } finally {
        clearTimeout(timer);
        controller.signal.removeEventListener("abort", onUnmount);
      }
    };

    const probe = async () => {
      try {
        const t0 = performance.now();
        const healthRes = await bounded(`${HEALTH_BASE}/health`);
        const t1 = performance.now();
        // Four outcomes, never a placeholder:
        //   operational  /health answered 200 with status ok, and /version answered
        //   degraded     /health is ok but /version failed, or the answer took over 3 s
        //   unavailable  the API answered /health with an error
        //   undetermined no answer reached this browser (timeout or network): the fault
        //                may be on the visitor's side, so we do not call the API down
        let healthOk = false;
        if (healthRes.ok) {
          try { healthOk = (await healthRes.json()).status === "ok"; } catch { healthOk = false; }
        }
        let version = null, reportSchema = null, versionOk = false;
        if (healthOk) {
          try {
            const versionRes = await bounded(`${HEALTH_BASE}/version`);
            if (versionRes.ok) {
              const j = await versionRes.json();
              version = j.engine_version || null;
              reportSchema = j.report_schema_version || null;
              versionOk = Boolean(version);
            }
          } catch { /* reported as degraded below */ }
        }
        if (!alive) return;
        const latencyMs = Math.max(1, Math.round(t1 - t0));
        setState({
          status: !healthOk ? "unavailable" : (versionOk && latencyMs <= 3000 ? "operational" : "degraded"),
          lastCheck: new Date(),
          latencyMs,
          version,
          reportSchema,
        });
      } catch {
        if (!alive) return;
        setState({ status: "undetermined", lastCheck: new Date(), latencyMs: null, version: null, reportSchema: null });
      }
    };

    probe();
    const iv = setInterval(() => {
      if (document.visibilityState === "visible") probe();
    }, 45000);
    return () => {
      alive = false;
      controller.abort();
      clearInterval(iv);
    };
  }, []);

  const statusMap = {
    loading:      { label: "Probing now", dot: "#94A3B8", ring: "" },
    operational:  { label: "Operational", dot: "#34D399", ring: "heartbeat-ring" },
    degraded:     { label: "Degraded",   dot: "#FBBF24", ring: "" },
    unavailable:  { label: "Unavailable", dot: "#F87171", ring: "" },
    undetermined: { label: "Not determined", dot: "#94A3B8", ring: "" },
  };
  const s = statusMap[state.status] || statusMap.undetermined;

  const relative = (d) => {
    if (!d) return "…";
    const diff = Math.round((Date.now() - d.getTime()) / 1000);
    if (diff < 5) return "just now";
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
    return `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
  };

  const frameworks = [
    { label: "MCP",         icon: <Terminal size={12} /> },
    { label: "LangChain",   icon: <GitBranch size={12} /> },
    { label: "CrewAI",      icon: <Layers size={12} /> },
    { label: "AutoGen",     icon: <Cpu size={12} /> },
    { label: "Python",      icon: <Server size={12} /> },
    { label: "TypeScript",  icon: <Sparkles size={12} /> },
  ];

  return (
    <div className="live-proof-card" data-testid="home-live-proof">
      <div className="live-proof-row">
        <div className="live-proof-status">
          <span className={`live-proof-dot ${s.ring}`} style={{ backgroundColor: s.dot }} data-testid="home-proof-status-dot" />
          <div className="live-proof-status-text">
            <span className="live-proof-eyebrow">Production posture</span>
            <span className="live-proof-status-label" data-testid="home-proof-status">{s.label}</span>
          </div>
        </div>
        <div className="live-proof-meta">
          <div className="live-proof-meta-item" data-testid="home-proof-last-check">
            <span className="live-proof-eyebrow">Last check</span>
            <span className="live-proof-value">{relative(state.lastCheck)}</span>
          </div>
          <div className="live-proof-meta-item" data-testid="home-proof-latency">
            <span className="live-proof-eyebrow">Latency</span>
            <span className="live-proof-value">{state.latencyMs == null ? "…" : `${state.latencyMs} ms`}</span>
          </div>
          <div className="live-proof-meta-item" data-testid="home-proof-version">
            <span className="live-proof-eyebrow">Engine</span>
            <span className="live-proof-value">{state.version ? `v${state.version}` : "…"}</span>
          </div>
        </div>
      </div>
      <div className="live-proof-frameworks" data-testid="home-proof-framework-badges">
        {frameworks.map((f) => (
          <span key={f.label} className="framework-badge">
            <span className="framework-badge-icon">{f.icon}</span>
            {f.label}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ── Home Page ── */

const HomePage = () => {
  useSEO({
    title: "Senueren — MCP and AI Agent Security Reviews, and Quesen Deterministic Agent Authorization",
    description: "Fixed-price security reviews for MCP servers and AI agents ($450 triage, $900 review), and Quesen, the deterministic authorization and execution-grant layer for autonomous agents. Every claim links to evidence you can check. Cape Town.",
    path: "/",
  });

  const pillars = [
    {
      key: "quesen",
      icon: <Cpu size={22} />,
      title: "Quesen",
      subtitle: "Deterministic Trust Infrastructure",
      desc: "The decision and execution-grant layer for autonomous agents. Same input, same decision, no LLM in the scoring loop. Signed receipts anyone can verify, and single-use grants an executor consumes before it acts.",
      href: "/quesen",
      signatureClass: "sys-quesen",
    },
    {
      key: "shinren",
      icon: <Eye size={22} />,
      title: "Shinren",
      subtitle: "Protocol Intelligence System",
      desc: "Security research on agent, MCP and on-chain systems. Every finding is labelled at the rung actually proven, from source observation to a running proof of concept.",
      href: "/shinren",
      signatureClass: "sys-shinren",
    },
  ];

  const principles = [
    { icon: <Lock size={20} />,     title: "Built With Care",       line: "Every system, brand site or platform is built and looked after by us end-to-end.",                             promise: "Same team, from first sketch to shipped." },
    { icon: <Eye size={20} />,      title: "Craft Over Speed",      line: "We move quickly, but never at the cost of the finish. Good enough is not our finish line.",                  promise: "Details are the work." },
    { icon: <Sparkles size={20} />, title: "Made to Last",          line: "Systems designed to stand on their own, built so they keep working long after we walk away.",           promise: "Durable by construction." },
  ];

  return (
    <div className="min-h-screen">
      {/* ══════════════════════ HERO ══════════════════════ */}
      <section className="relative pt-28 md:pt-36 pb-20 md:pb-28 px-6 md:px-12 overflow-hidden">
        {/* Decorative aurora glow */}
        <div className="aurora-glow" aria-hidden="true" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_460px] gap-14 lg:gap-20 items-center">
            {/* Left, copy */}
            <div>
              <FadeIn>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.02] backdrop-blur">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_10px_#22D3EE]" />
                  <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#CBD5E1]">
                    Agent security reviews · Deterministic authorization
                  </span>
                </div>
              </FadeIn>
              <FadeIn delay={80}>
                <h1 className="mt-7 text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white font-['Outfit'] leading-[1.02] tracking-tight">
                  Deterministic infrastructure
                  <span className="block gradient-text">for the autonomous economy.</span>
                </h1>
              </FadeIn>
              <FadeIn delay={160}>
                <p className="mt-7 text-[15px] md:text-lg text-[#94A3B8] leading-relaxed max-w-xl">
                  We review MCP servers and AI-agent tool boundaries for a fixed price,
                  and we build Quesen, the deterministic decision and execution-grant
                  layer that tells an agent whether an action may run. Two systems,
                  one evidence standard: every claim on this site links to something
                  you can check.
                </p>
              </FadeIn>
              <FadeIn delay={240}>
                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <a href="#reviews" data-testid="home-hero-reviews-button"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[#050B1A] bg-gradient-to-r from-[#22D3EE] to-[#34D399] hover:shadow-[0_0_36px_rgba(34,211,238,0.35)] transition-shadow duration-500">
                    Security reviews from $450 <ArrowRight size={15} />
                  </a>
                  <Link to="/evidence" data-testid="home-hero-evidence-button"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[#E2E8F0] border border-[#22D3EE]/30 hover:border-[#22D3EE]/60 hover:text-white transition-colors duration-500">
                    Check our evidence <ChevronRight size={15} />
                  </Link>
                  <Link to="/quesen" data-testid="home-hero-integration-surface-button"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[#E2E8F0] border border-white/10 hover:border-[#22D3EE]/40 hover:text-white transition-colors duration-500">
                    Quesen <ChevronRight size={15} />
                  </Link>
                </div>
              </FadeIn>
              <FadeIn delay={320}>
                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11px] tracking-[0.18em] uppercase text-[#8A98AD]">
                  <span className="flex items-center gap-2"><Activity size={12} className="text-[#22D3EE]" /> Live engine, probed below</span>
                  <span className="text-[#334155]">·</span>
                  <span className="flex items-center gap-2"><Shield size={12} className="text-[#34D399]" /> Fixed scope, fixed price</span>
                  <span className="text-[#334155]">·</span>
                  <span className="flex items-center gap-2"><Radar size={12} className="text-[#4F8CFF]" /> Authorized scope only</span>
                </div>
              </FadeIn>
            </div>

            {/* Right, orbital diagram */}
            <FadeIn delay={140}>
              <OrbitalDiagram />
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ══════════════════════ LIVING PROOF ══════════════════════ */}
      <section className="px-6 md:px-12 pb-6 md:pb-10">
        <div className="max-w-7xl mx-auto">
          <FadeIn>
            <LiveProof />
          </FadeIn>
        </div>
      </section>

      {/* ══════════════════════ REVIEWS (what you can buy) ══════════════════════ */}
      <section id="reviews" className="py-20 md:py-24 px-6 md:px-12 relative scroll-mt-24" data-testid="home-reviews">
        <div className="max-w-7xl mx-auto">
          <FadeIn>
            <div className="mb-10 max-w-2xl">
              <div className="accent-bar w-12 mb-6" />
              <p className="text-xs font-bold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Security reviews</p>
              <h2 className="text-3xl md:text-4xl font-bold text-white font-['Outfit'] tracking-tight">Two reviews. The price is on the page.</h2>
              <p className="text-[#94A3B8] mt-4 text-base leading-relaxed">
                For teams shipping an MCP server or an agent that can call tools. We attack the boundary between what a
                message says and what your agent is allowed to do, and every finding comes with a reproduction.
              </p>
            </div>
          </FadeIn>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              { k: "triage", name: "Security Triage", price: "$450", time: "48 hours", scope: "One MCP server or one agent/tool boundary.", out: "Findings in priority order with reproductions, and a one-page remediation report. The $450 is credited in full against an MCP Security Review of the same system commissioned within 30 days of the triage report." },
              { k: "review", name: "MCP Security Review", price: "$900", time: "72 hours", scope: "An MCP server or agent, its tools, and the seam between authorization and execution.", out: "Everything in triage, plus authorization-versus-execution mapping, a 30-minute findings walkthrough and one retest of the original findings within 30 days." },
            ].map((o, i) => (
              <FadeIn key={o.k} delay={i * 80}>
                <div className="h-full bg-[#0B1424]/70 border border-white/[0.08] rounded-2xl p-7 backdrop-blur flex flex-col" data-testid={`home-review-${o.k}`}>
                  <div className="flex items-baseline justify-between gap-4 mb-1">
                    <h3 className="text-xl font-bold text-white font-['Outfit']">{o.name}</h3>
                    <span className="text-3xl font-bold text-[#34D399] font-['Outfit']" data-testid={`home-review-${o.k}-price`}>{o.price}</span>
                  </div>
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#8A98AD] mb-4">Fixed price · {o.time}</p>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed mb-2"><span className="text-[#8A98AD]">Scope: </span>{o.scope}</p>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed mb-6 flex-grow"><span className="text-[#8A98AD]">You get: </span>{o.out}</p>
                  <div className="flex flex-wrap gap-3">
                    <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${o.name}: scope request`)}`} data-testid={`home-review-${o.k}-start`}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[#050B1A] bg-gradient-to-r from-[#22D3EE] to-[#34D399]">
                      Start by email <ArrowRight size={15} />
                    </a>
                    <a href={`https://wa.me/${CONTACT_WHATSAPP_INTL}?text=${encodeURIComponent(`Hi Senueren, I have a question about the ${o.name}.`)}`} target="_blank" rel="noreferrer" data-testid={`home-review-${o.k}-whatsapp`}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[#E2E8F0] border border-[#34D399]/40 hover:border-[#34D399] transition-colors">
                      <MessageCircle size={15} /> WhatsApp
                    </a>
                    <Link to="/services" data-testid={`home-review-${o.k}-details`}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[#E2E8F0] border border-white/10 hover:border-[#22D3EE]/40 transition-colors">
                      Checklist and process <ChevronRight size={15} />
                    </Link>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
          <FadeIn delay={160}>
            <div className="mt-5 bg-[#0B1424]/70 border border-white/[0.08] rounded-2xl p-7 backdrop-blur" data-testid="home-review-proof">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#22D3EE] mb-3">Why trust the reviewer</p>
              <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-3xl">
                Two of our public findings were confirmed by a proof of concept running against the project&apos;s own code:
                a vault drain through a caller-supplied authorizer in a Soroban options vault, and vote-weight recycling
                that defeats quorum in a governance contract. Both threads are public.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                <a href="https://github.com/Zenith-options/contracts/issues/120" target="_blank" rel="noreferrer" data-testid="home-review-proof-zenith" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22D3EE] hover:underline">Vault drain finding <ArrowUpRight size={13} /></a>
                <a href="https://github.com/veracindarella/votechain-contracts/issues/92" target="_blank" rel="noreferrer" data-testid="home-review-proof-votechain" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22D3EE] hover:underline">Quorum finding <ArrowUpRight size={13} /></a>
                <Link to="/evidence" data-testid="home-review-proof-evidence" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22D3EE] hover:underline">All evidence <ArrowRight size={13} /></Link>
              </div>
              <p className="text-sm text-[#8A98AD] leading-relaxed mt-4">
                Paid by invoice in US dollars; work starts on payment. We review only what you own or what a published program puts in scope.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ══════════════════════ SYSTEMS GRID ══════════════════════ */}
      <section id="systems" className="py-24 md:py-32 px-6 md:px-12 relative">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-12 lg:gap-16 items-start">
            {/* Left legend */}
            <div className="lg:sticky lg:top-32">
              <FadeIn>
                <div className="accent-bar w-12 mb-6" />
                <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Operational Primitives</p>
                <h2 className="text-3xl md:text-4xl font-bold text-white font-['Outfit'] tracking-tight">The two systems.</h2>
                <p className="text-[#94A3B8] mt-4 text-sm leading-relaxed">
                  Quesen decides and grants. Shinren finds what is broken.
                  The reviews above are Shinren's method, sold at a fixed price.
                </p>
                <Link to="/why" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#22D3EE] hover:text-[#34D399] transition-colors" data-testid="home-systems-interlock-cta">
                  See how they interlock <ArrowRight size={13} />
                </Link>
              </FadeIn>
            </div>

            {/* Right cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {pillars.map((p, i) => (
                <FadeIn key={p.key} delay={i * 80}>
                  <Link to={p.href} className={`system-card ${p.signatureClass}`} data-testid={`home-system-card-${p.key}`}>
                    <div className="system-card-inner">
                      <div className="system-card-header">
                        <div className="system-card-icon">{p.icon}</div>
                        <ChevronRight size={16} className="system-card-chev" />
                      </div>
                      <h3 className="system-card-title">{p.title}</h3>
                      <p className="system-card-subtitle">{p.subtitle}</p>
                      <p className="system-card-desc">{p.desc}</p>
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════ OPERATING PRINCIPLES ══════════════════════ */}
      <section id="principles" className="py-24 md:py-32 px-6 md:px-12 relative">
        <div className="section-radial-halo" aria-hidden="true" />
        <div className="max-w-7xl mx-auto relative z-10">
          <FadeIn>
            <div className="mb-14 md:mb-16 max-w-2xl">
              <div className="accent-bar w-12 mb-6" />
              <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Principles</p>
              <h2 className="text-3xl md:text-4xl font-bold text-white font-['Outfit'] tracking-tight">
                Non-negotiable invariants.
              </h2>
              <p className="text-[#94A3B8] mt-4 text-sm md:text-base leading-relaxed">
                Every system operates under the same three commitments. They govern what we build, what we ship, and what we refuse.
              </p>
            </div>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {principles.map((p, i) => (
              <FadeIn key={p.title} delay={i * 100}>
                <div className="plaque" data-testid={`home-principle-${i}`}>
                  <div className="plaque-notch" aria-hidden="true" />
                  <div className="plaque-icon">{p.icon}</div>
                  <div className="plaque-hairline" aria-hidden="true" />
                  <h3 className="plaque-title">{p.title}</h3>
                  <p className="plaque-body">{p.line}</p>
                  <p className="plaque-promise">{p.promise}</p>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Manifest blockquote */}
          <FadeIn delay={240}>
            <div className="manifest-block">
              <div className="manifest-halo" aria-hidden="true" />
              <blockquote className="manifest-quote">
                <span aria-hidden="true" className="manifest-marks">"</span>
                We do not build for the market.
                <span className="block gradient-text">We build for the problem.</span>
              </blockquote>
              <div className="manifest-underline" aria-hidden="true" />
              <p className="manifest-signature">Senueren · Cape Town</p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ══════════════════════ FOUNDER ══════════════════════ */}
      <section className="pb-20 md:pb-24 px-6 md:px-12" data-testid="home-founder">
        <div className="max-w-7xl mx-auto">
          <FadeIn>
            <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10 grid md:grid-cols-[minmax(0,1fr)_auto] gap-8 items-center">
              <div>
                <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#22D3EE] mb-3">Founder</p>
                <h2 className="text-2xl md:text-3xl font-bold text-white font-['Outfit'] tracking-tight">Quelum Wilson</h2>
                <p className="text-[#94A3B8] mt-3 text-sm md:text-base leading-relaxed max-w-2xl">
                  Senueren is founder-led from Cape Town. Four security learning credentials from The Linux Foundation, AttackIQ and IBM SkillsBuild, each verifiable on Credly, alongside merged open-source contributions and published security findings.
                </p>
                <Link to="/founder" data-testid="home-founder-link"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#00FFD4] hover:underline">
                  The work, with a link to each public record <ArrowRight size={14} />
                </Link>
              </div>
              <div className="flex items-center gap-3" aria-hidden="true">
                {["lfd121", "lfs182", "purple-teaming", "cybersecurity-fundamentals"].map((s) => (
                  <img key={s} src={`/credentials/${s}.png`} alt="" width="64" height="64" loading="lazy" decoding="async"
                    className="w-14 h-14 md:w-16 md:h-16 object-contain" />
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ══════════════════════ CTA RAIL ══════════════════════ */}
      <section className="pb-28 md:pb-36 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-5">
            {/* Developers */}
            <div className="cta-lane cta-lane-dev">
              <div className="cta-lane-eyebrow">
                <Terminal size={14} />
                <span>Developers / Integrators</span>
              </div>
              <h3 className="cta-lane-title">Gate an agent action on a deterministic decision.</h3>
              <p className="cta-lane-desc">
                Python · JavaScript / TypeScript · LangChain · CrewAI · AutoGen · MCP over Streamable HTTP.
                Same interface, deterministic responses, versioned by construction.
              </p>
              <div className="cta-lane-actions">
                <Link to="/quesen" data-testid="home-cta-rail-read-quesen-button"
                  className="cta-primary">
                  Read Quesen <ArrowRight size={14} />
                </Link>
                <a href="https://github.com/Shxnque?tab=repositories&q=quesen" target="_blank" rel="noreferrer"
                  data-testid="home-cta-rail-sdks-button" className="cta-secondary">
                  View SDKs <ChevronRight size={14} />
                </a>
              </div>
            </div>

            {/* Partners / Founders */}
            <div className="cta-lane cta-lane-partners">
              <div className="cta-lane-eyebrow">
                <LineChart size={14} />
                <span>Founders & Partners</span>
              </div>
              <h3 className="cta-lane-title">Have a project in mind?</h3>
              <p className="cta-lane-desc">
                From a brand site to a full platform, tell us what you're
                building. We'll respond within one working day with a scoped
                proposal and a price. Straight talk, no jargon.
              </p>
              <div className="cta-lane-actions">
                <Link to="/contact" data-testid="home-cta-rail-contact-button"
                  className="cta-primary">
                  Get in touch <ArrowRight size={14} />
                </Link>
                <Link to="/legacy" data-testid="home-cta-rail-legacy-button" className="cta-secondary">
                  Legacy infrastructure <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ── About Page ── */

const AboutPage = () => {
  useSEO({
    title: "About Senueren — Cape Town Sovereign-Systems Studio",
    description: "Senueren is a sovereign systems bureau in Cape Town engineering deterministic autonomous-agent infrastructure (Quesen, Shinren) and production-grade platform builds. Founded by Quelum Wilson.",
    path: "/about",
  });
  return (
    <div className="min-h-screen bg-[#0A0E17] pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-6 md:px-12">
        <FadeIn>
          <div className="mb-16">
            <div className="accent-bar w-12 mb-6"></div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#00FFD4] mb-3">Bureau</p>
            <h1 className="text-4xl md:text-5xl tracking-tight font-bold text-white font-['Outfit']">
              About Senueren
            </h1>
          </div>
        </FadeIn>

        <div className="space-y-10">
          <FadeIn>
            <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 font-['Outfit']">
                A research and execution bureau
              </h2>
              <p className="text-[#8B9BB4] leading-relaxed mb-4">
                Senueren is a sovereign systems bureau engineering proprietary intelligence and security infrastructure across autonomous-agent systems and decentralized protocols, alongside production-grade platform builds for founders and enterprises. We ship considered work, maintain it after launch, and engage selectively and deliberately.
              </p>
              <p className="text-[#8B9BB4] leading-relaxed">
                Our two operational primitives, Quesen and Shinren, form closed-loop systems for identifying, modelling, governing and structuring information across complex protocol environments. Our legacy-infrastructure work covers everything from brand sites to full-stack platforms, built with the same discipline as the sovereign stack.
              </p>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-6">
            <FadeIn delay={100}>
              <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 card-glow h-full">
                <div className="w-11 h-11 rounded-lg bg-[#0A0E17] border border-[#1A2332] flex items-center justify-center text-[#00FFD4] mb-5">
                  <Globe size={20} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 font-['Outfit']">Domain</h3>
                <p className="text-[#8B9BB4] leading-relaxed">
                  Decentralized protocol security, autonomous-agent decision systems, governance mechanism design, and structured intelligence extraction. Plus a dedicated legacy-infrastructure practice for legacy infrastructure builds.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={200}>
              <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 card-glow h-full">
                <div className="w-11 h-11 rounded-lg bg-[#0A0E17] border border-[#1A2332] flex items-center justify-center text-[#00FFD4] mb-5">
                  <Shield size={20} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 font-['Outfit']">Posture</h3>
                <p className="text-[#8B9BB4] leading-relaxed">
                  Small team, hands-on, honest. We build serious things and stay approachable while we do it, warm on the phone, precise on the page.
                </p>
              </div>
            </FadeIn>
          </div>

          {/* Founder Section */}
          <FadeIn delay={150}>
            <div className="bg-gradient-to-br from-[#0F1419] to-[#0A0E17] border border-[#00FFD4]/20 rounded-2xl p-8 md:p-10">
              <div className="flex flex-col md:flex-row items-start gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#4A9FD8] to-[#00FFD4] flex items-center justify-center text-[#00FFD4] text-2xl font-bold flex-shrink-0 font-['Outfit']">
                  QW
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1 font-['Outfit']">Quelum Wilson</h3>
                  <p className="text-[#00FFD4] text-sm font-medium mb-4">Founder</p>
                  <p className="text-[#8B9BB4] leading-relaxed mb-3">
                    Senueren was established by Quelum Wilson in Cape Town with a singular orientation: build systems of consequence. The bureau operates at the intersection of autonomous-agent infrastructure, decentralized protocols, and security research, with a separate practice for legacy infrastructure (legacy infrastructure builds).
                  </p>
                  <p className="text-[#8B9BB4] leading-relaxed">
                    Prior to the bureau's current configuration, foundational work in systems architecture and operational engineering informed the development of each proprietary primitive.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#8B9BB4]">
                    <span className="flex items-center gap-2">
                      <MapPin size={14} className="text-[#00FFD4]" /> Cape Town, South Africa
                    </span>
                    <Link to="/founder" data-testid="about-founder-link" className="inline-flex items-center gap-1.5 font-semibold text-[#00FFD4] hover:underline">
                      Work, public record and credentials <ArrowRight size={14} />
                    </Link>
                    <a href="https://www.linkedin.com/in/quelumwilson" target="_blank" rel="me noopener noreferrer" data-testid="about-linkedin-link" className="text-white hover:text-[#00FFD4] transition-colors">LinkedIn</a>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Key Facts — crawlable definition list for AI search / AEO (verifiable facts only) */}
          <FadeIn delay={175}>
            <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 font-['Outfit']">Key facts</h2>
              <dl className="grid sm:grid-cols-2 gap-x-10 gap-y-4">
                {[
                  ["Company name", "Senueren"],
                  ["Type", "Independent research & security studio"],
                  ["Founder", "Quelum Wilson"],
                  ["Headquarters", "Cape Town, South Africa"],
                  ["Core offering", "Quesen — a deterministic decision, authority & evidence layer for autonomous agents"],
                  ["Primitives", "Quesen, Shinren"],
                  ["Services", "Security Triage ($450) and MCP Security Review ($900) for MCP servers and agent tool boundaries; pre-audit smart-contract review; legacy-infrastructure builds"],
                  ["Category", "AI-agent authorization / runtime governance (the decision after authentication)"],
                  ["Response time", "Within one working day"],
                  ["Website", "senueren.co.za"],
                  ["GitHub", "github.com/Shxnque"],
                  ["Founder profile", "senueren.co.za/founder"],
                  ["LinkedIn", "linkedin.com/in/quelumwilson"],
                  ["Public record", "Verifiable engagements at senueren.co.za/evidence"],
                ].map(([k, v]) => (
                  <div key={k} className="border-b border-[#1A2332] pb-3">
                    <dt className="text-xs font-bold tracking-[0.15em] uppercase text-[#00FFD4] mb-1">{k}</dt>
                    <dd className="text-[#C7D2E0] leading-relaxed">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </FadeIn>

          {/* How Senueren works */}
          <FadeIn delay={185}>
            <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 font-['Outfit']">How Senueren works</h2>
              <p className="text-[#8B9BB4] leading-relaxed">
                Engagements start with a short scoping conversation, then a fixed, written scope before any work begins. You work directly with the founder, not a handoff chain. Security reviews are evidence-first: every finding ships with a reproduction (a runnable proof-of-concept) and a remediation, never a severity claim without proof. We reply within one working day, by email or WhatsApp.
              </p>
            </div>
          </FadeIn>

          {/* FAQ */}
          <FadeIn delay={195}>
            <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 font-['Outfit']">Frequently asked questions</h2>
              <div className="space-y-6">
                {[
                  ["What does Senueren do?", "Senueren builds deterministic decision, authority and evidence infrastructure for autonomous agents (Quesen), runs evidence-first security research and pre-audit smart-contract review (Shinren), and delivers production-grade platform builds. It is a sovereign systems bureau headquartered in Cape Town."],
                  ["What is Quesen?", "Quesen is a portable, deterministic decision and authorization layer for autonomous agents. Its live risk engine returns PROCEED / REVIEW / SKIP, and its typed-security-context authorization path returns PASS / REVIEW / BLOCK / SKIP — always with machine reason codes, a pinned ruleset and a replayable receipt, so the same inputs always produce the same output. It interoperates with identity, MCP, payment rails and execution frameworks rather than replacing them."],
                  ["Do you do smart-contract audits?", "Yes — evidence-first pre-audit and security review, including runnable proof-of-concept reproductions. We prefer fresh, low-duplication and niche-VM targets, and we never make a severity claim without a proof."],
                  ["Where are you based and how do I reach you?", "Cape Town, South Africa. Email or WhatsApp via senueren.co.za/contact; we reply within one working day."],
                ].map(([q, a]) => (
                  <div key={q}>
                    <h3 className="text-lg font-bold text-white mb-2 font-['Outfit']">{q}</h3>
                    <p className="text-[#8B9BB4] leading-relaxed">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Shinren FAQ — security research & pre-audit review */}
          <FadeIn delay={210}>
            <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10 mt-6">
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#22D3EE] mb-2">Shinren</p>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 font-['Outfit']">Security research &amp; pre-audit review — FAQ</h2>
              <div className="space-y-6">
                {[
                  ["What is Shinren?", "Shinren is Senueren's protocol-intelligence and security-research practice. It reviews source and protocol design, reproduces issues with evidence, and reports them responsibly — one operational pillar of Senueren, not a separate agency."],
                  ["What does Shinren assess?", "Authorized technical surfaces, scoped per engagement: smart-contract and protocol source (including niche VMs such as Soroban/Rust, not only EVM), agent/MCP tool-execution and authority boundaries, and web/API application surfaces. It is not limited to smart-contract audits."],
                  ["How does Shinren validate a finding?", "Along an explicit evidence ladder — Observed → Reproduced → Runtime-confirmed → Reported → Remediated → Retested. A source-level observation is never presented as a runtime-confirmed vulnerability unless a proof-of-concept actually reproduces it; every severity claim carries the evidence that supports it."],
                  ["Does Shinren publish vulnerabilities?", "Findings follow responsible disclosure. Sensitive exploit detail is shared privately with the asset owner, not exposed publicly to look impressive. Active assessment of any system begins only inside a published program scope or a signed authorization."],
                  ["How is this different from bug-bounty hunting?", "Shinren is oriented to authorized assessments and reproducible engineering evidence — a scoped review with a findings log, remediation guidance and a retest path — rather than relying on public bounty marketplaces. Discovery records a request; it never starts an audit without authorization."],
                ].map(([q, a]) => (
                  <div key={q}>
                    <h3 className="text-lg font-bold text-white mb-2 font-['Outfit']">{q}</h3>
                    <p className="text-[#8B9BB4] leading-relaxed">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
};

/* ── Contact Page ── */

const ContactPage = () => {
  useSEO({
    title: "Contact Senueren — Quesen Access, Integrations & Engagements",
    description: "Get in touch with Senueren. Cape Town, South Africa. We reply within one working day.",
    path: "/contact",
  });
  return (
    <div className="min-h-screen bg-[#0A0E17] pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        <FadeIn>
          <div className="mb-16">
            <div className="accent-bar w-12 mb-6"></div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#00FFD4] mb-3">Contact</p>
            <h1 className="text-4xl md:text-5xl tracking-tight font-bold text-white mb-4 font-['Outfit']">
              Enquiries
            </h1>
            <p className="text-lg text-[#8B9BB4] max-w-2xl">
              Whether it’s strategic infrastructure, protocol security, or a brand-new website or platform, we’d love to hear about it. Drop us a note and we’ll get back within one working day.
            </p>
          </div>
        </FadeIn>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <FadeIn delay={100}>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="block bg-[#0F1419] border border-[#1A2332] rounded-2xl p-6 card-glow hover:border-[#00FFD4]/40 transition-colors"
              data-testid="contact-email-card"
            >
              <div className="w-12 h-12 rounded-lg bg-[#0A0E17] border border-[#1A2332] flex items-center justify-center text-[#00FFD4] mb-5">
                <Mail size={24} />
              </div>
              <h3 className="text-white font-bold text-sm mb-2 font-['Outfit']">Email</h3>
              <span className="text-[#00FFD4] text-sm hover:underline break-all">{CONTACT_EMAIL}</span>
            </a>
          </FadeIn>
          <FadeIn delay={150}>
            <a
              href={`https://wa.me/${CONTACT_WHATSAPP_INTL}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-[#0F1419] border border-[#1A2332] rounded-2xl p-6 card-glow hover:border-[#00FFD4]/40 transition-colors"
              data-testid="contact-whatsapp-card"
            >
              <div className="w-12 h-12 rounded-lg bg-[#0A0E17] border border-[#1A2332] flex items-center justify-center text-[#00FFD4] mb-5">
                <MessageCircle size={24} />
              </div>
              <h3 className="text-white font-bold text-sm mb-2 font-['Outfit']">WhatsApp</h3>
              <span className="text-[#00FFD4] text-sm hover:underline">{CONTACT_WHATSAPP_DISPLAY}</span>
              <p className="text-[11px] text-[#8B9BB4] mt-2">Fastest way to reach us on a workday.</p>
            </a>
          </FadeIn>
          <FadeIn delay={200}>
            <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-6 card-glow" data-testid="contact-location-card">
              <div className="w-12 h-12 rounded-lg bg-[#0A0E17] border border-[#1A2332] flex items-center justify-center text-[#00FFD4] mb-5">
                <MapPin size={24} />
              </div>
              <h3 className="text-white font-bold text-sm mb-2 font-['Outfit']">Location</h3>
              <p className="text-[#8B9BB4] text-sm">Cape Town, South Africa</p>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={300}>
          <div className="mt-10 p-6 bg-[#0F1419]/50 border border-[#1A2332] rounded-2xl text-center">
            <p className="text-[#8B9BB4] text-sm">
              Prefer email? Drop us a line at{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#00FFD4] hover:underline">
                {CONTACT_EMAIL}
              </a>{' '}
              and we’ll come back within one working day.
            </p>
          </div>
        </FadeIn>
      </div>
    </div>
  );
};

/* ── FAQ Page (dedicated, crawlable — mirrors prerender FAQPage schema) ── */

const FaqPage = () => {
  useSEO({
    title: "FAQ — Senueren, Quesen & Shinren | Frequently Asked Questions",
    description: "Answers about Senueren: what we do, what Quesen is, whether we do smart-contract audits, how Shinren validates findings along its evidence ladder, and how to reach our Cape Town bureau.",
    path: "/faq",
  });
  const Section = ({ eyebrow, eyebrowColor, heading, items }) => (
    <FadeIn>
      <div className="bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10">
        {eyebrow && (
          <p className="text-xs font-bold tracking-[0.2em] uppercase mb-2" style={{ color: eyebrowColor }}>{eyebrow}</p>
        )}
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 font-['Outfit']">{heading}</h2>
        <div className="divide-y divide-[#1A2332]">
          {items.map(([q, a]) => (
            <div key={q} className="py-5 first:pt-0 last:pb-0">
              <h3 className="text-lg font-bold text-white mb-2 font-['Outfit']">{q}</h3>
              <p className="text-[#8B9BB4] leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </FadeIn>
  );
  return (
    <div className="min-h-screen bg-[#0A0E17] pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        <FadeIn>
          <div className="mb-14">
            <div className="accent-bar w-12 mb-6"></div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#00FFD4] mb-3">Frequently asked questions</p>
            <h1 className="text-4xl md:text-5xl tracking-tight font-bold text-white font-['Outfit'] mb-4">
              Questions, answered
            </h1>
            <p className="text-lg text-[#8B9BB4] max-w-2xl leading-relaxed">
              What Senueren does, how Quesen works, and how Shinren runs evidence-first security research. Can&rsquo;t find your answer?{' '}
              <Link to="/contact" className="text-[#00FFD4] hover:underline">Get in touch</Link> — we reply within one working day.
            </p>
          </div>
        </FadeIn>

        <div className="space-y-6">
          <Section heading="About Senueren &amp; Quesen" items={GENERAL_FAQ} />
          <Section eyebrow="Quesen" eyebrowColor="#22D3EE" heading="Quesen: decisions, grants, policy and verification" items={QUESEN_FAQ} />
          <Section eyebrow="Shinren" eyebrowColor="#22D3EE" heading="Security research &amp; pre-audit review" items={SHINREN_FAQ} />
        </div>

        <FadeIn>
          <div className="mt-10 p-8 bg-gradient-to-br from-[#0F1419] to-[#0A0E17] border border-[#00FFD4]/20 rounded-2xl text-center">
            <h3 className="text-xl font-bold text-white mb-2 font-['Outfit']">Still have a question?</h3>
            <p className="text-[#8B9BB4] mb-5">Talk to the studio directly — no sales chain, straight to the people who build.</p>
            <Link to="/contact" data-testid="faq-contact-cta" className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-[#050B1A] bg-gradient-to-r from-[#4A9FD8] to-[#00FFD4] hover:shadow-[0_0_40px_rgba(0,255,212,0.35)] transition-all">
              Contact Senueren <ArrowRight size={16} />
            </Link>
          </div>
        </FadeIn>
      </div>
    </div>
  );
};

/* ── Main App ── */

function App() {
  // GitHub Pages SPA-redirect: 404.html serialised the intended deep-link path
  // into a hash-style query string. If we detect it on load, rewrite the URL
  // back into the real pathname *before* BrowserRouter mounts, so React Router
  // renders the correct route on first paint.
  //
  // This is the second half of the rafgraph/spa-github-pages pattern and is
  // what actually makes /quesen, /quesen/servers, /shinren etc. crawlable on
  // GitHub Pages (Google will follow the 30x-style rewrite and index the
  // canonical URL, not the 404).
  useEffect(() => {
    const l = window.location;
    if (l.search && l.search.startsWith('?/')) {
      const decoded = l.search
        .slice(2)
        .split('&')
        .map((s) => s.replace(/~and~/g, '&'))
        .join('?');
      const [path, query] = decoded.split('?');
      window.history.replaceState(
        null,
        '',
        l.pathname.slice(0, -1) + '/' + path + (query ? '?' + query : '') + l.hash
      );
    }
  }, []);

  return (
    <BrowserRouter>
      <div className="App">
        <ScrollToTop />
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/why" element={<WhyPage />} />
          <Route path="/quesen" element={<QuesenPage />} />
          <Route path="/agent-authorization" element={<AgentAuthorizationPage />} />
          <Route path="/quesen/servers" element={<QuesenServersPage />} />
          <Route path="/try" element={<TryQuesenPage />} />
          <Route path="/evidence" element={<EvidencePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/shinren" element={<ShinrenPage />} />
          <Route path="/case-studies" element={<CaseStudiesPage />} />
          <Route path="/legacy" element={<LegacyPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/founder" element={<FounderPage />} />
          <Route path="/soroban-security-review" element={<SorobanReviewPage />} />
          <Route path="/mcp-security-checklist" element={<McpChecklistPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/trust" element={<TrustPage />} />
          <Route path="/sample-report" element={<SampleReportPage />} />
          <Route path="/capability-statement" element={<CapabilityPage />} />
          <Route path="/contact" element={<ContactPage />} />
          {/* Unknown or retired URLs land on the home page instead of an empty shell. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;