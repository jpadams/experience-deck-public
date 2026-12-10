import type { SlideDef } from "./deck";
import { Frag, useStep } from "./deck";
import { Slide } from "./ui";
import { Logo } from "./brand/Blobs";
import "./mcpcon.css";
import "./fhe.css";

// ═══════════════════════════════════════════════════════════════════
// Private Group Exposure Check — Encrypted Compute Hackathon (Niobium),
// Seattle, 10 Dec 2026. 3-minute demo + explanation.
//
// Every number here comes from the app repo
// (~/src/fhe-hack/niobium-hackathon-app-jeremy: docs/RESULTS.md, DESIGN.md §11)
// — re-check them if the data or parameters change.
// Judging: (1) runs on the Fog and matches the plaintext twin, (2) total wall
// time, (3) real business value, (4) a clear privacy model.
// ═══════════════════════════════════════════════════════════════════

const FOOT = "Private Group Exposure Check · Neo4j + Niobium Fog";
const S = (p: Parameters<typeof Slide>[0]) => <Slide footerText={FOOT} {...p} />;

// ── 1 · Title ───────────────────────────────────────────────────────
const TitleSlide = () => (
  <Slide tone="navy">
    <Logo height={44} />
    <h1>“Exposure” is not a field.</h1>
    <p className="lead" style={{ maxWidth: 1300, fontSize: 44 }}>
      The graph decides what counts. The Fog does the math blind.
    </p>
    <p className="small byline" style={{ marginTop: 8, fontSize: 30 }}>
      Jeremy Adams · Neo4j · Encrypted Compute Hackathon, Seattle
    </p>
  </Slide>
);

// ── 2 · The question and why it's hard ───────────────────────────────
const QuestionSlide = () => (
  <S kicker="THE BUSINESS QUESTION">
    <h2>“How close are we to our exposure limit on the Acme group?”</h2>
    <p className="lead" style={{ fontSize: 30 }}>
      <b>Exposure</b>: what the bank could lose if a borrower and everyone tied
      to it failed. Regulators cap it for each connected group.
    </p>
    <div className="grow fhe-two">
      <div className="card">
        <span className="tag teal">THE GRAPH PART</span>
        <h3>Who is “Acme”?</h3>
        <p>
          Subsidiaries more than 50% owned, chains of control, guarantees given
          to outsiders — and minority stakes that <em>don’t</em> count.
          Regulators treat the connected group as one borrower.
        </p>
      </div>
      <div className="card">
        <span className="tag bad">THE SENSITIVE PART</span>
        <h3>How much do they owe us?</h3>
        <p>
          Loan balances and credit lines, to the cent. The graph team, the
          cloud, and the analyst’s AI agent should never hold them.
        </p>
      </div>
    </div>
    <Frag at={1}>
      <p className="claim" style={{ fontSize: 40 }}>
        Graph traversal in Neo4j. <em>The arithmetic, encrypted, on the Fog.</em>
      </p>
    </Frag>
  </S>
);

// ── 3 · Exposure is not a field (bank slice lit) ─────────────────────
const EVIDENCE = [
  { k: "Loans drawn", sys: "Core banking", v: "× 1.0", slice: "bank" },
  { k: "Guarantees given", sys: "Loan servicing", v: "× guaranteed share", slice: "bank" },
  { k: "Undrawn credit lines", sys: "Core banking", v: "× 0.5 conversion factor", slice: "add" },
  { k: "Contracts", sys: "Salesforce", v: "", slice: "other" },
  { k: "Invoices", sys: "SAP", v: "", slice: "other" },
  { k: "Incidents vs SLA", sys: "PagerDuty", v: "", slice: "other" },
];
const NotAFieldSlide = () => {
  const step = useStep();
  return (
    <S kicker="EXPOSURE IS A CONCEPT">
      <h2>What counts is <em>graph data</em>.</h2>
      <div className="fhe-onto">
        <div className="fhe-onto-root">
          <span className="tag teal">CONCEPT</span>
          <b>Exposure</b>
          <span className="comprises">COMPRISES →</span>
        </div>
        <div className="fhe-onto-grid">
          {EVIDENCE.map((e) => {
            const on = e.slice === "bank" || (e.slice === "add" && step >= 1);
            return (
              <div key={e.k} className={`fhe-ev ${e.slice} ${on ? "on" : "off"}`}>
                <b>{e.k}</b>
                <span className="sys">{e.sys}</span>
                {e.v ? <span className="v">{e.v}</span> : <span className="v muted">other slice</span>}
              </div>
            );
          })}
        </div>
      </div>
      <div className="grow vcenter">
        <Frag at={1}>
          <p className="claim" style={{ fontSize: 44 }}>
            Adding a kind of evidence is a <em>graph edit</em> —
            <br />
            not a cryptography change.
          </p>
        </Frag>
      </div>
    </S>
  );
};

