import { Fragment, useLayoutEffect, useRef } from "react";
import type { SlideDef } from "./deck";
import { Frag, useStep } from "./deck";
import { Slide, tokenize } from "./ui";
import { Logo } from "./brand/Blobs";
import { TraceStream } from "./diagrams/TraceStream";
import { GraphPipeline } from "./diagrams/GraphPipeline";
import { RetrievalCrowding } from "./diagrams/RetrievalCrowding";
import { PRIMITIVE_ART } from "./diagrams/PrimitiveArt";
import { ContextGraph } from "./diagrams/ContextGraph";
import { ForkTree, Landscape } from "./diagrams/ForkTree";
import { LoopVsPlan } from "./diagrams/LoopVsPlan";
import { ThreeWays } from "./diagrams/ThreeWays";
import desirePath from "./assets/desire-path.jpg";

const centered: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

// ═══════════════════════════════════════════════════════════════════
// ACT 1 — THE FLOOD
// ═══════════════════════════════════════════════════════════════════

// ── 1. Title ─────────────────────────────────────────────────────────
const TitleSlide = () => (
  <Slide tone="navy">
    <Logo height={44} />
    <h1 style={{ maxWidth: 1350, fontSize: 76, lineHeight: 1.08 }}>
      Context Graphs and Jev
    </h1>
    <p className="small byline" style={{ marginTop: 8, fontSize: 42 }}>
      Jeremy Adams · Neo4j
    </p>
    <p className="small byline" style={{ marginTop: 0, fontSize: 32, opacity: 0.8 }}>
      Nov 19, 2026
    </p>
  </Slide>
);

// ── 3. GenAI vs agentic AI ──────────────────────────────────────────
export const ShiftSlide = () => (
  <Slide kicker="THE SHIFT" blobs>
    <div className="grow" style={centered}>
      <div style={{ maxWidth: 1100, marginLeft: 300, paddingBottom: 60 }}>
        <h2 style={{ marginBottom: 24 }}>
          Generative AI gave us an abundance of content.
        </h2>
        <p className="lead">
          Agentic AI is giving us something potentially more valuable —
          and much more overwhelming: <em>experience.</em>
        </p>
      </div>
    </div>
  </Slide>
);

// ── 4. Abundance / trace stream ──────────────────────────────────────
const TraceSlide = () => (
  <Slide kicker="THE FLOOD" className="wide">
    <h2>Every tool call, conversation, transaction, decsision.</h2>
    <div className="grow" style={centered}>
      <TraceStream />
    </div>
    <p className="small muted">
      Each one a trace of what happened, what worked, and what didn't — and
      almost none of it is ever read again.
    </p>
  </Slide>
);

// ── Overview / recap: three ways to decide a credit-limit request ────
const ThreeWaysSlide = ({ kicker, crossChoice = false }: { kicker: string; crossChoice?: boolean }) => {
  const step = useStep();
  return (
    <Slide kicker={kicker} className="wide">
      <h2>Three ways to decide a credit-limit request</h2>
      <div className="grow" style={{ ...centered, minHeight: 0 }}>
        <ThreeWays crossed={crossChoice && step >= 1 ? ["choice"] : []} />
      </div>
    </Slide>
  );
};

// ── 6. "Just store everything" ───────────────────────────────────────
const StoreItAllSlide = () => {
  const step = useStep();
  return (
  <Slide kicker="THE OBVIOUS FIX" className="wide">
    <h2>"Fine — just store everything."</h2>
    <div className="grow" style={centered}>
      <RetrievalCrowding part={step} />
    </div>
    <Frag at={2}>
      <p className="claim" style={{ fontSize: 50, margin: "0 0 6px" }}>
        More memory can make your agent <em>worse.</em>
      </p>
    </Frag>
    <p className="tiny muted">
      Negative transfer — the wrong memory surfacing at the wrong time — hits
      the hard cases hardest; external memory relocates the continual-learning
      bottleneck to retrieval (arXiv:2604.27003). Two memory-augmented
      baselines finish behind memoryless agents on OSWorld and SpreadsheetBench
      (BREW, arXiv:2511.20297). Diagram illustrative.
    </p>
  </Slide>
  );
};

// ═══════════════════════════════════════════════════════════════════
// ACT 2 — THE TURN
// ═══════════════════════════════════════════════════════════════════

