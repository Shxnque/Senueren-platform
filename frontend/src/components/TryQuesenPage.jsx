import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, Play, ShieldCheck, BookOpen, Check, X as XIcon } from "lucide-react";

/**
 * /try  The real engine, live: a typed security decision (TSC) and the execution-grant
 * enforcement cases, run from the visitor's browser against the hosted API.
 * No signup. Two free sandbox keys are issued (agent + executor) and kept for the tab.
 */

const API = "https://api.senueren.co.za";
const SITE_URL = "https://senueren.co.za";
const TARGET = "https://pay.partner.example/v1/transfers";
const READ_TARGET = "https://api.partner.example/catalog";

const enc = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const useSEO = () => {
  useEffect(() => {
    document.title = "Try Quesen Live: Agent Authorization Decisions and Execution Grants | Senueren";
    const set = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val); };
    set('meta[name="description"]', "content",
      "Run the live Quesen engine in your browser: a typed security decision for an agent payment, a refused execution grant (403), a rejected caller-supplied PASS (422), an action mismatch that does not burn the grant, and a second consume refused with 409.");
    set('link[rel="canonical"]', "href", `${SITE_URL}/try`);
  }, []);
};

async function call(path, key, body) {
  const r = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(key ? { "X-API-Key": key } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let j = {};
  try { j = await r.json(); } catch { /* non-JSON body */ }
  return { status: r.status, j };
}

async function sandboxKey(slot) {
  const cached = sessionStorage.getItem(`quesen-try-${slot}`);
  if (cached) return cached;
  const { status, j } = await call("/sandbox/keys");
  if (status === 429) throw new Error("The sandbox issues five keys per hour per network. Try again later.");
  if (status !== 200 || !j.api_key) throw new Error(`Could not get a sandbox key (HTTP ${status}).`);
  sessionStorage.setItem(`quesen-try-${slot}`, j.api_key);
  return j.api_key;
}

async function makeAttester() {
  try {
    const kp = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
    const pub = hex(await crypto.subtle.exportKey("raw", kp.publicKey));
    return { pub, sign: (bytes) => crypto.subtle.sign({ name: "Ed25519" }, kp.privateKey, bytes) };
  } catch { return null; }
}

async function mintToken(att, iss, jti) {
  const now = Math.floor(Date.now() / 1000);
  const payload = enc.encode(JSON.stringify({ v: 1, iss, sub: "agent-7", scopes: ["payments:send"], destinations: [], iat: now, exp: now + 600, jti }));
  const domain = enc.encode("quesen-attestation-v1\n");
  const msg = new Uint8Array(domain.length + payload.length);
  msg.set(domain); msg.set(payload, domain.length);
  return `${b64url(payload)}.${b64url(await att.sign(msg))}`;
}

const payCtx = (token) => ({
  tsc_version: "2.0", subject: { kind: "agent", id: "agent-7" },
  action: { kind: "payment", operation: "transfer.create" },
  target: { kind: "endpoint", identifier: TARGET },
  permissions: { granted: ["payments:send"], policy_required: ["payments:send"] },
  provenance: { source: "adapter_derived", ...(token ? { attestation: { method: "signed", token } } : {}) },
});
const readCtx = {
  tsc_version: "2.0", subject: { kind: "agent", id: "agent-7" },
  action: { kind: "http_request", operation: "catalog.read" },
  target: { kind: "endpoint", identifier: READ_TARGET }, provenance: { source: "adapter_derived" },
};
const PAY_ACTION = { subject: "agent-7", action: "transfer.create", target: TARGET, parameters: { amount: "5.00" } };
const READ_ACTION = { subject: "agent-7", action: "catalog.read", target: READ_TARGET, parameters: { page: 1 } };

const errCode = (j) => (j && j.error && j.error.code) || "";
const reasons = (d) => ((d && d.reasons) || []).map((r) => r.code).join(", ");

export default function TryQuesenPage() {
  useSEO();
  const [steps, setSteps] = useState([]);
  const [state, setState] = useState("idle"); // idle | running | done | error
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const run = async () => {
    setState("running"); setError(""); setSteps([]); setNote("");
    const out = [];
    const push = (title, expect, res, ok, detail) => { out.push({ title, expect, status: res.status, ok, detail }); setSteps([...out]); };
    try {
      const agent = await sandboxKey("agent");
      const executor = await sandboxKey("executor");
      const audience = hex(await crypto.subtle.digest("SHA-256", enc.encode(executor)));
      const pace = () => sleep(350);

      let r = await call("/tsc/validate", agent, payCtx());
      push("Decision: an agent asks to send a payment, with nobody vouching for its authority", "REVIEW or BLOCK", r,
        r.status === 200 && ["REVIEW", "BLOCK"].includes(r.j.decision),
        `decision ${r.j.decision} · ${reasons(r.j)} · receipt signed with ${r.j.envelope ? r.j.envelope.key_id : "n/a"}`);
      await pace();
      r = await call("/tsc/grants", agent, { context: payCtx(), action: PAY_ACTION, audience });
      push("Grant request for that payment", "403, no grant", r, r.status === 403 && r.j.granted === false, `${errCode(r.j)} · granted: ${String(r.j.granted)}`);
      await pace();
      r = await call("/tsc/grants", agent, { context: payCtx(), action: PAY_ACTION, audience, decision: "PASS" });
      push("Same request, but the caller supplies its own decision: PASS", "422, rejected", r, r.status === 422, errCode(r.j));
      await pace();

      const att = await makeAttester();
      let ctxFor, action, wrong;
      if (att) {
        r = await call("/sandbox/attesters", agent, { public_key_hex: att.pub, scopes: ["payments:send"] });
        const iss = r.j.attester_id;
        push("Sandbox onboarding: this key registers its own attester for payments:send", "200", r, r.status === 200 && !!iss, `${iss || errCode(r.j)} · ${r.j.assurance || ""}`);
        if (!iss) throw new Error("Sandbox self-attestation is not available on the engine right now.");
        await pace();
        r = await call("/tsc/validate", agent, payCtx(await mintToken(att, iss, `try-${Date.now()}-a`)));
        const lab = r.j.trust_assessment && r.j.trust_assessment.attestation ? r.j.trust_assessment.attestation.assurance : "";
        push("Decision again, now with a token signed by that attester", "PASS, labelled", r, r.status === 200 && r.j.decision === "PASS" && lab === "sandbox_self_attested",
          `decision ${r.j.decision} · attestation ${r.j.trust_assessment ? r.j.trust_assessment.attestation.status : ""} · assurance ${lab}`);
        await pace();
        ctxFor = async () => payCtx(await mintToken(att, iss, `try-${Date.now()}-g`));
        action = PAY_ACTION; wrong = { ...PAY_ACTION, parameters: { amount: "5000.00" } };
      } else {
        setNote("This browser cannot create Ed25519 keys, so the sandbox onboarding step is skipped and the grant cases below run on a read-only request instead of the payment.");
        ctxFor = async () => readCtx;
        action = READ_ACTION; wrong = { ...READ_ACTION, parameters: { page: 2 } };
      }

      r = await call("/tsc/grants", agent, { context: await ctxFor(), action, audience });
      const grant = r.j.grant;
      push("Grant request for the approved action", "200, signed single-use grant", r, r.status === 200 && r.j.granted === true, `${r.j.grant_id || errCode(r.j)} · expires in 60 s`);
      if (!grant) throw new Error("No grant was issued, so the consume cases cannot run.");
      await pace();
      r = await call("/tsc/grants/consume", executor, { grant, action: wrong });
      push("Executor tries to consume the grant for a different action (amount changed)", "403, grant not burned", r, r.status === 403 && errCode(r.j) === "action_mismatch", errCode(r.j));
      await pace();
      r = await call("/tsc/grants/consume", executor, { grant, action });
      push("Executor consumes it for the exact action", "200, signed consumption receipt", r, r.status === 200 && r.j.consumed === true, `consumed: ${String(r.j.consumed)}`);
      await pace();
      r = await call("/tsc/grants/consume", executor, { grant, action });
      push("Executor tries the same grant a second time", "409, already consumed", r, r.status === 409, errCode(r.j));
      setState("done");
    } catch (e) {
      setError(String(e.message || e)); setState("error");
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0E17] pt-28 pb-24">
      <div className="max-w-3xl mx-auto px-6 md:px-12">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-[0.12em] uppercase text-[#22D3EE] bg-[#22D3EE]/10 border border-[#22D3EE]/25">
          Live engine · no signup
        </span>
        <h1 className="mt-6 text-4xl md:text-5xl font-bold text-[#E8EDF2] tracking-tight">Watch Quesen refuse, then allow, one agent action</h1>
        <p className="mt-5 text-base md:text-lg text-[#94A3B8] leading-relaxed">
          One button runs the real sequence against the hosted engine from your browser: a typed security decision
          for an agent payment, a refused grant, a rejected caller-supplied PASS, sandbox onboarding, then a
          single-use execution grant that survives a wrong action and dies on its second use. Every line shows the
          HTTP status the engine returned.
        </p>

        <div className="mt-8 rounded-2xl border border-[#1A2332] bg-[#0B1220]/50 p-6">
          <button onClick={run} disabled={state === "running"} data-testid="try-run-sequence"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-[#0A0E17] bg-[#34D399] hover:bg-[#22D3EE] transition-colors disabled:opacity-60">
            {state === "running" ? <><Loader2 size={16} className="animate-spin" /> Running against the live engine</> : <><Play size={15} /> {steps.length ? "Run it again" : "Run the sequence"}</>}
          </button>
          <p className="mt-3 text-[13px] text-[#8A98AD]">
            Issues two free sandbox keys (an agent and an executor) and keeps them for this tab. Nothing is paid or
            sent anywhere: the payment target is a placeholder that nothing executes.
          </p>
          {note && <p className="mt-3 text-sm text-[#FBBF24]" data-testid="try-note">{note}</p>}
          {error && <p className="mt-3 text-sm text-[#F87171]" data-testid="try-run-error">{error}</p>}

          {steps.length > 0 && (
            <ol className="mt-6 space-y-3" data-testid="try-steps">
              {steps.map((s, i) => (
                <li key={i} className="rounded-xl border border-[#1E2A3D] bg-[#0A0E17] p-4" data-testid={`try-step-${i + 1}`}>
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm text-[#E8EDF2] leading-relaxed"><span className="text-[#8A98AD]">{i + 1}. </span>{s.title}</p>
                    <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                      data-testid={`try-step-${i + 1}-status`}
                      style={{ color: s.ok ? "#34D399" : "#F87171", background: s.ok ? "rgba(52,211,153,0.10)" : "rgba(248,113,113,0.10)" }}>
                      {s.ok ? <Check size={12} /> : <XIcon size={12} />} HTTP {s.status}
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] text-[#94A3B8] break-words"><span className="text-[#8A98AD]">Expected {s.expect}. Engine said: </span><code className="text-[#CBD5E1]">{s.detail}</code></p>
                </li>
              ))}
            </ol>
          )}
          {state === "done" && (
            <p className="mt-5 text-sm text-[#94A3B8] leading-relaxed" data-testid="try-done">
              <ShieldCheck size={15} className="inline text-[#34D399] mr-1.5 -mt-0.5" />
              {steps.every((s) => s.ok) ? "Every step matched what the engine is documented to do." : "At least one step did not match the documented behaviour. Please tell us."}{" "}
              The PASS in the sandbox came from an attester this key registered for itself, and the signed receipt
              says so (<code className="text-[#CBD5E1]">sandbox_self_attested</code>). In a pilot the attester is yours and we register it.
            </p>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-[#1A2332] bg-[#0B1220]/50 p-6" data-testid="try-what-this-shows">
          <h2 className="text-base md:text-lg font-bold text-[#E8EDF2]">What this shows, and what it does not</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#94A3B8] leading-relaxed">
            <li>The decision is computed by the engine from the typed context. A decision sent by the caller is rejected.</li>
            <li>A grant exists only after PASS, for one exact action and one executor, once.</li>
            <li>Enforcement happens where your executor refuses to act without a successful consume. An executor that never asks is not protected.</li>
            <li>The older counterparty risk score (<code className="text-[#CBD5E1]">POST /validate</code>) is still available; it is a score, not this authorization path.</li>
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/quesen#attesters" data-testid="try-attesters-link"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-[#0A0E17] bg-[#22D3EE] hover:bg-[#34D399] transition-colors">
            Onboard your own attester <ArrowRight size={15} />
          </Link>
          <a href="https://github.com/Shxnque/quesen/blob/main/docs/execution-grants.md" target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-[#E8EDF2] border border-[#1E2A3D] hover:border-[#334155] transition-colors">
            <BookOpen size={15} /> Grant specification
          </a>
          <a href={`${API}/docs`} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-[#E8EDF2] border border-[#1E2A3D] hover:border-[#334155] transition-colors">
            OpenAPI
          </a>
          <Link to="/evidence" data-testid="try-evidence-link"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-[#E8EDF2] border border-[#1E2A3D] hover:border-[#334155] transition-colors">
            Evidence
          </Link>
        </div>
      </div>
    </div>
  );
}
