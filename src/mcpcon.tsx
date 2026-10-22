import { Fragment } from "react";
import type { SlideDef } from "./deck";
import { Frag, useStep } from "./deck";
import { Code, Slide } from "./ui";
import { Logo } from "./brand/Blobs";
import {
  AgentProblemSlide,
  ContextGraphSlide,
  DemoCodeSlide,
  DemoCompileSlide,
  DemoEdgeSlide,
  DemoGroundSlide,
  DeterministicSlide,
  KnowledgeLayerSlide,
  LoopVsPlanSlide,
} from "./slides";
import nodesQr from "./assets/nodes-qr.svg";
import exposureTwoWays from "./assets/exposure-two-ways-key.png";
import "./mcpcon.css";

// ═══════════════════════════════════════════════════════════════════
// Beyond MCP: Building an Enterprise Knowledge Layer for Production AI
// Agents. AGNTCon + MCPCon North America, 22 Oct 2026, 20 minutes.
//
// Paced by the demo's RUNBOOK.md (~/src/agntcon-mcpcon): slides carry the
// argument between three live runs. Every number on these slides comes from
// that demo's captured runs (recording/*.out) -- re-check them if the
// fixtures change.
// ═══════════════════════════════════════════════════════════════════

const QUESTION = "What's our exposure to Acme Corp?";

/** The recurring line. Said at minute 1, 11 and 19. */
const RecurringLine = ({ className = "lead" }: { className?: string }) => (
  <p className={className}>
    MCP answers <em>how</em> an agent interacts with enterprise systems. The
    Enterprise Knowledge Layer answers <em>which</em> systems matter,{" "}
    <em>why</em>, and how their knowledge comes together into a trustworthy
    decision.
  </p>
);

// ── The seven systems ───────────────────────────────────────────────
type Fate = "unknown" | "hit" | "flag" | "skip" | "partial";
const SYSTEMS: { key: string; label: string; domain: string; tools: number }[] = [
  { key: "salesforce", label: "Salesforce", domain: "CRM", tools: 4 },
  { key: "sap", label: "SAP", domain: "Finance", tools: 2 },
  { key: "pagerduty", label: "PagerDuty", domain: "Reliability", tools: 2 },
  { key: "github", label: "GitHub", domain: "Engineering", tools: 2 },
  { key: "security", label: "Security", domain: "Vulnerabilities", tools: 1 },
  { key: "jira", label: "Jira", domain: "Backlog", tools: 1 },
  { key: "workday", label: "Workday", domain: "HR", tools: 1 },
];
const FATES: Record<string, Record<string, { fate: Fate; note?: string }>> = {
  unknown: {},
  naive: {
    salesforce: { fate: "flag", note: "attorney work product" },
    workday: { fate: "flag", note: "compensation records" },
  },
  ekl: {
    salesforce: { fate: "partial", note: "1 tool denied" },
    jira: { fate: "skip", note: "no path to exposure" },
    workday: { fate: "skip", note: "no path · denied" },
  },
};