// ── 7. Trace vs trajectory ───────────────────────────────────────────
export const TerminologySlide = () => (
  <Slide kicker="A WORD ON VOCABULARY">
    <h2>A trajectory is not a log</h2>
    <div className="row">
      <div className="col">
        <p className="lead">
          A <strong>trace</strong> is a record of what happened.
        </p>
        <p className="lead">
          A <strong>trajectory</strong> is the path taken while pursuing a
          goal — observations, decisions, actions, corrections, outcome.
        </p>
      </div>
      <div className="col">
        <p className="small muted">
          Standard vocabulary in RL and robotics for decades. ReAct (2022)
          gave LLM agents trajectory-shaped traces; by 2026 it's a term of
          art — trajectory distillation, trajectory-level reward modeling,
          a proposed Agent Trajectory Interchange Format.
        </p>
        <p className="small muted">
          A Claude Code session, a browser agent, and a robot arm are the
          same shape of evidence. That's what makes the next idea general.
        </p>
      </div>
    </div>
  </Slide>
);

// ── 8b. Fork tree: many sessions, one well-worn path ────────────────
const ForkTreeSlide = () => (
    <Slide kicker="THE SAME TASK, MANY SESSIONS" className="wide">
      <h2>Overlay the sessions and a path wears in.</h2>
      <div className="grow" style={centered}>
        <ForkTree />
      </div>
      <div className="ft-foot">
        <p className="small muted">
          Many sessions on the same kind of task are a tree: every fork
          somebody tried, piled up. Well-walked segments thicken; dead ends
          are pruned by outcome. The dominant route becomes the skill, the
          runners-up its fallbacks. NAMS's consolidate stage does this with
          frequency-weighted pattern clusters, split by tool outcome.
        </p>
        <Frag at={1}>
          <div className="inset">
            <Landscape />
            <p className="inset-cap">
              <strong>The runners-up are local maxima.</strong> No single
              session can tell which peak is global. Only the aggregate can.
            </p>
          </div>
        </Frag>
      </div>
    </Slide>
);