// ── 4 · Privacy model: who sees what ────────────────────────────────
const PARTIES = [
  { who: "Neo4j Aura", sees: "Who owns whom, which loans belong to whom", never: "Any amount" },
  { who: "Core banking", sees: "Balances — encrypts them at the source", never: "The selection" },
  { who: "Niobium Fog", sees: "Ciphertext + a program identical for every query", never: "Balances, selection, result" },
  { who: "Key service", sees: "One encrypted number → releases a band", never: "Line items" },
  { who: "Analyst / agent", sees: "Moderate · Elevated · Critical · Breached", never: "Balances, totals, keys" },
  { who: "Auditor", sees: "Itemized report under their own key", never: "Anything not audited" },
];
const PrivacySlide = () => (
  <S kicker="PRIVACY MODEL">
    <h2>Nobody holds the money <em>and</em> the selection.</h2>
    <div className="fhe-parties">
      {PARTIES.map((p, i) => (
        <Frag key={p.who} at={i < 3 ? 0 : 1} className="fhe-party">
          <b>{p.who}</b>
          <span className="sees">{p.sees}</span>
          <span className="never">never: {p.never}</span>
        </Frag>
      ))}
    </div>
    <Frag at={2}>
      <p className="lead" style={{ fontSize: 26 }}>
        The server refuses to start if a secret key is in its folder, and rejects one over
        the wire (HTTP 403). The key service refuses two questions that differ by a single
        loan — the subtraction attack.
      </p>
    </Frag>
  </S>
);

// ── 5 · How it works ────────────────────────────────────────────────
const STEPS = [
  { t: "Cypher template", s: "Neo4j Aura", d: "Reviewed rules + ontology → (slot, weight). What-ifs run in a rolled-back transaction." },
  { t: "Encrypt", s: "Public keys only", d: "Weights by the graph adapter, balances ÷ limit by core banking. CKKS, N = 2¹⁶." },
  { t: "Σ balance × weight", s: "Niobium Fog", d: "1 multiply + 15 rotate-and-adds over 32,768 slots. 6,170 FHE instructions." },
  { t: "Decrypt", s: "Key service · Auditor", d: "Band for the analyst. Line items, rounded to cents, for the auditor." },
];
const HowSlide = () => (
  <S kicker="HOW IT WORKS">
    <h2>One small encrypted program, reused for every question.</h2>
    <div className="grow vcenter">
      <div className="fhe-pipe">
        {STEPS.map((x, i) => (
          <Frag key={x.t} at={0} className={`fhe-step ${i === 2 ? "fog" : ""}`}>
            <span className="tag teal">{x.s}</span>
            <b>{x.t}</b>
            <span>{x.d}</span>
          </Frag>
        ))}
      </div>
    </div>
    <p className="small" style={{ fontSize: 22 }}>
      Front door: an MCP agent with four tools. It picks the company and the
      what-if — never the Cypher, never an amount.
    </p>
  </S>
);

// ── 6 · Live demo ───────────────────────────────────────────────────
const DemoSlide = () => (
  <S kicker="LIVE · ON THE FOG">
    <h2>Ask, change the definition, ask again.</h2>
    <div className="fhe-demo">
      <div className="fhe-beat">
        <span className="q">“What’s our exposure to the Acme group?”</span>
        <span className="band moderate">MODERATE</span>
        <span className="why">45 loans + 1 guarantee</span>
      </div>
      <Frag at={1} className="fhe-beat edit">
        <span className="q">Risk officer adds to the graph:</span>
        <code>(exposure)-[:COMPRISES]-&gt;(undrawn credit lines × 0.5)</code>
      </Frag>
      <Frag at={1} className="fhe-beat">
        <span className="q">Same question, same encrypted program</span>
        <span className="band elevated">ELEVATED</span>
        <span className="why">+ 3 undrawn lines</span>
      </Frag>
      <Frag at={2} className="fhe-beat">
        <span className="q">“What if Acme buys 60% of Delta?” — do(X) on the graph</span>
        <span className="band breached">BREACHED</span>
        <span className="why">13 entities, 58 items · 1.13× limit</span>
      </Frag>
    </div>
  </S>
);

// ── 7 · Results against the judging criteria ───────────────────────
const ResultsSlide = () => (
  <S kicker="RESULTS">
    <h2>Runs on the Fog. Matches the twin. To the cent.</h2>
    <div className="fhe-results">
      <div className="card good">
        <h3>Correct</h3>
        <p>9/9 queries pass on CPU and the simulator (bit-identical replay); Fog runs match.</p>
        <p>Encryption error ≤ 1×10⁻¹¹ of the limit — about a cent on $1B.</p>
        <p>Every auditor line item rounds back to the exact ledger cents.</p>
      </div>
      <div className="card accent">
        <h3>Fast</h3>
        <p className="fhe-big">~16&nbsp;s</p>
        <p>per question on the Fog, bank + auditor jobs.</p>
        <p>3 MB up and 2 MB down per question. Keys (168 MB) once per session.</p>
      </div>
      <div className="card">
        <h3>Useful</h3>
        <p>
          Large-exposure limits on connected groups are a regulatory duty.
          What-ifs (acquisitions, sales, guarantees) and new evidence types
          change the graph, not the cryptography.
        </p>
      </div>
    </div>
  </S>
);

