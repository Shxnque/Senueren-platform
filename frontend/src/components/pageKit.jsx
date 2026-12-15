import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";

const SITE_URL = "https://senueren.co.za";

export const useSEO = ({ title, description, path }) => {
  useEffect(() => {
    const fullUrl = `${SITE_URL}${path}`;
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
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:url"]', "content", fullUrl);
    setMeta('link[rel="canonical"]', "href", fullUrl);
  }, [title, description, path]);
};

export const PageShell = ({ eyebrow, title, lede, children, testId }) => (
  <div className="min-h-screen bg-[#0A0E17] pt-28 pb-20" data-testid={testId}>
    <div className="max-w-5xl mx-auto px-6 md:px-12">
      <header className="mb-14">
        <div className="accent-bar w-12 mb-6" />
        <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#00FFD4] mb-3">{eyebrow}</p>
        <h1 className="text-4xl sm:text-5xl tracking-tight font-bold text-white font-['Outfit'] max-w-3xl">{title}</h1>
        {lede && <p className="text-[#94A3B8] mt-6 max-w-3xl text-base md:text-lg leading-relaxed">{lede}</p>}
      </header>
      <div className="space-y-10">{children}</div>
    </div>
  </div>
);

export const Section = ({ id, title, intro, children, testId }) => (
  <section id={id} className="scroll-mt-28 bg-[#0F1419] border border-[#1A2332] rounded-2xl p-8 md:p-10" data-testid={testId}>
    <h2 className="text-2xl md:text-3xl font-bold text-white font-['Outfit']">{title}</h2>
    {intro && <p className="text-[#8B9BB4] leading-relaxed mt-4 max-w-3xl">{intro}</p>}
    <div className="mt-6">{children}</div>
  </section>
);

export const Ext = ({ href, children, testId, className = "" }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" data-testid={testId}
    className={`inline-flex items-center gap-1.5 text-[#00FFD4] hover:underline ${className}`}>
    {children} <ExternalLink size={13} className="flex-shrink-0" />
  </a>
);

export const Go = ({ to, children, testId, className = "" }) => (
  <Link to={to} data-testid={testId} className={`inline-flex items-center gap-1.5 text-[#00FFD4] hover:underline ${className}`}>
    {children} <ArrowRight size={14} className="flex-shrink-0" />
  </Link>
);

export const Faq = ({ items, testId }) => (
  <Section title="Questions" testId={testId}>
    <dl className="divide-y divide-[#1A2332]">
      {items.map(([q, a]) => (
        <div key={q} className="py-5 first:pt-0 last:pb-0">
          <dt className="text-white font-semibold">{q}</dt>
          <dd className="text-[#8B9BB4] leading-relaxed mt-2 text-sm md:text-base">{a}</dd>
        </div>
      ))}
    </dl>
  </Section>
);

export const ReviewCta = ({ title, body, testId }) => (
  <section className="rounded-2xl p-8 md:p-10 border border-[#00FFD4]/25 bg-gradient-to-br from-[#0F1419] to-[#0A0E17]" data-testid={testId}>
    <h2 className="text-2xl md:text-3xl font-bold text-white font-['Outfit']">{title}</h2>
    <p className="text-[#8B9BB4] leading-relaxed mt-4 max-w-2xl">{body}</p>
    <div className="mt-6 flex flex-wrap gap-4">
      <Link to="/services" data-testid={`${testId}-services-button`}
        className="inline-flex items-center gap-2 rounded-full bg-[#00FFD4] text-[#0A0E17] font-semibold text-sm px-6 py-3 transition-transform duration-300 hover:-translate-y-0.5">
        See reviews and prices <ArrowRight size={15} />
      </Link>
      <Link to="/sample-report" data-testid={`${testId}-sample-button`}
        className="inline-flex items-center gap-2 rounded-full border border-[#1A2332] text-white font-semibold text-sm px-6 py-3 transition-colors duration-300 hover:border-[#00FFD4]">
        Read a sample report
      </Link>
    </div>
  </section>
);