// ── 8c. Desire paths ────────────────────────────────────────────────
export const DesirePathSlide = () => (
  <Slide kicker="AN OLD IDEA" className="wide">
    <div className="photo-row">
      <img src={desirePath} alt="A dirt desire path worn diagonally across a lawn beside the paved sidewalks" />
      <div className="photo-text">
        <p className="claim">Desire paths.</p>
        <p className="lead">
          Nobody designed them. Enough people walked the same way that the
          grass gave up, and the route became the path.
        </p>
        <p className="small muted">
          A skill is a desire path through the tool space: the route enough
          sessions took that we paved it, and the trampled dead ends we let
          grow back.
        </p>
        <p className="photo-credit">Photo: dankeck, Ohio State University · CC0</p>
      </div>
    </div>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// ACT 3 — THE DANGER
// ═══════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════
// ACT 4 — THE SHAPE OF KNOWLEDGE
// ═══════════════════════════════════════════════════════════════════

// ── 16. What should knowledge look like? ─────────────────────────────
const SPECTRUM = [
  { tag: "TEXT", tone: "teal", title: "Markdown & hypertext", body: "Human-readable, portable, cheap to write — hard to query at scale." },
  { tag: "DENSE", tone: "blue", title: "Vector embeddings", body: "Great similarity search, weak on identity, relationships, or “why.”" },
  { tag: "COMPILED", tone: "bad", title: "Model weights", body: "Fully absorbed, fast to run, opaque and expensive to audit or revert." },
  { tag: "STRUCTURED", tone: "good", title: "Knowledge graphs", body: "Explicit entities and relationships, inspectable, provenance-preserving." },
];
const SpectrumSlide = () => {
  const step = useStep();
  const emphasized = step >= 1;
  return (
    <Slide kicker="WHAT SHOULD KNOWLEDGE LOOK LIKE?">
      <h2>Several primitives are competing for this layer</h2>
      <div className="grow" style={{ ...centered, alignItems: "stretch" }}>
        <div className="spectrum">
          {SPECTRUM.map((s, i) => (
            <div
              key={s.title}
              className="spectrum-item"
              data-emph={emphasized && i === 3 ? "true" : "false"}
              data-dim={emphasized && i !== 3 ? "true" : "false"}
            >
              <div className="spectrum-art">{PRIMITIVE_ART[s.tag as keyof typeof PRIMITIVE_ART]}</div>
              <span className={`tag ${s.tone}`}>{s.tag}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </div>
      {/* Always laid out so revealing it never shifts the tiles. */}
      <p className="small muted" style={{ visibility: emphasized ? "visible" : "hidden" }}>
        Graphs keep popping up — a candidate for this layer, not a crowned
        winner. Here's the honest case.
      </p>
    </Slide>
  );
};

// ── 17. Why graphs keep appearing ────────────────────────────────────
const GraphSlide = () => (
  <Slide kicker="BACKUP · WHY GRAPHS KEEP APPEARING" className="wide">
    <h2>The graph holds memory and is the workbench.</h2>
    <div className="grow" style={centered}>
      <GraphPipeline />
    </div>
    <p className="small muted">
      A single trajectory is episodic. Patterns <em>across</em> trajectories
      are candidates for knowledge, and finding them needs shared entities,
      relationships and provenance made explicit. A-MEM and Zep/Graphiti
      both land here — a strong intermediate representation, not
      necessarily the final one.
    </p>
  </Slide>
);

// ── 18. Neo4j's own framing ──────────────────────────────────────────
const ContextGraphSlide = () => (
  <Slide kicker="NEO4J'S TAKE" className="wide">
    <h2>A context graph is three memories in one graph</h2>
    <div className="grow" style={centered}>
      <ContextGraph />
    </div>
    <div className="row tight">
      <div className="card compact st">
        <h3>Short-term</h3>
        <p className="small">Conversation history for the session in front of you.</p>
      </div>
      <div className="card compact lt">
        <h3>Long-term</h3>
        <p className="small">
          Enterprise knowledge — the ontology and the data it's grounded in.
        </p>
      </div>
      <div className="card compact rs">
        <h3>Reasoning</h3>
        <p className="small">
          Decision traces — the steps, tool calls, and outcomes that got you
          here.
        </p>
      </div>
    </div>
  </Slide>
);

// ── 18a. Demo cue: tools in a loop vs code plus a classifier ────────
const LoopVsPlanSlide = () => (
  <Slide kicker="DEMO · VERSION 1 → VERSION 2" className="wide">
    <h2>Watch the agent, then pave the path it wore in.</h2>
    <div className="grow" style={{ ...centered, alignItems: "flex-start" }}>
      <LoopVsPlan />
    </div>
  </Slide>
);

// ── 18b. Steps, not prose: deterministic context lookups ────────────
const SKILL_STEPS = [
  { kind: "script step", cls: "script", what: <>Resolve the customer. <code>MATCH (p:Person {"{"}name: $name{"}"})</code></> },
  { kind: "script step", cls: "script", what: <>Run the evidence plan: 10 named, parameterized Cypher retrievals. Accounts and co-owners with sanctions status, counterparties, transactions, tickets, alerts, decision history, precedents, base rates, policies.</> },
  { kind: "script step", cls: "script", what: <>Derive the policy arithmetic in code: proposed total, share of income, increase vs current limit. Known calculations never go to a model.</> },
  { kind: "judgment step", cls: "judge", what: <>Ask typed questions of the evidence: one Choice for the verdict, one Noul per precedent and per policy. Jev answers with calibrated probabilities.</> },
  { kind: "routing step", cls: "route", what: <>Route on confidence: act above the floor, escalate to a reasoning model below it, a human above that.</> },
];

// The opening build: the same five steps as code, simplified for size and
// scope. Each box morphs into its row of SKILL_STEPS on the first click.
const SKILL_CODE: { title: string; code: string }[] = [
  {
    title: "Resolve the customer",
    code: `MATCH (p:Person)
  WHERE p.normalized_name IN $names
RETURN p.id, p.name, p.risk_score`,
  },
  {
    title: "Run the evidence plan · 1 of 10 retrievals",
    code: `MATCH (p:Person {id: $customer_id})-[:OWNS]->(a:Account)
MATCH (a)<-[:FROM_ACCOUNT | TO_ACCOUNT]-(t:Transaction)
  WHERE t.status IN ['flagged'] OR t.risk_score >= $threshold
RETURN t.id, a.account_number, t.risk_score, t.timestamp
  ORDER BY t.timestamp DESC
// + co-owners, counterparties, tickets, alerts, history, precedents, base rates, policies`,
  },
  {
    title: "Derive the policy arithmetic",
    code: `proposed_total  = current_limit + requested
share_of_income = proposed_total / annual_income     // policy: at most 35%
increase        = requested / current_limit          // policy: at most 100%`,
  },
  {
    title: "Ask typed questions",
    code: `verdict = jev.choice(evidence, options = [yes, no, needs_llm_decision])
signals = jev.noul(each precedent, each policy)      // "does precedents[2] support approving?"`,
  },
  {
    title: "Route on confidence",
    code: `if verdict != needs_llm_decision and verdict.confidence >= 0.6: act(verdict)
else: escalate(claude, same_evidence)                // a human tier sits above`,
  },
];

const DeterministicSlide = () => {
  const step = useStep();
  const code = step === 0;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const codeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const shellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const placedRef = useRef(false);

  // The five box outlines are shared shells, placed over either the code boxes
  // or the list rows (both are always laid out). A step change moves them with
  // a CSS transition; the first placement and resizes snap.
  useLayoutEffect(() => {
    const place = (animate: boolean) => {
      const st = stageRef.current;
      if (!st) return;
      const sr = st.getBoundingClientRect();
      const k = sr.width / st.offsetWidth || 1;
      const targets = code ? codeRefs.current : rowRefs.current;
      shellRefs.current.forEach((sh, i) => {
        const t = targets[i];
        if (!sh || !t) return;
        const r = t.getBoundingClientRect();
        sh.classList.toggle("snap", !animate);
        sh.style.left = `${(r.left - sr.left) / k}px`;
        sh.style.top = `${(r.top - sr.top) / k}px`;
        sh.style.width = `${r.width / k}px`;
        sh.style.height = `${r.height / k}px`;
      });
    };
    place(placedRef.current);
    placedRef.current = true;
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [code]);

  return (
    <Slide kicker="VERSION 2 · RUN THE WHOLE PLAN, EVERY TIME" className="wide">
      <h2>Making context lookup deterministic.</h2>
      <div ref={stageRef} className="aip-stage" data-view={code ? "code" : "list"}>
        {SKILL_STEPS.map((s, i) => (
          <div
            key={i}
            ref={(el) => {
              shellRefs.current[i] = el;
            }}
            className={`aip-shell ${s.cls} ${step >= 2 && i < 3 ? "hot" : ""}`}
          />
        ))}
        <div className="row aip-list" style={{ gap: 40, alignItems: "flex-start" }}>
          <ol className="steps" style={{ flex: 1.2 }}>
            {SKILL_STEPS.map((s, i) => (
              <li
                key={i}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
              >
                <span className="n">{i + 1}</span>
                <span className={`kind ${s.cls}`}>{s.kind}</span>
                <p className="what">{s.what}</p>
              </li>
            ))}
          </ol>
          <div className="col" style={{ flex: 1, gap: 14 }}>
            <p className="lead" style={{ fontSize: 24, marginTop: 2 }}>
              Prose know-how is re-read and re-derived every session. Steps bind
              to recorded tool calls: name, typed inputs and outputs, expected
              status. The graph fixes <em>which</em> context a task needs, so
              retrieval is a query and judgment shrinks to a typed question that
              a System One model or a small LLM can carry.
            </p>
            <Frag at={2}>
              <div className="stat-pair">
                <div className="card llm">
                  <h3>Tool-loop agent</h3>
                  <div className="stat"><span>mean wall time</span><b>68 s</b></div>
                  <div className="stat"><span>tool calls per run</span><b>5.3</b></div>
                  <div className="stat"><span>evidence gathered</span><b>varies</b></div>
                </div>
                <div className="card good">
                  <h3>Fixed plan + Jev</h3>
                  <div className="stat"><span>typed verdict</span><b>3 s</b></div>
                  <div className="stat"><span>tool calls per run</span><b>0</b></div>
                  <div className="stat"><span>evidence gathered</span><b>identical</b></div>
                </div>
              </div>
              <p className="tiny muted" style={{ marginTop: 0 }}>
                Same 20 credit-limit cases. Jev decided 14 alone and escalated 6.
                Claude reading the identical evidence agreed with the fast path
                20 of 20.
              </p>
              <p className="tiny muted" style={{ marginTop: 6 }}>
                And when the <em>skill itself</em> becomes a graph: AIP compiles
                free-form prose skills into a schema-validated execution graph and
                lifts Claude's mean task reward 0.60→0.71, pass rate 53%→67% across
                27 real tasks (Blumenfeld &amp; Webber, Neo4j, arXiv:2606.04781;
                Lyon, <em>From Agent Memory to Portable Skills</em>).
              </p>
            </Frag>
            {step === 1 ? <p className="tiny muted">→ press for what it bought</p> : null}
          </div>
        </div>
        <div className="aip-code">
          {SKILL_CODE.map((c, i) => (
            <Fragment key={i}>
              {i > 0 ? <div className="aip-arrow" aria-hidden>↓</div> : null}
              <div
                ref={(el) => {
                  codeRefs.current[i] = el;
                }}
                className="aip-box"
              >
                <div className="aip-label">
                  <span className="n">{i + 1}</span>
                  <span className={`kind ${SKILL_STEPS[i].cls}`}>{SKILL_STEPS[i].kind}</span>
                  <span className="t">{c.title}</span>
                </div>
                <pre className="aip-pre">
                  {c.code.split("\n").map((l, j) => (
                    <span key={j}>
                      {tokenize(l)}
                      {"\n"}
                    </span>
                  ))}
                </pre>
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </Slide>
  );
};

// ── Version 2, honestly: easy to fool yourself ─────────────────────
const TS_BLOG = "Allie Laabs, TypeSafe, “Don’t Call It a Decision Model,” Nov 2026";
// The prose patch, as caveats hung off the Choice's options (fair_mono experiment).
const V2_PATCH = [
  { opt: "yes", cls: "yes", offset: 0, caveats: ["not if a ticket’s text still disputes", "not if a prior condition wasn’t met", "not if an alert closed unexplained"] },
  { opt: "no", cls: "no", offset: 0, caveats: [] as string[] },
  { opt: "escalate", cls: "esc", offset: 0.6, caveats: ["also if text contradicts status", "also if a condition isn’t shown met", "also if an alert closed unexplained"] },
];
const V2CritiqueSlide = () => {
  const step = useStep();
  return (
  <Slide kicker="VERSION 2 · EASY TO FOOL YOURSELF" className="wide">
    <h2>One big Choice over everything looked great.</h2>
    <div className="row" style={{ gap: 40, alignItems: "flex-start" }}>
      <div className="col" style={{ flex: 1.25, gap: 10 }}>
        <div className="card compact v2-card">
          <h3><span className="v2-n">1</span>It matched Claude’s answer on 20 of 20 requests.</h3>
          <p>
            But most of each question was thresholds, sanctions and missing
            fields. Agreement measured the easy part.
          </p>
          <p className="v2-fix"><b>→ Version 3:</b> code computes those facts exactly.</p>
        </div>
        <Frag at={1}>
          <div className="card compact v2-card">
            <h3><span className="v2-n">2</span>It missed the one sentence that mattered.</h3>
            <p>Tanya Trujillo passes every written rule. Buried in her history:</p>
            <div className="v2-ev">
              <code>decision_history[0]</code> “approved conditionally … positive balance
              within 30 days” <span className="muted">· no record it was met</span>
            </div>
            <div className="v2-verdicts">
              <span>One <strong className="v2-choice">Choice</strong>: <b className="v2-bad">yes · p ≈ 0.8</b></span>
              <span>Should have been: <b className="v2-good">escalate</b></span>
            </div>
            <p className="v2-fix">
              <b>→ Version 3:</b> one Noul per item, so this sentence gets its own question
              (p = 0.95), and a code guard escalates.
            </p>
          </div>
        </Frag>
        <Frag at={2}>
          <div className="card compact v2-card">
            <h3><span className="v2-n">3</span>Patching the prompt hid the problem.</h3>
            <p>
              Naming the edge cases in the criteria sent all 14 the right way (approve
              vs. escalate), but it was tuned on those same 14. And “yes 85%” can’t say why.
            </p>
            <p className="v2-fix">
              <b>→ Version 3:</b> a new edge case is a new question plus a guard, and every
              answer names the guard, the item and p.
            </p>
          </div>
        </Frag>
      </div>
      <div className="col v2-quotes" style={{ flex: 1, gap: 18 }}>
        <blockquote className="v2-q big">
          “Jev makes judgments, code makes decisions.”
          <cite>{TS_BLOG}</cite>
        </blockquote>
        <blockquote className={`v2-q${step >= 3 ? " v2-hl" : ""}`}>
          One big Choice with the rules in its criteria is “trying to put
          intelligence at the wrong layer of abstraction”, and every new edge
          case becomes “prompt gymnastics.”
          <cite>same post</cite>
        </blockquote>
        <div className={`v2-patch${step >= 3 ? " on" : ""}`} aria-label="One Choice with caveats hung off its options">
          <div className="v2-patch-h">One Choice, patched in prose</div>
          <div className="v2-patch-opts">
            {V2_PATCH.map((o) => (
              <div key={o.opt} className="v2-patch-col">
                <span className={`v2-opt ${o.cls}`}>{o.opt}</span>
                {o.caveats.map((c, i) => (
                  <span key={c} className="v2-caveat" style={{ transitionDelay: `${1.05 + i * 1.35 + o.offset}s` }}>
                    + {c}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </Slide>
  );
};

// ── Version 3: break up the monolith ────────────────────────────────
const V3_FACTS = [
  "credit score ≥ policy minimum",
  "total limit ≤ 35% of income",
  "increase ≤ 100% of current limit",
  "sanctioned co-owner or party",
  "frozen account · open fraud case",
  "approval tier · senior review",
];
const V3_JEV = [
  ["support_tickets[i]", "an unresolved concern?"],
  ["decision_history[i]", "a condition left unmet?"],
  ["alerts[i]", "risk that was never explained?"],
  ["precedents[i]", "comparable to this request?"],
];
// Every guard is code (green). The outcome word carries the outcome color; the chip says what
// the guard reads, and only the Jev-judgments chip is amber.
const V3_GUARDS: { out: "reject" | "escalate" | "approve"; input?: { label: string; jev?: boolean }; head: string; items: string }[] = [
  { out: "reject", input: { label: "written rules" }, head: "reject", items: "sanctions · frozen · fraud case · score · income cap · increase cap" },
  { out: "escalate", input: { label: "code facts" }, head: "escalate", items: "evidence incomplete · income unverified · senior review · risk · counterparties" },
  { out: "escalate", input: { label: "Jev judgments", jev: true }, head: "escalate", items: "unresolved concern · open condition · unexplained alert · unsure · precedents against" },
  { out: "approve", head: "otherwise approve", items: "no LLM call" },
];
const V3Slide = () => (
  <Slide kicker="VERSION 3 · BREAK UP THE MONOLITH" className="wide">
    <h2>Jev judges. Code decides.</h2>
    <div className="v3-flow">
      <div className="v3-col">
        <div className="v3-src">same 10 Cypher retrievals</div>
        <div className="v3-box code">
          <div className="v3-h">Code computes facts</div>
          {V3_FACTS.map((f) => (
            <div key={f} className="v3-chip code">{f}</div>
          ))}
        </div>
        <div className="v3-box jev">
          <div className="v3-h">Jev · one Noul per item · one request</div>
          {V3_JEV.map(([path, q]) => (
            <div key={path} className="v3-chip jev">
              <code>{path}</code> {q}
            </div>
          ))}
        </div>
      </div>
      <div className="v3-arrow" aria-hidden>→</div>
      <div className="v3-col" style={{ flex: 1.1 }}>
        <div className="v3-src">ordered guards, in code · first one that fires wins</div>
        {V3_GUARDS.slice(0, 2).map((g, i) => (
          <div key={i} className="v3-guard code">
            <span className="n">{i + 1}</span>
            <div>
              <div className="v3-gh">
                <span className={`v3-out ${g.out}`}>{g.head}</span>
                {g.input ? (
                  <span className={`v3-in${g.input.jev ? " jev" : ""}`}>reads {g.input.label}</span>
                ) : null}
              </div>
              <div className="v3-gi">{g.items}</div>
            </div>
          </div>
        ))}
        {/* Guard 3 escalates to Claude: a dashed bracket runs from it, past guard 4, into the box. */}
        <div className="v3-esc-wrap">
          <span className="v3-esc-line" aria-hidden />
          <span className="v3-esc-label">if escalated</span>
          {V3_GUARDS.slice(2).map((g, j) => {
            const i = j + 2;
            return (
          <div key={i} className="v3-guard code">
              <span className="n">{i + 1}</span>
              <div>
                <div className="v3-gh">
                  <span className={`v3-out ${g.out}`}>{g.head}</span>
                  {g.input ? (
                    <span className={`v3-in${g.input.jev ? " jev" : ""}`}>reads {g.input.label}</span>
                  ) : null}
                </div>
                <div className="v3-gi">{g.items}</div>
              </div>
            </div>
            );
          })}
          <div className="v3-claude">
            Escalations go to <b>Claude</b> with the bank’s written policy for the guard that
            fired. A judgment Jev didn’t answer counts as unsure: fails safe, so it escalates.
          </div>
        </div>
      </div>
    </div>
    <Frag at={1}>
      <div className="v3-trace">
        <div className="v3-tr-who"><b>Tanya Trujillo · $4,000</b></div>
        <div className="v3-tr-row">
          <span className="v3-role jev">Jev</span>
          <span>
            7 questions, 90 ms → <code>decision_history[0]</code> “approved conditionally …
            positive balance within 30 days”: condition unmet, <b>p = 0.95</b>
          </span>
        </div>
        <div className="v3-tr-row">
          <span className="v3-role code">Code</span>
          <span>
            guard <code>g_open_condition</code> fires → policy outcome <b>DEFER</b> (“approve
            only if a record shows the condition was met”)
          </span>
        </div>
        <div className="v3-tr-row">
          <span className="v3-role llm">Claude</span>
          <span>reviews the escalation, follows policy: hold until the condition is verified</span>
        </div>
      </div>
    </Frag>
  </Slide>
);

// ── What the evals say ──────────────────────────────────────────────
const EVAL_ROWS: [string, string, string, string, string][] = [
  ["Final answer matches written policy", "10 / 14", "9 / 14", "14 / 14", "14 / 14"],
  ["Decided with no LLM call", "0 / 14", "10 / 14", "8 / 14 · ~0.45 s", "0 / 14"],
  ["Mean seconds per case", "14.5", "15.5", "9.9", "8.5"],
  ["Rough LLM cost per case, relative to 3", "~10×", "~1×", "1×", "~3×"],
  ["Can say why", "a tool transcript", "“yes 85%”", "guard + item + p", "a paragraph"],
];
const EvalsSlide = () => {
  const step = useStep();
  // The comparison column appears with the honest reading; it is always laid out so the
  // table never reflows.
  const ref = (extra = "") => `ref ${extra}`.trim() + (step >= 1 ? "" : " ref-hidden");
  return (
    <Slide kicker="WHAT THE EVALS SAY" className="wide">
      <h2>Same 14 labeled cases, three versions.</h2>
      <table className="v-table tight">
        <thead>
          <tr>
            <th />
            <th className="v1">1 · Claude + context-rich tools</th>
            <th className="v2">2 · 10 queries + one Jev Choice</th>
            <th className="v3">3 · Jev judges, code decides</th>
            <th className={ref()}>for comparison · Claude + written policy</th>
          </tr>
        </thead>
        <tbody>
          {EVAL_ROWS.map(([label, ...cells]) => (
            <tr key={label}>
              <td className="l">{label}</td>
              {cells.map((c, i) => (
                <td key={i} className={i === 2 ? "win" : i === 3 ? ref() : ""}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Frag at={1}>
        <div className="evals-honest">
          <p>
            <b>Honest reading:</b> Claude given the whole written policy also scored 14/14.{" "}
            <em>Writing the policy down</em> bought the accuracy.
          </p>
          <p>Breaking up the monolith bought:</p>
          <ul>
            <li>no LLM call on 8 of 14 cases (~0.45 s each)</li>
            <li>a trace that names the rule and the item</li>
            <li>judgments you can test one at a time (16/18 held-out hard items, none confidently wrong)</li>
            <li>fails safe: unsure or no answer → escalate, never approve</li>
          </ul>
        </div>
      </Frag>
      <p className="tiny muted" style={{ marginTop: "auto" }}>
        14 synthetic cases that pass every written rule; labels are ours, so directional, not a
        benchmark. Claude Sonnet 5.5, jev-1.14.0. Cost = napkin Claude tokens: ~5 turns re-reading
        the graph dump (1), one call per case (comparison), one call per escalation (2, 3).
      </p>
    </Slide>
  );
};

// ── 19. Source-code analogy ──────────────────────────────────────────
export const AnalogySlide = () => (
  <Slide kicker="THE ANALOGY">
    <div className="grow" style={centered}>
      <div style={{ maxWidth: 1250 }}>
        <p className="claim" style={{ marginBottom: 28 }}>
          Never let the only copy of what your organization knows be the{" "}
          <em>machine code.</em>
        </p>
        <p className="lead" style={{ marginBottom: 14 }}>
          The explicit knowledge layer is source. Prompts, indexes,
          embeddings, caches, skills — and eventually model weights — are
          compiled artifacts.
        </p>
        <p className="muted">
          You recompile from source. You don't decompile the binary and hope.
        </p>
      </div>
    </div>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// CLOSE
// ═══════════════════════════════════════════════════════════════════

// ── 22. Thanks / further reading ─────────────────────────────────────
const REFS: { href: string; label: string; desc: string }[] = [
  {
    href: "https://typesafe.ai/blog/dont-call-it-a-decision-model",
    label: "typesafe.ai — Don’t Call It a Decision Model",
    desc: "Allie Laabs: Jev makes judgments, code makes decisions.",
  },
  {
    href: "https://docs.typesafe.ai/concepts/how-to-build-with-system-one",
    label: "docs.typesafe.ai — Building with System One",
    desc: "Atomic questions, speculative fan-out, probability routing.",
  },
  {
    href: "https://github.com/strands-labs/strands-decider",
    label: "github.com/strands-labs/strands-decider",
    desc: "AWS Strands Labs: the model classifies, the code decides.",
  },
  {
    href: "https://www.superteams.ai/blog/decision-models-explained-jev-cloudflare-clef-and-the-system-one-wave/",
    label: "superteams.ai — Decision models explained",
    desc: "Jev, Cloudflare Clef and the System One wave: lanes, thresholds, pinning.",
  },
  {
    href: "https://github.com/jpadams/context-graph-demo/tree/jev",
    label: "github.com/jpadams/context-graph-demo (jev)",
    desc: "This talk's demo: all three versions, evals and labeled cases.",
  },
  {
    href: "https://neo4j.com/blog/agentic-ai/enterprise-knowledge-layer/",
    label: "neo4j.com/blog/agentic-ai/enterprise-knowledge-layer",
    desc: "The enterprise knowledge layer: ontology, data, and memory as decision traces.",
  },
  {
    href: "https://neo4j.com/blog/agentic-ai/context-graph-decision-traces/",
    label: "neo4j.com/blog/agentic-ai/context-graph-decision-traces",
    desc: "Decision traces and the three-layer context graph.",
  },
  {
    href: "https://arxiv.org/abs/2511.20297",
    label: "arXiv:2511.20297 — BREW",
    desc: "Bootstrapping expeRientially-learned Environmental knoWledge.",
  },
  {
    href: "https://arxiv.org/abs/2512.10696",
    label: "arXiv:2512.10696 — ReMe",
    desc: "Remember Me, Refine Me: dynamic procedural memory.",
  },
  {
    href: "https://arxiv.org/abs/2605.16045",
    label: "arXiv:2605.16045 — RecMem",
    desc: "Recurrence-based memory consolidation.",
  },
  {
    href: "https://arxiv.org/abs/2604.27003",
    label: "arXiv:2604.27003",
    desc: "When Continual Learning Moves to Memory.",
  },
  {
    href: "https://arxiv.org/abs/2608.07169",
    label: "arXiv:2608.07169 — Agent Memory Distillation",
    desc: "Hierarchical teacher memory for small agents.",
  },
  {
    href: "https://arxiv.org/abs/2606.04781",
    label: "arXiv:2606.04781 — AIP",
    desc: "A graph representation for learning and governing agent skills (Neo4j).",
  },
  {
    href: "https://arxiv.org/abs/2501.13956",
    label: "arXiv:2501.13956 — Zep / Graphiti",
    desc: "Temporal knowledge graph architecture for agent memory.",
  },
  {
    href: "https://arxiv.org/abs/2502.12110",
    label: "arXiv:2502.12110 — A-MEM",
    desc: "Zettelkasten-style agentic memory for LLM agents.",
  },
  {
    href: "https://arxiv.org/abs/2606.25161",
    label: "arXiv:2606.25161 — TrustMem",
    desc: "Trustworthy memory consolidation: catching omission, corruption, hallucination.",
  },
  {
    href: "https://graphstuff.com/actionknowledge",
    label: "graphstuff.com/actionknowledge — Context Graphs",
    desc: "William Lyon, Neo4j: memory → distillation → grounded, governed skills.",
  },
];
// ── Thank you ───────────────────────────────────────
const ThankYouSlide = () => (
  <Slide tone="navy" blobs={false} footer={false}>
    <div className="grow" style={{ ...centered, flexDirection: "column", gap: 56 }}>
      <h1 style={{ margin: 0, fontSize: 120 }}>Thank you!</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <Logo height={64} />
        <span style={{ fontSize: 60, lineHeight: 1 }} aria-label="loves">❤️</span>
      </div>
    </div>
  </Slide>
);

const ThanksSlide = () => (
  <Slide kicker="FURTHER READING">
    <h2>Thanks</h2>
    <div className="refs">
      {REFS.map((r) => (
        <div key={r.href}>
          <a href={r.href} target="_blank" rel="noreferrer">
            {r.label}
          </a>
          <div className="desc">{r.desc}</div>
        </div>
      ))}
    </div>
    <p className="small muted" style={{ marginTop: 10 }}>
      Jeremy Adams · jeremy.adams@neo4j.com
    </p>
  </Slide>
);

export const slides: SlideDef[] = [
  // Act 1 — the flood
  { render: () => <TitleSlide /> },
  { render: () => <ThreeWaysSlide kicker="THE OVERVIEW" /> },
  { render: () => <TraceSlide /> },
  { steps: 2, render: () => <StoreItAllSlide /> },
  // Act 2 — store it as structure
  { steps: 1, render: () => <SpectrumSlide /> },
  { steps: 1, render: () => <ContextGraphSlide /> },
  // Act 3 — distill it into skills
  { steps: 1, render: () => <ForkTreeSlide /> },
  { render: () => <LoopVsPlanSlide /> },
  { steps: 2, render: () => <DeterministicSlide /> },
  { steps: 3, render: () => <V2CritiqueSlide /> },
  { steps: 1, render: () => <V3Slide /> },
  { steps: 1, render: () => <EvalsSlide /> },
  // Close
  { steps: 1, render: () => <ThreeWaysSlide kicker="THE RECAP" crossChoice /> },
  { render: () => <ThankYouSlide /> },
  { render: () => <ThanksSlide /> },
  // Backup
  { steps: 1, render: () => <GraphSlide /> },
];