// ── 8 · Caveats and next steps ───────────────────────────────────────
const CaveatsSlide = () => (
  <S kicker="HONEST LIMITS">
    <h2>Caveats and next steps</h2>
    <div className="fhe-two" style={{ alignItems: "start", marginTop: 10 }}>
      <div className="card">
        <span className="tag bad">CAVEATS</span>
        <ul className="fhe-list">
          <li>Synthetic book: 315 companies, 1,461 loans, 79 credit lines.</li>
          <li>The key service sees one exact number per question and assigns the band. Encrypted banding (≈17–23 levels) isn’t built.</li>
          <li>Auditor copy = a second encryption under the auditor’s key. Keeping that copy away from the auditor is operational, not cryptographic.</li>
          <li>Honest-but-curious graph: a wrong selection is caught by audit, not prevented.</li>
          <li>Query policy slows band-edge probing; it doesn’t stop it.</li>
        </ul>
      </div>
      <div className="card accent">
        <span className="tag teal">NEXT</span>
        <ul className="fhe-list">
          <li><b>Threshold decryption</b> for the auditor: a key split between bank + auditor (+ regulator). Every report needs both to agree. No proxy, and nobody can open the whole book alone. One Fog job instead of two.</li>
          <li>Proxy re-encryption considered and rejected: the proxy’s key converts <em>anything</em>, including the whole book.</li>
          <li>Keys sent once per session everywhere; more evidence slices (SAP, PagerDuty); real data.</li>
        </ul>
      </div>
    </div>
  </S>
);

// ── 9 · Close ───────────────────────────────────────────────────────
const CloseSlide = () => (
  <Slide tone="teal" blobs={false} kicker="THE TAKEAWAY" footerText={FOOT}>
    <div className="grow" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
      <p className="claim" style={{ fontSize: 72 }}>
        The graph decides <em>what</em> counts.
        <br />
        The Fog computes it <em>blind</em>.
      </p>
      <p className="lead" style={{ fontSize: 30 }}>
        Who sees what is enforced by keys, not by trust: the analyst sees a band,
        the auditor sees the books, nobody else sees money.
      </p>
      <p className="lead" style={{ fontSize: 26, opacity: 0.9 }}>
        Next: threshold decryption, so no single party can open the books alone.
      </p>
    </div>
  </Slide>
);

// ── Backup ──────────────────────────────────────────────────────────
const NumbersSlide = () => (
  <S kicker="BACKUP · THE NUMBERS">
    <h2>Error ledger and parameters</h2>
    <table className="fhe-table">
      <thead><tr><th>Layer</th><th>Share of limit</th><th>Auditor item</th><th>Source</th></tr></thead>
      <tbody>
        <tr><td>Twin → exact ledger</td><td>0</td><td>≤ 1.3×10⁻⁷ ¢</td><td>encoding at 2⁻⁵⁹</td></tr>
        <tr><td>CPU → twin (9 queries)</td><td>≤ 7.5×10⁻¹²</td><td>≤ 0.11 ¢</td><td>encryption noise</td></tr>
        <tr><td>Fog → twin</td><td>1×10⁻¹²</td><td>≤ 0.095 ¢</td><td>encryption noise</td></tr>
        <tr><td>Tolerance</td><td>10⁻⁶</td><td>0.5 ¢</td><td></td></tr>
      </tbody>
    </table>
    <p className="small" style={{ fontSize: 22 }}>
      CKKS, ring 2¹⁶, depth 2 (1 used), scale 2⁵⁹, 128-bit security. Worst-case total
      11.05× the limit, inside the decode-safe bound of 16×. Bands assigned by the key
      service; encrypted banding (≈17–23 levels) is future work.
    </p>
  </S>
);

const CausalSlide = () => (
  <S kicker="BACKUP · WHAT-IFS">
    <h2>Pearl’s do(X), as graph surgery</h2>
    <div className="fhe-two">
      <div className="card">
        <h3>Intervene</h3>
        <p>do(Acme buys 60% of Delta) · do(sell a subsidiary) · do(guarantee a loan)</p>
        <p>Applied in a transaction that is always rolled back — the stored graph never changes.</p>
      </div>
      <div className="card">
        <h3>Same encrypted program</h3>
        <p>A scenario is just a different encrypted weights list. The Fog can’t tell a what-if from a real query.</p>
      </div>
    </div>
  </S>
);

export const slides: SlideDef[] = [
  { render: () => <TitleSlide /> },            // 0:00
  { steps: 1, render: () => <QuestionSlide /> }, // 0:10
  { steps: 1, render: () => <NotAFieldSlide /> },// 0:35
  { steps: 2, render: () => <PrivacySlide /> },  // 1:00
  { render: () => <HowSlide /> },                // 1:30
  { steps: 2, render: () => <DemoSlide /> },     // 1:50 live
  { render: () => <ResultsSlide /> },            // 2:25
  { render: () => <CaveatsSlide /> },            // 2:40
  { render: () => <CloseSlide /> },              // 2:52
  // Backup
  { render: () => <NumbersSlide /> },
  { render: () => <CausalSlide /> },
];
