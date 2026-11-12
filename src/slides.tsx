import { Fragment, useLayoutEffect, useRef } from "react";
import type { SlideDef } from "./deck";
import { Frag, useStep } from "./deck";
import { Slide, tokenize } from "./ui";
import { Logo } from "./brand/Blobs";
import { TraceStream } from "./diagrams/TraceStream";
import { SearchPrune } from "./diagrams/SearchPrune";
import { LearningLoop } from "./diagrams/LearningLoop";
import { GraphPipeline } from "./diagrams/GraphPipeline";
import { ErrorCompounds } from "./diagrams/ErrorCompounds";
import { RetrievalCrowding } from "./diagrams/RetrievalCrowding";
import { PRIMITIVE_ART } from "./diagrams/PrimitiveArt";
import { ContextGraph } from "./diagrams/ContextGraph";
import { ForkTree, Landscape } from "./diagrams/ForkTree";
import { LoopVsPlan } from "./diagrams/LoopVsPlan";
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
      Optimizing Context Graph Agents with Deterministic Queries and Fast Decision Models
    </h1>
    <p className="small byline" style={{ marginTop: 8, fontSize: 42 }}>
      Jeremy Adams · Neo4j
    </p>
    <p className="small byline" style={{ marginTop: 0, fontSize: 32, opacity: 0.8 }}>
      NODES 2026
    </p>
  </Slide>
);

// ── 2. Cold open ─────────────────────────────────────────────────────
const ColdOpenSlide = () => (
  <Slide tone="teal" className="statement">
    <p className="claim" style={{ maxWidth: 1250 }}>
      We are about to generate <em>billions</em> of agent trajectories.
    </p>
    <Frag at={1} className="cold-open-q">
      <p className="lead">
        What do we do
        <br />
        with them?
      </p>
    </Frag>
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
    <h2>Every tool call, conversation, git commit, error, robot trace.</h2>
    <div className="grow" style={centered}>
      <TraceStream />
    </div>
    <p className="small muted">
      Each one a trace of what happened, what worked, and what didn't — and
      almost none of it is ever read again.
    </p>
  </Slide>
);

// ── 5. The question / Nothing. ───────────────────────────────────────
const AmnesiaSlide = () => (
  <Slide tone="teal" blobs={false} kicker="THE QUESTION">
    <div className="grow" style={{ ...centered, flexDirection: "column", alignItems: "flex-start", gap: 30 }}>
      <p className="claim" style={{ maxWidth: 1250 }}>
        If your agent finished 10,000 tasks yesterday, what does it know
        today?
      </p>
      <Frag at={1}>
        <p className="big-no">Nothing.</p>
      </Frag>
      <Frag at={2}>
        <p className="lead" style={{ fontSize: 40 }}>
          A brilliant new hire on their first day, every day. 
        </p>
      </Frag>
    </div>
  </Slide>
);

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