const ServerFan = ({ mode, label = "MCP" }: { mode: keyof typeof FATES; label?: string }) => (
  <div className="fan" data-mode={mode}>
    <div className="fan-agent">
      <span className="fan-bot" aria-hidden>●‿●</span>
      <span>Agent</span>
      <span className="fan-q">“{QUESTION}”</span>
    </div>
    <div className="fan-wire" aria-hidden />
    <div className="fan-band">{label}</div>
    <div className="fan-tiles">
      {SYSTEMS.map((s) => {
        const f = FATES[mode][s.key] ?? { fate: mode === "unknown" ? "unknown" : "hit" };
        return (
          <div key={s.key} className={`fan-tile ${f.fate}`}>
            <span className="fan-stem" aria-hidden />
            <b>{s.label}</b>
            <span className="d">{s.domain}</span>
            {f.note ? <span className="note">{f.fate === "flag" ? "✗ " : ""}{f.note}</span> : null}
            <span className="n">{s.tools} tool{s.tools > 1 ? "s" : ""}</span>
          </div>
        );
      })}
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════════
// 0:00 – 4:00 · THE PROBLEM
// ═══════════════════════════════════════════════════════════════════

const TitleSlide = () => (
  <Slide tone="navy">
    <Logo height={44} />
    <h1>Beyond MCP</h1>
    <p className="lead" style={{ maxWidth: 1250, fontSize: 46 }}>
      Building an Enterprise Knowledge Layer for production AI agents
    </p>
    <p className="small byline" style={{ marginTop: 8, fontSize: 34 }}>
      Jeremy Adams · Neo4j · AGNTCon + MCPCon North America
    </p>
  </Slide>
);

const PromiseSlide = () => (
  <Slide kicker="MCP SOLVED HOW" className="wide">
    <h2>One interface hides the complexity.</h2>
    <div className="grow vcenter">
      <div className="promise">
        <div className="promise-agent">Agent</div>
        <span className="promise-arrow" aria-hidden>→</span>
        <div className="promise-mcp">
          <b>MCP</b>
          <span>one contract · tools/call</span>
        </div>
        <span className="promise-arrow" aria-hidden>→</span>
        <div className="promise-servers" role="img" aria-label="51 servers">
          {Array.from({ length: 51 }, (_, i) => <i key={i} />)}
          <span>51 servers</span>
        </div>
      </div>
      <Frag at={1}>
        <p className="claim" style={{ fontSize: 46 }}>
          Every system, the same shape. <em>That's why MCP won.</em>
        </p>
      </Frag>
    </div>
  </Slide>
);

// Illustrative names only: the point is the volume, not the tools.
const DEF_SERVERS = ["github", "k8s", "datadog", "grafana", "argocd", "jira", "slack", "pagerduty", "salesforce", "snowflake", "aws", "gcp"];
const DEF_VERBS = ["get", "list", "query", "search", "describe", "create", "update", "delete", "trigger", "fetch"];
const DEF_NOUNS = ["logs", "metrics", "pods", "commit", "pr", "issue", "alert", "incident", "dashboard", "deploy", "history", "account", "schema", "user"];
const DEF_CHIPS = Array.from({ length: 420 }, (_, i) =>
  `${DEF_SERVERS[(i * 7) % DEF_SERVERS.length]}_${DEF_VERBS[(i * 3) % DEF_VERBS.length]}_${DEF_NOUNS[(i * 5 + (i >> 3)) % DEF_NOUNS.length]}`,
);
const WindowSlide = () => (
  <Slide kicker="UNDERNEATH" className="wide">
    <h2>The model carries all of it, every turn.</h2>
    <div className="grow vcenter">
      <div className="ctx">
        <div className="ctx-head">
          <b>Context window</b>
          <span><em>51</em> servers · <em>500</em> tool definitions · <em>69,154</em> tokens · every turn</span>
        </div>
        <div className="ctx-defs" aria-hidden>
          {DEF_CHIPS.map((c, i) => <code key={i}>{c}</code>)}
        </div>
        <div className="ctx-ask">{QUESTION}</div>
      </div>
      <Frag at={1}>
        <p className="claim" style={{ fontSize: 38 }}>
          A tool description says what a tool does.{" "}
          <em>It can't say which one applies.</em>
        </p>
      </Frag>
    </div>
  </Slide>
);

const QuestionSlide = () => (
  <Slide tone="teal" className="statement" kicker="ONE BUSINESS QUESTION">
    <p className="claim" style={{ fontSize: 96, maxWidth: 1400 }}>
      “{QUESTION}”
    </p>
  </Slide>
);

const FanOutSlide = () => (
  <Slide kicker="SEVEN MCP SERVERS COULD HELP" className="wide">
    <h2>Which one should the agent call first?</h2>
    <div className="grow" style={{ display: "flex", alignItems: "center" }}>
      <ServerFan mode="unknown" />
    </div>
    <Frag at={1}>
      <p className="claim" style={{ fontSize: 44 }}>
        It doesn't know. <em>Nothing in the protocol can tell it.</em>
      </p>
    </Frag>
  </Slide>
);

const TwoWaysSlide = () => (
  <Slide kicker="WHICH “EXPOSURE”?" className="wide two-ways-slide">
    <div className="two-ways-top">
      <p className="lead">
        Two definitions of exposure. They agree on <em>one</em> category out
        of six.
      </p>
      <Frag at={1}>
        <p className="claim" style={{ fontSize: 34 }}>
          An agent can't pick. <em>The organization has to, once.</em>
        </p>
      </Frag>
    </div>
    <img
      className="two-ways-img"
      src={exposureTwoWays}
      alt="Two definitions of exposure to a customer compared across six categories: financial, contractual and reputational differ; credit and legal appear in only one; concentration is the same in both"
    />
  </Slide>
);

const CONCEPTS = [
  { k: "Contract obligation", sys: "Salesforce", v: "Term, value, SLA, termination clauses" },
  { k: "Outstanding invoice", sys: "SAP", v: "Billed and not yet collected, AR aging" },
  { k: "Service incident", sys: "PagerDuty", v: "Outages that hit the customer, vs. the SLA" },
  { k: "Production dependency", sys: "GitHub", v: "Which of our services their production relies on" },
  { k: "Security risk", sys: "Security", v: "Open vulnerabilities on that critical path" },
];
/** Org-chart glyph: the signer on top, the accountable role below, reporting lines between. */
const OrgIcon = () => (
  <svg className="org-icon" viewBox="0 0 96 76" aria-hidden>
    <path d="M48 20 V32 M20 32 H76 M20 32 V46 M76 32 V46" />
    <rect className="signs" x="30" y="2" width="36" height="18" rx="5" />
    <rect x="2" y="46" width="36" height="18" rx="5" />
    <rect x="58" y="46" width="36" height="18" rx="5" />
  </svg>
);
const NotAFieldSlide = () => {
  const step = useStep();
  return (
    <Slide kicker="THE REAL PROBLEM">
      <h2>“Exposure” is not a field.</h2>
      <div className="grow" style={{ display: "flex", flexDirection: "column", gap: 34, paddingTop: 8 }}>
        <div className="concept-graph" data-linked={step >= 1}>
          <div className="concept-root">
            <span className="tag teal">CONCEPT</span>
            <b>Exposure</b>
            <span className="comprises">comprises</span>
          </div>
          <svg className="concept-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {CONCEPTS.map((c, i) => (
              <line key={c.k} x1="50" y1="0" x2={10 + i * 20} y2="100" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <div className="concept-grid">
            {CONCEPTS.map((c) => (
              <div key={c.k} className="concept">
                <b>{c.k}</b>
                <span className="v">{c.v}</span>
                <span className="sys">{c.sys}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="row tight" style={{ alignItems: "center" }}>
          <Frag at={1}>
            <p className="lead" style={{ fontSize: 30 }}>
              None of it lives together, and no single system can define it.
              Legal and Finance agreed on this definition <em>once</em>. Every
              agent should inherit it.
            </p>
          </Frag>
          <Frag at={2} style={{ flex: "0 0 470px" }}>
            <div className="card accent compact-note sign-note">
              <OrgIcon />
              <div>
                <h3>…and someone has to sign</h3>
                <p className="small">
                  Who is accountable for Acme <em>today?</em> That's
                  organizational structure, not a tool call.
                </p>
              </div>
            </div>
          </Frag>
        </div>
      </div>
    </Slide>
  );
};

const DECIDES = [
  {
    n: "1",
    k: "Decide what it means",
    v: "“Exposure” has no definition in the protocol. The model fills it in from training data and whatever hints are in context.",
  },
  {
    n: "2",
    k: "Decide how to find out",
    v: "Which of 500 tools, in what order, what to join, when it has enough. Planned from scratch on every run.",
  },
  {
    n: "3",
    k: "Skills help, up to a point",
    v: "They write the playbook down. They are also more text in the same window, loaded whether this question needs them or not.",
  },
];
const DecidesSlide = () => (
  <Slide kicker="LEFT TO THE AGENT" className="wide">
    <h2>Agent will try… many ways.</h2>
    <div className="grow vcenter">
      <div className="row tight decides">
        {DECIDES.map((d, i) => (
          <Frag key={d.n} at={i + 1} mode="dim" className="decides-cell">
            <div className="card st">
              <span className="n">{d.n}</span>
              <h3>{d.k}</h3>
              <p className="small">{d.v}</p>
            </div>
          </Frag>
        ))}
      </div>
      <Frag at={3}>
        <p className="claim" style={{ fontSize: 44 }}>
          Every one of those is a guess, <em>made again on every run.</em>
        </p>
      </Frag>
    </div>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// 4:00 – 6:00 · DEMO 1: BRUTE FORCE
// ═══════════════════════════════════════════════════════════════════

const DemoNaiveSlide = () => (
  <Slide kicker="DEMO 1 · NO KNOWLEDGE LAYER" className="wide">
    <h2>Give it every tool and let it fan out.</h2>
    <div className="grow" style={{ display: "flex", alignItems: "center" }}>
      <ServerFan mode="naive" />
    </div>
    <Frag at={1}>
      <div className="score-row">
        <div><b>7 of 7</b><span>servers called</span></div>
        <div><b>19</b><span>tools/call</span></div>
        <div><b>6.4 KB</b><span>raw JSON, nothing relating it</span></div>
        <div className="bad"><b>2</b><span>policies broken, none known</span></div>
      </div>
    </Frag>
    <p className="tiny muted demo-cue">npm run naive</p>
  </Slide>
);

// 500 dots: the catalog from the Neo4j MCP community demo. The 13 lit ones are
// the tools behind this demo's seven servers (SYSTEMS, summed).
const CATALOG_TOOLS = 500;
const DEMO_TOOLS = SYSTEMS.reduce((n, x) => n + x.tools, 0);
const WorseSlide = () => (
  <Slide kicker="ASIDE · IT COULD HAVE BEEN WORSE" className="wide">
    <h2>Seven servers was the easy case.</h2>
    <div className="grow vcenter">
      <div className="tool-field" role="img" aria-label={`${CATALOG_TOOLS} tool dots, ${DEMO_TOOLS} highlighted`}>
        {Array.from({ length: CATALOG_TOOLS }, (_, i) => (
          <i key={i} className={i < DEMO_TOOLS ? "demo" : undefined} />
        ))}
      </div>
      <div className="score-row">
        <div><b>{DEMO_TOOLS}</b><span>tools behind this demo's 7 servers</span></div>
        <div className="bad"><b>{CATALOG_TOOLS}</b><span>tools across 51 servers, a real catalog</span></div>
        <div className="bad"><b>69,154</b><span>tokens of definitions, every turn</span></div>
        <div className="bad"><b>0</b><span>that say which one applies</span></div>
      </div>
      <Frag at={1}>
        <p className="claim" style={{ fontSize: 44 }}>
          “Call them all” stops being an option.
          <br />
          <em>Choosing becomes the whole problem.</em>
        </p>
      </Frag>
    </div>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// 6:00 – 7:30 · THE ARCHITECTURE, WITHOUT THE IMPLEMENTATION
// Do not say "graph" yet.
// ═══════════════════════════════════════════════════════════════════

const RESPONSIBILITIES = [
  { k: "Interpret intent", v: "Acme Corp → ACC-4471" },
  { k: "Understand concepts", v: "exposure → five concepts" },
  { k: "Determine systems", v: "which servers, which tools" },
  { k: "Apply policy", v: "before anything is called" },
  { k: "Retrieve context", v: "only where it pointed" },
  { k: "Record the decision", v: "evidence, verdict, approver" },
];
const LayerSlide = () => (
  <Slide kicker="THE MISSING LAYER" className="wide">
    <h2>Put a layer between the agent and MCP.</h2>
    <div className="stack">
      <div className="stack-pill">Agent · any model, any framework</div>
      <div className="stack-arrow" aria-hidden>↓</div>
      <div className="stack-layer">
        <div className="stack-name">Knowledge Layer</div>
        <div className="stack-steps">
          {RESPONSIBILITIES.map((r, i) => (
            <Fragment key={r.k}>
              {i > 0 ? <span className="stack-step-arrow" aria-hidden>→</span> : null}
              <div className="stack-step">
                <b>{r.k}</b>
                <span>{r.v}</span>
              </div>
            </Fragment>
          ))}
        </div>
      </div>
      <div className="stack-arrow" aria-hidden>↓ <span>only the servers that matter</span></div>
      <div className="stack-pill mcp">MCP → Salesforce · SAP · PagerDuty · GitHub · Security · Jira · Workday</div>
    </div>
    <Frag at={1}>
      <p className="claim" style={{ fontSize: 40 }}>
        It doesn't replace MCP. It decides <em>what MCP gets pointed at.</em>
      </p>
    </Frag>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// 7:30 – 11:30 · DEMO 2: THE KNOWLEDGE LAYER
// ═══════════════════════════════════════════════════════════════════

const STEPS = [
  { n: 1, k: "Interpret", v: "Acme Corp resolves to ACC-4471 by alias. No model guessed." },
  { n: 2, k: "Decompose", v: "The organization's own definition of exposure: five concepts." },
  { n: 3, k: "Select", v: "5 of 7 servers. Jira and Workday considered and rejected, with a reason." },
  { n: 4, k: "Govern", v: "Policy before retrieval: 1 capability denied, 3 redacted." },
  { n: 5, k: "Retrieve", v: "Real MCP tools/call over stdio. 11 calls, not 19." },
  { n: 6, k: "Decide", v: "Findings that no single system could produce." },
  { n: 7, k: "Approve", v: "Routed by the org chart to the role accountable, resolved for today." },
  { n: 8, k: "Remember", v: "Question, plan, evidence, verdicts, approver: written down." },
];
const DemoEklSlide = () => (
  <Slide kicker="DEMO 2 · SAME QUESTION, WITH THE LAYER" className="wide">
    <h2>Eight steps. One of them is a model's job.</h2>
    <ol className="eight">
      {STEPS.map((s) => (
        <li key={s.n} className={s.n === 6 ? "judge" : ""}>
          <span className="n">{s.n}</span>
          <b>{s.k}</b>
          <span className="v">{s.v}</span>
        </li>
      ))}
    </ol>
    <Frag at={1}>
      <div className="score-row">
        <div><b>5 of 7</b><span>servers called</span></div>
        <div><b>11</b><span>tools/call</span></div>
        <div><b>4.7 KB</b><span>raw JSON, joined into findings</span></div>
        <div className="good"><b>1 · 3 · 1</b><span>denied · redacted · human approval</span></div>
      </div>
    </Frag>
    <p className="tiny muted">
      Step 6 is deterministic in the demo. In production it's where you put a
      model, with the layer deciding what it may see.
    </p>
    <p className="tiny muted demo-cue">npm run ekl</p>
  </Slide>
);

const FINDINGS = [
  {
    tag: "CONTRACT",
    tone: "bad",
    title: "§7.3 is already satisfied",
    body: "Two SEV-1s inside the rolling 90-day window trigger termination for cause. The customer can walk without penalty.",
    from: "PagerDuty + Salesforce contract",
  },
  {
    tag: "BLAST RADIUS",
    tone: "bad",
    title: "This isn't an Acme problem",
    body: "payments-gateway, behind both outages and an unpatched CVSS 9.8, carries four accounts and $9.1M ARR. Accountable: Rafe Okafor.",
    from: "GitHub + PagerDuty + operating structure",
  },
  {
    tag: "WHO SIGNS",
    tone: "teal",
    title: "A role, resolved for today",
    body: "Kira asked, but her limit is $250K. The route climbs to the Head of Strategic Accounts: whoever holds it now, not Marcus Feld, who left 24 days ago.",
    from: "Operating structure · synced from Workday",
  },
];
const FindingsSlide = () => (
  <Slide kicker="WHAT NO SINGLE SYSTEM KNEW">
    <h2>CRITICAL · $3.24M at risk · 47 days to renewal</h2>
    <div className="grow vcenter">
    <div className="row tight findings">
      {FINDINGS.map((f, i) => (
        <Frag key={f.tag} at={i} mode="dim">
          <div className={`card gate ${f.tone}`}>
            <span className={`tag ${f.tone}`}>{f.tag}</span>
            <h3>{f.title}</h3>
            <p className="small">{f.body}</p>
            <p className="gate-line">{f.from}</p>
          </div>
        </Frag>
      ))}
    </div>
    <p className="small muted">
      The fan-out in demo 1 retrieved every row behind the first two, and
      found neither: it had the data, not the joins. The third it couldn't
      have found at all; no MCP server knows who signs.
    </p>
    </div>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// 11:30 – 12:00 · THE REVEAL
// ═══════════════════════════════════════════════════════════════════

const RevealSlide = () => (
  <Slide tone="teal" blobs={false} kicker="THE REVEAL">
    <div className="grow" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 36 }}>
      <p className="claim" style={{ maxWidth: 1400 }}>
        Everything you just watched was <em>queries against a knowledge graph.</em>
      </p>
      <Frag at={1}>
        <RecurringLine className="lead recurring" />
      </Frag>
    </div>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// 12:00 – 15:00 · ARCHITECTURE
// ═══════════════════════════════════════════════════════════════════

const CE_GROUPS = [
  {
    key: "understand", title: "Understand", sub: "rules and meaning",
    layers: [
      { n: 1, t: "Business processes & organization", d: "who is accountable, who signs", demo: "7 Approve" },
      { n: 2, t: "Domain ontology", d: "what “exposure” means", demo: "1–2 Interpret" },
    ],
  },
  {
    key: "connect", title: "Connect", sub: "what's usable, where, how",
    layers: [
      { n: 3, t: "Data products", d: "13 capabilities answer concepts", demo: "3 Select" },
      { n: 4, t: "Physical systems", d: "7 MCP servers, the services behind them", demo: "3 Select" },
      { n: 5, t: "Tools & integration", d: "real tools/call, per capability", demo: "5 Retrieve" },
    ],
  },
  {
    key: "learn", title: "Learn", sub: "gets better with use",
    layers: [{ n: 6, t: "Runtime knowledge", d: "question, evidence, decision, approver", demo: "8 Remember" }],
  },
];
const SixLayerSlide = () => {
  const step = useStep();
  const focus = step === 0 ? null : CE_GROUPS[step - 1].key;
  return (
    <Slide kicker="WHAT RAN, LAYER BY LAYER" className="wide">
      <h2>Six layers, one set of guardrails.</h2>
      <div className="kl-row">
        <div className="ce-stack">
          {CE_GROUPS.map((g) => (
            <div key={g.key} className={`ce-group ${g.key}`} data-dim={focus && focus !== g.key ? "true" : "false"}>
              <div className="ce-bracket">
                {g.title}
                <span>{g.sub}</span>
              </div>
              <div className="ce-layers">
                {g.layers.map((l) => (
                  <div key={l.n} className="ce-layer">
                    <span className="n">{l.n}</span>
                    <span className="t">{l.t}</span>
                    <span className="d">{l.d}</span>
                    <span className="demo">{l.demo}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="ce-guard">Guardrails · 5 policies, evaluated before retrieval · step 4</div>
        </div>
        <div className="ce-side">
          <p className="lead" style={{ fontSize: 28 }}>
            The six layers of <strong>Neo4j Context Engine</strong>, and the
            demo step each one drove. The demo is a small hand-built slice of
            each; the product is in private preview.
          </p>
          <p className="small muted">
            One graph holds all six, so a question can cross them in a single
            query: concept → capability → server → policy → owner.
          </p>
        </div>
      </div>
    </Slide>
  );
};

const ROUTE_CYPHER = `
// approval routing, simplified from ekl/core.mjs
MATCH (:Entity {key: 'ACC-4471'})<-[:ACCOUNTABLE_FOR]-(r:Role)
MATCH line = (r)-[:REPORTS_TO*0..]->(up:Role)
MATCH (up)-[f:FILLED_BY]->(p:Person)
WHERE f.validTo IS NULL
  AND up.approval_limit_usd >= $impact
RETURN up.title, p.name
ORDER BY length(line) LIMIT 1
`;
const OrgSlide = () => (
  <Slide kicker="LAYER 1 · OPERATING STRUCTURE" className="wide">
    <h2>Model roles, not people.</h2>
    <div className="row" style={{ gap: 48, alignItems: "flex-start" }}>
      <div className="route">
        <div className="route-node entity">Acme Corp · ACC-4471</div>
        <div className="route-edge">ACCOUNTABLE_FOR</div>
        <div className="route-node role">
          <b>Strategic Account Executive</b>
          <span>Kira Brennan · limit $250K · <i>escalate</i></span>
        </div>
        <div className="route-edge">REPORTS_TO</div>
        <div className="route-node role signs">
          <b>Head of Strategic Accounts</b>
          <span>Jeremy Adams · in role 21 days · limit $5M · <i>✓ signs</i></span>
          <span className="ghost">Marcus Feld · FILLED_BY ended 24 days ago · departed</span>
        </div>
        <div className="route-edge">REPORTS_TO</div>
        <div className="route-node role dim">
          <b>VP Customer Success</b>
          <span>Dana Whitfield · limit $25M</span>
        </div>
      </div>
      <div className="col" style={{ gap: 16 }}>
        <ul className="org-points">
          <li><strong>Time-aware.</strong> <code>FILLED_BY</code> carries <code>validFrom</code> / <code>validTo</code>, so "who signs?" has an answer for any date.</li>
          <li><strong>A mapping, not a mirror.</strong> Titles, reporting lines and tenure sync from Workday. Compensation never crosses over.</li>
          <li><strong>Provenance at write time.</strong> Every tenure edge says where it came from and when.</li>
        </ul>
        <Code title="who signs · Cypher" small>{ROUTE_CYPHER}</Code>
      </div>
    </div>
    <p className="tiny muted" style={{ marginTop: "auto" }}>
      Workday was never called (policy P-PII-02 denies it), yet the layer knew
      who signs. Model after Morgan Sénéchal, <em>The Enterprise Knowledge
      Layer</em> series, Neo4j, 2026.
    </p>
  </Slide>
);

const PILLARS = [
  {
    k: "Explainable",
    v: "Every finding names the calls it came from. ekl_explain replays any decision: concepts, systems, policies, approver.",
  },
  {
    k: "Observable",
    v: "The decision trace is a side effect of writing the decision down. No separate tracing tool to keep in sync.",
  },
  {
    k: "Governable",
    v: "Policy runs before retrieval, at the capability: P-LEGAL-07 denies one Salesforce tool, not Salesforce. Denials are recorded too.",
  },
  {
    k: "Interoperable",
    v: "MCP is still the execution fabric. Any model, framework or vendor, because the layer is itself an MCP server.",
  },
];
const ProductionSlide = () => (
  <Slide kicker="PRODUCTION-READY MEANS">
    <h2>More explainable, observable and governable than tool-calling alone.</h2>
    <div className="grow vcenter">
    <div className="row tight pillars4">
      {PILLARS.map((p) => (
        <div key={p.k} className="card compact st">
          <h3>{p.k}</h3>
          <p>{p.v}</p>
        </div>
      ))}
    </div>
    <p className="small muted">
      An auditor can ask what the agent was <em>refused</em>. A tool-calling
      agent can't answer that; this one wrote it down.
    </p>
    </div>
  </Slide>
);

const FACADE = [
  {
    k: "Definition",
    facade: "“Exposure” is frozen in tool code. Legal changes the definition upstream; the code still has last quarter's.",
    layer: "A named concept with an owner. Change it once, every agent follows.",
  },
  {
    k: "Policy",
    facade: "The server holds the privileged credentials. A policy change only counts once someone remembers to edit the tool.",
    layer: "Enforced per capability, per requester, before the call. Denials are recorded.",
  },
  {
    k: "What must be fixed",
    facade: "Steps that can't vary and steps that can are tangled together in one function.",
    layer: "Entity resolution, policy and approval routing run deterministically. The model works inside them.",
  },
  {
    k: "Next question",
    facade: "“Which accounts depend on payments-gateway?” is another tool, more joins, another copy of the policy.",
    layer: "A new question over concepts that already exist. $9.1M blast radius, no new tool.",
  },
];
const FacadeSlide = () => (
  <Slide kicker="THE OBVIOUS FIX" className="wide">
    <h2>Why not wrap it: <code>assess_exposure_to_customer</code>?</h2>
    <div className="grow vcenter">
      <div className="col" style={{ gap: 10 }}>
        <div className="tool-row" style={{ gridTemplateColumns: "250px 1fr 1fr", borderBottom: "2px solid var(--fg-border)" }}>
          <span />
          <strong>A facade: the logic lives in code</strong>
          <strong>A knowledge layer: the logic lives in the graph</strong>
        </div>
        {FACADE.map((r) => (
          <div key={r.k} className="tool-row" style={{ gridTemplateColumns: "250px 1fr 1fr" }}>
            <code>{r.k}</code>
            <span>{r.facade}</span>
            <span>{r.layer}</span>
          </div>
        ))}
      </div>
      <p className="lead" style={{ fontSize: 28 }}>
        For two stable questions, build the facade. Otherwise the agent needs
        guidance that stays in sync with the business, and enforcement of what
        it may call. <code>ekl_plan</code> is the same one tool, derived rather
        than hardcoded.
      </p>
    </div>
  </Slide>
);

const MCP_JSON = `
// .mcp.json
{
  "mcpServers": {
    "enterprise-knowledge-layer": {
      "command": "node",
      "args": ["ekl/server.mjs"]
    },
    "salesforce": { "command": "node", "args": [ … ] },
    "sap":        { "command": "node", "args": [ … ] }
    // … five more enterprise systems
  }
}
`;
const EKL_TOOLS = [
  { t: "ekl_plan", v: "Call first. Which servers and tools, which to skip, and why." },
  { t: "ekl_recall", v: "What has the organization already decided?" },
  { t: "ekl_record_decision", v: "Write the answer back. Returns APPROVAL_REQUIRED, with the role to route to." },
  { t: "ekl_explain", v: "Replay a decision's provenance." },
  { t: "ekl_accountable", v: "Who answers for a customer or service, today or on any date." },
];
const ServerSlide = () => (
  <Slide kicker="NO FRAMEWORK, NO SDK" className="wide">
    <h2>The knowledge layer is just another MCP server.</h2>
    <div className="grow vcenter">
    <div className="row tight" style={{ alignItems: "flex-start", gap: 32 }}>
      <div style={{ flex: "0 0 640px" }}>
        <Code title="add one server" small mark="enterprise-knowledge-layer">{MCP_JSON}</Code>
      </div>
      <div className="col" style={{ gap: 10 }}>
        {EKL_TOOLS.map((x) => (
          <div key={x.t} className="tool-row">
            <code>{x.t}</code>
            <span>{x.v}</span>
          </div>
        ))}
      </div>
    </div>
    <p className="lead" style={{ fontSize: 28 }}>
      An agent gains an ontology, a policy engine and an organizational memory
      by adding one entry to its config.
    </p>
    </div>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// 15:00 – 18:00 · DEMO 3: TOMORROW'S AGENT
// ═══════════════════════════════════════════════════════════════════

const SCORE = [
  { k: "MCP servers contacted", naive: "7 of 7", ekl: "5 of 7", renew: "2 of 7" },
  { k: "tools/call round trips", naive: "19", ekl: "11", renew: "3 + 9 from memory" },
  { k: "Payload", naive: "6.4 KB raw, nothing relating it", ekl: "4.7 KB raw, joined into findings", renew: "1.0 KB" },
  { k: "Policy enforced", naive: "none", ekl: "1 denied · 3 redacted · 1 approval", renew: "inherited" },
  { k: "Privileged data retrieved", naive: "yes, twice", ekl: "no, denied before the call", renew: "no" },
  { k: "Left for the next agent", naive: "nothing", ekl: "question, evidence, verdict, approver", renew: "reuses all of it" },
];
const RenewSlide = () => (
  <Slide kicker="DEMO 3 · THE NEXT MORNING" className="wide">
    <h2>“Should we renew Acme Corp?”</h2>
    <p className="lead" style={{ fontSize: 30, marginTop: -8 }}>
      A different agent, maybe a different framework, a different question.
    </p>
    <Frag at={1}>
      <table className="ce-map score-table">
        <thead>
          <tr><th></th><th>Demo 1 · fan-out</th><th>Demo 2 · layer</th><th>Demo 3 · next morning</th></tr>
        </thead>
        <tbody>
          {SCORE.map((r) => (
            <tr key={r.k}>
              <td>{r.k}</td>
              <td className="bad">{r.naive}</td>
              <td>{r.ekl}</td>
              <td className="mem">{r.renew}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frag>
    <Frag at={2}>
      <p className="claim" style={{ fontSize: 38 }}>
        It didn't start from zero. It inherited the organization's memory,{" "}
        <em>including the human signature.</em>
      </p>
    </Frag>
    <p className="tiny muted">
      Only financial data, with its 90-second freshness policy, went back over
      the wire. Everything else was still fresh.
    </p>
    <p className="tiny muted demo-cue">npm run renew</p>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// 18:00 – 20:00 · CLOSE
// ═══════════════════════════════════════════════════════════════════

const ShiftSlide = () => (
  <Slide kicker="WHERE THIS GOES">
    <div className="grow vcenter">
    <div className="shift">
      <p className="shift-label">Most diagrams today</p>
      <div className="shift-row">
        <span>LLM</span><i>→</i><span>MCP</span><i>→</i><span>Tools</span>
      </div>
      <Frag at={1}>
        <p className="shift-label">Next</p>
        <div className="shift-row next">
          <span>Agent</span><i>→</i><span className="ekl">Enterprise Knowledge Layer</span><i>→</i><span>MCP</span><i>→</i><span>Enterprise systems</span>
        </div>
      </Frag>
    </div>
    <Frag at={2}>
      <p className="claim" style={{ fontSize: 44 }}>
        Protocol interoperability is half the problem. <em>Enterprise
        understanding is the other half.</em>
      </p>
    </Frag>
    </div>
  </Slide>
);

const ClosingSlide = () => (
  <Slide tone="teal" blobs={false} kicker="THE LESSON">
    <div className="grow" style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 34 }}>
      <p className="claim" style={{ fontSize: 76 }}>
        MCP is the fabric.
        <br />
        <em>The graph is the map.</em>
      </p>
      <RecurringLine className="lead recurring" />
      <p className="small" style={{ fontSize: 24, opacity: 0.85 }}>
        Neo4j Context Engine is in private preview. Design partners:
        neo4j.com/product/context-engine
      </p>
    </div>
  </Slide>
);

const REFS: { href: string; label: string; desc: string }[] = [
  {
    href: "https://neo4j.com/blog/agentic-ai/enterprise-knowledge-layer/",
    label: "neo4j.com/blog/agentic-ai/enterprise-knowledge-layer",
    desc: "Jesús Barrasa: the Enterprise Knowledge Layer.",
  },
  {
    href: "https://neo4j.com/blog/genai/the-enterprise-knowledge-layer-operating-structure/",
    label: "neo4j.com/blog/genai/the-enterprise-knowledge-layer-operating-structure",
    desc: "Morgan Sénéchal: building the layer, starting with who is accountable.",
  },
  {
    href: "https://github.com/msenechal/enterprise-knowledge-layer-series",
    label: "github.com/msenechal/enterprise-knowledge-layer-series",
    desc: "The series' graph types, data and queries.",
  },
  {
    href: "https://neo4j.com/blog/news/neo4j-context-engine/",
    label: "neo4j.com/blog/news/neo4j-context-engine",
    desc: "Neo4j Context Engine: the six-layer business ontology for agents.",
  },
  {
    href: "https://neo4j.com/blog/agentic-ai/context-graph-decision-traces/",
    label: "neo4j.com/blog/agentic-ai/context-graph-decision-traces",
    desc: "Decision traces and the context graph.",
  },
  {
    href: "https://neo4j.com/docs/mcp/current/",
    label: "neo4j.com/docs/mcp",
    desc: "The official Neo4j MCP server.",
  },
  {
    href: "https://neo4j.com/labs/agent-memory/",
    label: "neo4j.com/labs/agent-memory",
    desc: "Short-term, long-term and reasoning memory in one graph.",
  },
];
const NODES_TOPICS = [
  "Knowledge & context layers",
  "Graphs + agents",
  "Agent memory",
  "GraphRAG",
  "Ontology",
];
const NODES_TIMES = [
  { r: "Asia Pacific", t: "02:00 UTC" },
  { r: "Europe", t: "10:00 UTC" },
  { r: "Americas", t: "18:00 UTC" },
];
const ThanksSlide = () => (
  <Slide kicker="THANK YOU · NEXT STEP" className="wide thanks-slide">
    <h2>NODES 2026: 24 Hours of Graphs &amp; AI</h2>
    <div className="nodes-box">
      <div className="nodes-main">
        <span className="nodes-tag">KEYNOTE · NOV 12 · FREE AND ONLINE</span>
        <b>Fireside chat: Andrew Ng and Emil Eifrém</b>
        <p>
          What's next in AI engineering: the new approaches to engineering,
          context and data that complex agentic systems need.
        </p>
        <div className="nodes-times">
          {NODES_TIMES.map((x) => (
            <span key={x.r}><i>{x.r}</i> {x.t}</span>
          ))}
        </div>
      </div>
      <div className="nodes-qr">
        <img src={nodesQr} alt="QR code for neo4j.com/nodes, NODES 2026 registration" />
        <span>Register: neo4j.com/nodes</span>
      </div>
    </div>
    <div className="nodes-topics">
      <span className="lead-in">We'll cover</span>
      {NODES_TOPICS.map((x) => <span key={x} className="chip">{x}</span>)}
      <span className="chip more">and more</span>
    </div>
    <p className="small muted">
      Jeremy Adams · jeremy.adams@neo4j.com · Context Engine (private preview): neo4j.com/product/context-engine
    </p>
  </Slide>
);


const FurtherReadingSlide = () => (
  <Slide kicker="FURTHER READING">
    <h2>Thank you</h2>
    <div className="refs">
      {REFS.map((r) => (
        <div key={r.href}>
          <a href={r.href} target="_blank" rel="noreferrer">{r.label}</a>
          <div className="desc">{r.desc}</div>
        </div>
      ))}
    </div>
    <p className="small muted" style={{ marginTop: 10 }}>
      Jeremy Adams · jeremy.adams@neo4j.com
    </p>
  </Slide>
);

// ═══════════════════════════════════════════════════════════════════
// BACKUP · for Q&A
// ═══════════════════════════════════════════════════════════════════

const GraphRagSlide = () => (
  <Slide kicker="BACKUP · GRAPHRAG, CONTEXT NOT CHUNKS">
    <h2>Agents using GraphRAG vs. vector-only RAG</h2>
    <div className="score-row big">
      <div className="good"><b>80%</b><span>more truthful</span></div>
      <div className="good"><b>2×</b><span>more complex questions answered</span></div>
      <div><b>↓</b><span>fewer hallucinations</span></div>
      <div><b>↓</b><span>tokens per answer</span></div>
    </div>
    <p className="small muted" style={{ marginTop: "auto" }}>
      UK National Innovation Centre for Data, MoNaCo benchmark; Neo4j-sponsored,
      independently run. neo4j.com/blog/agentic-ai/study-graphrag-ai-agents-80-percent-more-truthful
    </p>
  </Slide>
);

const VacancySlide = () => (
  <Slide kicker="BACKUP · ASK IT 22 DAYS AGO">
    <h2>The same route, on a day the role was empty.</h2>
    <div className="row" style={{ alignItems: "flex-start" }}>
      <Code title="queries.cypher · bonus" small>{`
WITH date() - duration({days: 22}) AS day
MATCH (start:Role)-[:ACCOUNTABLE_FOR]->(:Entity {key: 'ACC-4471'})
MATCH (start)-[:REPORTS_TO*0..6]->(r:Role)
OPTIONAL MATCH (r)-[f:FILLED_BY]->(p:Person)
WHERE f.validFrom <= day
  AND (f.validTo IS NULL OR f.validTo >= day)
RETURN r.title, coalesce(p.name, 'VACANT')
`}</Code>
      <div className="col">
        <p className="lead" style={{ fontSize: 30 }}>
          Marcus Feld left on day −24; his successor started on day −21. In
          between, Head of Strategic Accounts was <em>vacant</em>, and a vacant
          role can't sign.
        </p>
        <p className="small muted">
          The router escalates past it to the VP Customer Success. An org chart
          on a slide would have routed to someone who'd already gone.
        </p>
      </div>
    </div>
  </Slide>
);

export const slides: SlideDef[] = [
  // 0:00 – 4:00 · the problem: the interface, what's underneath, what's left to the agent
  { render: () => <TitleSlide /> },
  { steps: 1, render: () => <PromiseSlide /> },
  { steps: 1, render: () => <WindowSlide /> },
  { render: () => <QuestionSlide /> },
  { steps: 1, render: () => <FanOutSlide /> },
  { steps: 1, render: () => <TwoWaysSlide /> },
  { steps: 3, render: () => <DecidesSlide /> },
  // 4:00 – 6:00 · demo 1, then a 20-second aside: the real catalog is 500 tools
  { steps: 1, render: () => <DemoNaiveSlide /> },
  { steps: 1, render: () => <WorseSlide /> },
  // 6:00 – 7:30 · the facade objection, "exposure is not a field", then the missing layer
  { render: () => <FacadeSlide /> },
  { steps: 2, render: () => <NotAFieldSlide /> },
  { steps: 1, render: () => <LayerSlide /> },
  // 7:30 – 11:30 · demo 2
  { steps: 1, render: () => <DemoEklSlide /> },
  { steps: 2, render: () => <FindingsSlide /> },
  // 11:30 – 12:00 · the reveal (20-minute cut: no Neo4j Browser, no context-graph view)
  { steps: 1, render: () => <RevealSlide /> },
  // 12:00 – 15:00 · architecture
  { steps: 3, render: () => <SixLayerSlide /> },
  { render: () => <ServerSlide /> },
  // 15:00 – 18:00 · demo 3
  { steps: 2, render: () => <RenewSlide /> },
  // 18:00 – 20:00 · close
  { steps: 2, render: () => <ShiftSlide /> },
  { render: () => <ClosingSlide /> },
  { render: () => <ThanksSlide /> },
  // Backup
  // Cut for the 20-minute slot. Original order: Org, ContextGraph, Production,
  // between SixLayerSlide and ServerSlide.
  { render: () => <OrgSlide /> },
  { steps: 1, render: () => <ContextGraphSlide /> },
  { render: () => <ProductionSlide /> },
  { render: () => <FurtherReadingSlide /> },
  { render: () => <VacancySlide /> },
  { render: () => <GraphRagSlide /> },
  { render: () => <KnowledgeLayerSlide /> },
  { steps: 1, render: () => <AgentProblemSlide /> },
  { render: () => <LoopVsPlanSlide /> },
  { steps: 2, render: () => <DeterministicSlide /> },
  { steps: 1, render: () => <DemoCompileSlide /> },
  { render: () => <DemoCodeSlide /> },
  { steps: 2, render: () => <DemoEdgeSlide /> },
  { render: () => <DemoGroundSlide /> },
];