// ── 8. Search & prune ────────────────────────────────────────────────
const SearchPruneSlide = () => (
  <Slide kicker="WHAT LEARNING ACTUALLY LOOKS LIKE" className="wide">
    <h2>Learning is search, then pruning.</h2>
    <div className="grow" style={centered}>
      <SearchPrune />
    </div>
    <p className="small muted">
      BREW runs a tree search over candidate recipes and keeps only the
      ones that raise task reward. SKILL-KD diffs a failed trajectory
      against a successful one and distills the discrepancy into a skill
      patch. The failures aren't waste — they're the raw material. The
      recipe is what's left.
    </p>
    <p className="tiny muted">
      Vocabulary: a <strong>trace</strong> is a record of what happened; a{" "}
      <strong>trajectory</strong> is the path taken while pursuing a goal —
      observations, decisions, actions, corrections, outcome. A Claude Code
      session, a browser agent and a robot arm are the same shape of evidence.
    </p>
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

// ── 11. The learning loop ────────────────────────────────────────────
const LoopSlide = () => (
  <Slide kicker="THE LOOP" className="wide">
    <h2>Every run should make the next one shorter.</h2>
    <div className="grow" style={centered}>
      <LearningLoop />
    </div>
    <p className="small muted">
      Illustrative numbers. Reported: BREW cuts steps 10–15% and lifts
      success 10–20%; Agent Memory Distillation lifts 4–8B students +27.2pp
      on AppWorld; ReMe prunes what stops earning its keep so the store
      stays small.
    </p>
  </Slide>
);

// ── 12. Frozen model + living knowledge ──────────────────────────────
const FrozenSlide = () => (
  <Slide tone="cream" className="statement">
    <p className="claim" style={{ maxWidth: 1300 }}>
      A frozen 8B model with a <em>living knowledge layer</em> edges out a
      memoryless 14B.
    </p>
    <Frag at={1}>
      <p className="small muted" style={{ marginTop: 26, maxWidth: 1100, fontSize: 22 }}>
        Qwen3-8B + ReMe: 55.0% vs Qwen3-14B: 54.7% avg Pass@4 (arXiv:2512.10696).
        4–8B students given hierarchical teacher memory: +27.2pp on AppWorld
        (arXiv:2608.07169). The knowledge layer is doing work the parameters
        can't.
      </p>
    </Frag>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// ACT 3 — THE DANGER
// ═══════════════════════════════════════════════════════════════════

// ── Thesis: store · distill · trace ─────────────────────────────────
const PILLARS = [
  { k: "Store", v: "as structure, so the right memory can be told from its look-alikes" },
  { k: "Distill", v: "into skills that are tested, reused and pruned" },
  { k: "Trace", v: "back to the runs that produced it" },
];
const ThesisSlide = () => (
  <Slide tone="teal" blobs={false} kicker="THE ANSWER">
    <div className="grow" style={{ ...centered, flexDirection: "column", alignItems: "flex-start", gap: 26 }}>
      <p className="claim" style={{ maxWidth: 1350 }}>
        It's not how much you remember.
      </p>
      <p className="lead" style={{ fontSize: 38, maxWidth: 1350 }}>
        It's how you <em>store</em> it, what you <em>distill</em> it into,
        and whether you can <em>trace</em> it back.
      </p>
      <Frag at={1}>
        <div className="row tight thesis-pillars">
          {PILLARS.map((p) => (
            <div key={p.k} className="thesis-pillar">
              <h3>{p.k}</h3>
              <p>{p.v}</p>
            </div>
          ))}
        </div>
      </Frag>
    </div>
  </Slide>
);

// ── 14. Error compounds ──────────────────────────────────────────────
const ErrorSlide = () => (
  <Slide kicker="AND IT COMPOUNDS" className="wide">
    <h2>An incorrect response might be forgotten. An incorrect memory compounds.</h2>
    <div className="grow" style={centered}>
      <ErrorCompounds />
    </div>
    <p className="small muted">
      TrustMem names three ways a memory update goes wrong: omission,
      corruption, hallucination (arXiv:2606.25161).
    </p>
  </Slide>
);

// ── Act 2 divider: memory vs skills ──────────────────────────────────
const MemorySkillsDividerSlide = () => (
  <Slide tone="cream" className="statement" kicker="2 · DISTILL">
    <p className="lead">
      Memory tells you what happened.
      <br />
      Skills tell you what to do.
    </p>
    <p className="small muted" style={{ marginTop: 18, fontSize: 22 }}>
      Distillation is the compiler between them. — William Lyon,{" "}
      <em>Actionable Knowledge with Context Graphs</em>
    </p>
  </Slide>
);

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
    <Slide kicker="1 · STORE · WHAT SHOULD KNOWLEDGE LOOK LIKE?">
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
  <Slide kicker="WHY GRAPHS KEEP APPEARING" className="wide">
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
                <div className="card">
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
const V2CritiqueSlide = () => (
  <Slide kicker="VERSION 2 · EASY TO FOOL YOURSELF" className="wide">
    <h2>One big Choice over everything looked great.</h2>
    <div className="row" style={{ gap: 40, alignItems: "flex-start" }}>
      <div className="col" style={{ flex: 1.25, gap: 16 }}>
        <div className="card compact v2-card">
          <h3>It agreed with Claude 20 of 20.</h3>
          <p>
            Because most of what we asked was arithmetic and lookups code can
            do: thresholds, sanctions status, missing fields. Agreement measured
            the easy part.
          </p>
        </div>
        <Frag at={1}>
          <div className="card compact v2-card">
            <h3>It missed what needed reading.</h3>
            <p>
              Tanya Trujillo passes every written rule. Her last increase was
              approved <em>on condition</em> she cured an overdraft within 30
              days, and nothing shows she did. One Choice: <b>yes, p ≈ 0.75–0.85</b>.
              The confidence gives no hint.
            </p>
          </div>
        </Frag>
        <Frag at={2}>
          <div className="card compact v2-card">
            <h3>The fix was more prose, and no “why”.</h3>
            <p>
              Naming the edge cases in the Choice’s criteria got it to 14/14,
              tuned on the very cases it was scored on. And “yes 85%” can’t say
              which evidence or which rule it rests on.
            </p>
          </div>
        </Frag>
      </div>
      <div className="col v2-quotes" style={{ flex: 1, gap: 18 }}>
        <blockquote className="v2-q big">
          “Jev makes judgments, code makes decisions.”
          <cite>{TS_BLOG}</cite>
        </blockquote>
        <blockquote className="v2-q">
          One big Choice with the rules in its criteria is “trying to put
          intelligence at the wrong layer of abstraction”, and every new edge
          case becomes “prompt gymnastics.”
          <cite>same post</cite>
        </blockquote>
        <blockquote className="v2-q">
          “The model classifies, the code decides.”
          <cite>Strands Decider (AWS Strands Labs), tool-call intervention example</cite>
        </blockquote>
      </div>
    </div>
  </Slide>
);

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
const V3_GUARDS: { cls: string; head: string; items: string }[] = [
  { cls: "rej", head: "reject · written rules only", items: "sanctions · frozen · fraud case · score · income cap · increase cap" },
  { cls: "esc", head: "escalate · code facts", items: "evidence incomplete · income unverified · senior review · risk · counterparties" },
  { cls: "jev", head: "escalate · Jev judgments", items: "unresolved concern · open condition · unexplained alert · unsure · precedents against" },
  { cls: "ok", head: "otherwise approve", items: "no LLM call" },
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
        {V3_GUARDS.map((g, i) => (
          <div key={g.head} className={`v3-guard ${g.cls}`}>
            <span className="n">{i + 1}</span>
            <div>
              <div className="v3-gh">{g.head}</div>
              <div className="v3-gi">{g.items}</div>
            </div>
          </div>
        ))}
        <p className="tiny muted" style={{ margin: "4px 0 0" }}>
          Escalations go to Claude with the bank’s written policy for the guard
          that fired. A judgment Jev didn’t answer counts as unsure: fail closed.
        </p>
      </div>
    </div>
    <Frag at={1}>
      <div className="v3-trace">
        <b>Tanya Trujillo · $4,000</b> · 7 Jev questions, 90 ms →{" "}
        <span className="v3-tag">escalate · g_open_condition</span>{" "}
        <code>decision_history[0]</code> p = 0.95: “approved conditionally, subject to … a
        positive balance within 30 days” → Claude, given the policy (“approve only
        if a record shows the condition was met”), defers.
      </div>
    </Frag>
  </Slide>
);

// ── What the evals say ──────────────────────────────────────────────
const EVAL_ROWS: [string, string, string, string][] = [
  ["Final answer matches written policy", "10 / 14", "9 / 14", "14 / 14"],
  ["Decided with no LLM call", "0 / 14", "10 / 14", "8 / 14 · ~0.45 s"],
  ["Mean seconds per case", "14.5", "15.5", "9.9"],
  ["Can say why", "a tool transcript", "“yes 85%”", "guard + item + p"],
];
const EvalsSlide = () => (
  <Slide kicker="WHAT THE EVALS SAY" className="wide">
    <h2>Same 14 labeled cases, three versions.</h2>
    <table className="v-table">
      <thead>
        <tr>
          <th />
          <th>1 · Claude + tools</th>
          <th>2 · 10 queries + one Jev Choice</th>
          <th className="win">3 · Jev judges, code decides</th>
        </tr>
      </thead>
      <tbody>
        {EVAL_ROWS.map(([label, ...cells]) => (
          <tr key={label}>
            <td className="l">{label}</td>
            {cells.map((c, i) => (
              <td key={i} className={i === 2 ? "win" : ""}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    <Frag at={1}>
      <p className="lead" style={{ fontSize: 25, marginTop: 18, maxWidth: 1400 }}>
        Honest reading: Claude handed the whole written policy also scored 14/14.
        <em> Writing the policy down</em> bought the accuracy. Breaking up the
        monolith bought speed with no LLM on most cases, a trace that names the rule
        and the item, judgments you can test one at a time (16/18 held-out hard
        items, none confidently wrong), and failing closed.
      </p>
    </Frag>
    <p className="tiny muted" style={{ marginTop: "auto" }}>
      14 synthetic cases that pass every written rule; only the narrative text should
      change the answer. Labels are ours: directional, not a benchmark. Claude Sonnet
      5.5, jev-1.14.0. Escalations in 2 and 3 are answered by Claude.
    </p>
  </Slide>
);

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

// ── 21. Closing ───────────────────────────────────────────────────────
const ClosingSlide = () => (
  <Slide tone="teal" blobs={false} kicker="THE LESSON">
    <div className="grow" style={{ ...centered, flexDirection: "column", alignItems: "flex-start", gap: 26 }}>
      <p className="claim" style={{ maxWidth: 1460, fontSize: 72 }}>
        Once you know how, <em>put it in code.</em>
      </p>
<p></p>
<p></p>
<p></p>
<p></p>
      <p className="lead" style={{ fontSize: 36, maxWidth: 1460 }}>
        Your agent is brilliant, but it doesn't need to solve the same
        problem over and over.
      </p>
    </div>
  </Slide>
);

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
// ── Thank you: Neo4j ♥ NODES ───────────────────────────────────────
const ThankYouSlide = () => (
  <Slide tone="navy" blobs={false} footer={false}>
    <div className="grow" style={{ ...centered, flexDirection: "column", gap: 56 }}>
      <h1 style={{ margin: 0, fontSize: 120 }}>Thank you!</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <Logo height={64} />
        <span style={{ fontSize: 60, lineHeight: 1 }} aria-label="loves">❤️</span>
        <span style={{ fontSize: 64, fontWeight: 700, letterSpacing: 2, lineHeight: 1 }}>NODES 2026</span>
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
  { steps: 2, render: () => <AmnesiaSlide /> },
  { render: () => <TraceSlide /> },
  { steps: 1, render: () => <ColdOpenSlide /> },
  { steps: 2, render: () => <StoreItAllSlide /> },
  { steps: 1, render: () => <ErrorSlide /> },
  { steps: 1, render: () => <ThesisSlide /> },
  // Act 2 — store it as structure
  { steps: 1, render: () => <SpectrumSlide /> },
  { steps: 1, render: () => <ContextGraphSlide /> },
  { steps: 1, render: () => <GraphSlide /> },
  // Act 3 — distill it into skills
  { render: () => <MemorySkillsDividerSlide /> },
  { steps: 1, render: () => <SearchPruneSlide /> },
  { steps: 1, render: () => <ForkTreeSlide /> },
  { render: () => <LoopVsPlanSlide /> },
  { steps: 2, render: () => <DeterministicSlide /> },
  { steps: 2, render: () => <V2CritiqueSlide /> },
  { steps: 1, render: () => <V3Slide /> },
  { steps: 1, render: () => <EvalsSlide /> },
  { steps: 1, render: () => <LoopSlide /> },
  { steps: 1, render: () => <FrozenSlide /> },
  // Close
  { render: () => <ClosingSlide /> },
  { render: () => <ThankYouSlide /> },
  { render: () => <ThanksSlide /> },
];
