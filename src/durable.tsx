/**
 * Durable Agents Hack Day: Agents That Won't Quit (San Francisco, Fri 11 Dec 2026).
 * Hosted by HackerSquad with Diagrid, Nasiko, Relate by Neo4j and CrewAI.
 *
 * A sub-10-minute sponsor talk: Neo4j + Cypher in one slide, where graphs show
 * up in AI, what Relate is, and how the hackathon starter
 * (github.com/jpadams/durable-agents-starter-repo) uses it with CrewAI,
 * Diagrid and Nasiko. Adapted from the re:Invent deck (src/reinvent.tsx),
 * with the cloud-vendor material removed.
 *
 * Facts: Relate slides as in the re:Invent deck (relatedb.ai docs, relate
 * 1.4.0). Starter numbers come from data/orbital.rl (relate-db 1.5.0, counted
 * 11 Dec 2026): 108 nodes, 345 relationships, 3.5 MB, 8 tools. The Cypher on
 * the Neo4j slide was run against orbital.rl and returned the rows shown.
 * The crash-recovery flow was verified on Nasiko Free with v0.4.3 of the
 * starter (BUILD_NOTES item 16).
 */
import type { ReactNode } from "react";
import type { SlideDef } from "./deck";
import { Frag, useStep } from "./deck";
import { Code } from "./ui";
import { Logo } from "./brand/Blobs";
import relateUrl from "./assets/relate-mascot.svg";
import qrRelate from "./assets/qr/relatedb.svg";
import qrGa from "./assets/qr/ga-relate.svg";
import qrGaPy from "./assets/qr/ga-relate-python.svg";
import qrStarter from "./assets/qr/durable-starter.svg";
import "./reinvent.css";
import "./durable.css";

const FOOTER = "Durable Agents Hack Day · San Francisco · Dec 11, 2026";

const C = {
  relate: "#8fe3e8",
  relate2: "#8fcb62",
  agent: "#f7b955",
  dbms: "#a5b4fc",
  muted: "#9aa6bb",
  dim: "#67748c",
  line: "#2a3752",
  panel: "#131c2f",
  bg: "#0c1322",
};

// ── Shell ────────────────────────────────────────────────────────────
const RvSlide = ({
  kicker,
  className,
  children,
}: {
  kicker?: string;
  className?: string;
  children: ReactNode;
}) => (
  <section className={`slide rv on-dark ${className ?? ""}`}>
    {kicker ? <div className="kicker">{kicker}</div> : null}
    <div className="slide-body">{children}</div>
    <div className="footer">
      <span className="footer-brand">
        <Logo height={18} />
      </span>
      <span>{FOOTER}</span>
    </div>
  </section>
);

// ── SVG helpers ──────────────────────────────────────────────────────
const Markers = ({ id }: { id: string }) => (
  <defs>
    {Object.entries(C).map(([k, v]) => (
      <marker
        key={k}
        id={`${id}-${k}`}
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0 L10 5 L0 10 z" fill={v} />
      </marker>
    ))}
  </defs>
);

const Box = ({
  x, y, w, h, stroke, fill = C.panel, title, sub, sub2, titleFill = "#eef2f8", dash, center = true,
}: {
  x: number; y: number; w: number; h: number; stroke: string; fill?: string;
  title: string; sub?: string; sub2?: string; titleFill?: string; dash?: string; center?: boolean;
}) => {
  const lines = 1 + (sub ? 1 : 0) + (sub2 ? 1 : 0);
  const top = y + h / 2 - ((lines - 1) * 24) / 2 + 7;
  const tx = center ? x + w / 2 : x + 22;
  const anchor = center ? "middle" : "start";
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={fill} stroke={stroke} strokeWidth={2} strokeDasharray={dash} />
      <text x={tx} y={top} textAnchor={anchor} className="t-title" style={{ fill: titleFill }}>{title}</text>
      {sub ? <text x={tx} y={top + 26} textAnchor={anchor} className="t-sub">{sub}</text> : null}
      {sub2 ? <text x={tx} y={top + 50} textAnchor={anchor} className="t-sub">{sub2}</text> : null}
    </g>
  );
};

const Arrow = ({
  id, x1, y1, x2, y2, color, dash, both,
}: {
  id: string; x1: number; y1: number; x2: number; y2: number; color: keyof typeof C; dash?: string; both?: boolean;
}) => (
  <line
    x1={x1} y1={y1} x2={x2} y2={y2}
    stroke={C[color]} strokeWidth={2.5} strokeDasharray={dash}
    markerEnd={`url(#${id}-${color})`}
    markerStart={both ? `url(#${id}-${color})` : undefined}
  />
);

const Cylinder = ({
  x, y, w, h, stroke, fill = C.panel, ry = 14,
}: {
  x: number; y: number; w: number; h: number; stroke: string; fill?: string; ry?: number;
}) => (
  <g>
    <path
      d={`M${x} ${y + ry} a${w / 2} ${ry} 0 0 0 ${w} 0 v${h - 2 * ry} a${w / 2} ${ry} 0 0 1 ${-w} 0 Z`}
      fill={fill} stroke={stroke} strokeWidth={2}
    />
    <ellipse cx={x + w / 2} cy={y + ry} rx={w / 2} ry={ry} fill={fill} stroke={stroke} strokeWidth={2} />
  </g>
);

/** SVG group revealed at a fragment step. */
const G = ({ at, children }: { at: number; children: ReactNode }) => {
  const step = useStep();
  return <g className="frag-g" data-hidden={step < at}>{children}</g>;
};

const halo = { paintOrder: "stroke", stroke: C.panel, strokeWidth: 6 } as React.CSSProperties;

// ═══════════════════════════════════════════════════════════════════
// 1. Title
// ═══════════════════════════════════════════════════════════════════
const TitleSlide = () => (
  <section className="slide rv rv-title dv-title on-dark">
    <div className="rv-glow" />
    <div className="rv-event">
      <span>Durable Agents Hack Day · <b>Agents That Won't Quit</b></span>
      <span>San Francisco · Dec 11, 2026</span>
    </div>
    <div className="rv-hero">
      <img className="mascot" src={relateUrl} alt="Relate" />
    </div>
    <h1>
      Graphs for agents that won't quit
      <span className="dv-sub">Relate by Neo4j, with CrewAI, Diagrid and Nasiko</span>
    </h1>
    <div className="rv-bar">
      <div>
        <div className="who">Jeremy Adams</div>
        <div className="where">relatedb.ai</div>
      </div>
      <Logo height={34} />
    </div>
  </section>
);

// ═══════════════════════════════════════════════════════════════════
// 2. Neo4j + Cypher in one slide (the Orbital Pizza graph from the starter)
// ═══════════════════════════════════════════════════════════════════
type PN = { k: string; x: number; y: number; name: string; label: string; c: string };
const PG_NODES: PN[] = [
  { k: "redis", x: 120, y: 330, name: "redis-sessions", label: "Service", c: C.relate },
  { k: "promo", x: 360, y: 330, name: "promo-engine", label: "Service", c: C.relate },
  { k: "checkout", x: 600, y: 330, name: "checkout-api", label: "Service", c: C.relate },
  { k: "crust", x: 480, y: 120, name: "Crust", label: "Team", c: C.relate2 },
  { k: "ada", x: 760, y: 120, name: "Ada Okafor", label: "Person", c: C.agent },
  { k: "inc", x: 120, y: 120, name: "INC-103", label: "Incident", c: C.dbms },
];
const PG_EDGES: { a: string; b: string; t: string; hot?: boolean }[] = [
  { a: "promo", b: "redis", t: "DEPENDS_ON", hot: true },
  { a: "checkout", b: "promo", t: "DEPENDS_ON", hot: true },
  { a: "promo", b: "crust", t: "OWNED_BY", hot: true },
  { a: "checkout", b: "crust", t: "OWNED_BY" },
  { a: "ada", b: "crust", t: "ON_CALL_FOR", hot: true },
  { a: "inc", b: "redis", t: "ROOT_CAUSE" },
];
const PR = 54;

const PizzaGraph = ({ hot }: { hot: boolean }) => {
  const id = "pg";
  const by = Object.fromEntries(PG_NODES.map((n) => [n.k, n]));
  const hotNodes = new Set(["redis", "promo", "crust", "ada"]);
  return (
    <svg viewBox="0 0 880 440" style={{ width: "100%", height: "100%" }}>
      <Markers id={id} />
      {PG_EDGES.map((e) => {
        const A = by[e.a], B = by[e.b];
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
        const ux = dx / d, uy = dy / d;
        const x1 = A.x + ux * PR, y1 = A.y + uy * PR;
        const x2 = B.x - ux * (PR + 5), y2 = B.y - uy * (PR + 5);
        const on = hot && e.hot;
        return (
          <g key={`${e.a}-${e.b}`} className="dv-fade" data-dim={hot && !e.hot}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? C.relate : C.dim} strokeWidth={on ? 3.5 : 2.2}
              markerEnd={`url(#${id}-${on ? "relate" : "dim"})`} />
            <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8} textAnchor="middle" className="t-edge"
              style={{ ...halo, stroke: C.bg, fontSize: 14, fill: on ? C.relate : C.muted }}>{e.t}</text>
          </g>
        );
      })}
      {PG_NODES.map((n) => (
        <g key={n.k} className="dv-fade" data-dim={hot && !hotNodes.has(n.k)}>
          <circle cx={n.x} cy={n.y} r={PR} fill={C.panel} stroke={n.c} strokeWidth={hot && hotNodes.has(n.k) ? 4 : 2.5} />
          <text x={n.x} y={n.y + 6} textAnchor="middle" style={{ fontSize: n.name.length > 11 ? 14 : 17, fontWeight: 600, fill: "#eef2f8" }}>{n.name}</text>
          <text x={n.x} y={n.y < 200 ? n.y - PR - 14 : n.y + PR + 26} textAnchor="middle" className="t-mono" style={{ fontSize: 15, fill: n.c }}>:{n.label}</text>
        </g>
      ))}
    </svg>
  );
};

const CYPHER = `
MATCH (:Service {name: 'redis-sessions'})
      <-[:DEPENDS_ON*1..3]-(s:Service)
      -[:OWNED_BY]->(t:Team)
      <-[:ON_CALL_FOR]-(p:Person)
RETURN DISTINCT s.name, t.name, p.name
`;
const ROWS = [
  ["auth-svc", "Platform", "Gus Thorne"],
  ["checkout-api", "Crust", "Ada Okafor"],
  ["promo-engine", "Crust", "Ada Okafor"],
  ["storefront-web", "Web", "Ivan Petrov"],
];

const CypherSlide = () => {
  const step = useStep();
  return (
    <RvSlide kicker="NEO4J IN ONE SLIDE" className="wide">
      <h2>Draw it as circles and arrows. Then type the picture.</h2>
      <div className="row" style={{ gap: 40, flex: 1, minHeight: 0 }}>
        <div className="col" style={{ flex: 1.05, gap: 16, justifyContent: "center" }}>
          <PizzaGraph hot={step >= 1} />
          <div className="dv-legend">
            <span><b className="n">( )</b>nodes</span>
            <span><b className="l">:Label</b>kinds</span>
            <span><b className="r">-[:TYPE]-&gt;</b>relationships</span>
            <span><b className="p">{"{ }"}</b>properties</span>
          </div>
        </div>
        <div className="col" style={{ flex: 1, gap: 18, justifyContent: "center" }}>
          <Code title="Cypher: who gets paged if redis-sessions fails?">{CYPHER}</Code>
          <Frag at={1}>
            <table className="dv-rows">
              <thead><tr><th>service</th><th>team</th><th>on call</th></tr></thead>
              <tbody>{ROWS.map((r) => <tr key={r[0]}>{r.map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody>
            </table>
          </Frag>
        </div>
      </div>
      <p className="rv-caption">A join per hop in SQL. <strong>One pattern in Cypher</strong>, however many hops.</p>
    </RvSlide>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 3. Where graphs show up in AI
// ═══════════════════════════════════════════════════════════════════
const USES = [
  {
    h: "Knowledge graph",
    p: "Explicit entities and relationships from your data: inspectable, and they keep their provenance.",
    pat: "(:Service)-[:OWNED_BY]->(:Team)\n(:Incident)-[:ROOT_CAUSE]->(:Service)",
    ex: "Starter: services, teams, on-call, incidents, runbooks",
  },
  {
    h: "GraphRAG",
    p: "Vector or full-text search finds where to start. The graph supplies the context: who, what's connected, how many.",
    pat: "search → (:Chunk)-[:MENTIONS]->(e)\n(e)-[*1..2]-(context) → prompt",
    ex: "Starter: search_knowledge, then blast_radius",
  },
  {
    h: "Graph memory",
    p: "What the agent saw and did, linked to the entities it touched, so recall follows relationships, not just similarity.",
    pat: "(:Thread)-[:ASKED]->(:Question)\n(:Question)-[:CITED]->(:Chunk)",
    ex: "Hack idea: a second, writable .rl per agent",
  },
];
const ALSO = [
  { h: "Context graphs", p: "Conversation, knowledge and decision traces in one graph: the why behind each answer." },
  { h: "Ontology", p: "The domain model: the types, the relationships allowed between them, the business rules." },
  { h: "Semantic layer", p: "Business terms mapped onto the data underneath, so agents ask in your vocabulary." },
];

const UsesSlide = () => (
  <RvSlide kicker="GRAPHS + AI" className="wide">
    <h2>Where graphs show up in AI</h2>
    <div className="dv-uses">
      {USES.map((u, i) => (
        <div className="rv-card dv-use" key={u.h}>
          <span className="n">{i + 1}</span>
          <h3>{u.h}</h3>
          <p>{u.p}</p>
          <pre className="dv-pat">{u.pat}</pre>
          <div className="ex">{u.ex}</div>
        </div>
      ))}
    </div>
    <Frag at={1}>
      <div className="dv-also">
        <span className="tag">Also on the map</span>
        {ALSO.map((a) => (
          <div key={a.h}>
            <h4>{a.h}</h4>
            <p>{a.p}</p>
          </div>
        ))}
      </div>
    </Frag>
  </RvSlide>
);

// ═══════════════════════════════════════════════════════════════════
// 4. Relate vs a graph DBMS
// ═══════════════════════════════════════════════════════════════════
const EmbeddedArt = () => {
  const id = "emb";
  return (
    <svg viewBox="0 0 660 296">
      <Markers id={id} />
      <rect x={10} y={10} width={640} height={176} rx={18} fill="rgba(143,227,232,0.04)" stroke={C.relate} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="7 7" />
      <text x={32} y={40} className="t-label relate">your process</text>
      <Box x={34} y={60} w={232} h={104} stroke={C.agent} title="your agent" sub="tools, app code" titleFill={C.agent} />
      <Arrow id={id} x1={268} y1={112} x2={384} y2={112} color="relate" />
      <text x={326} y={100} textAnchor="middle" className="t-edge">Cypher</text>
      <text x={326} y={136} textAnchor="middle" className="t-edge">fn call</text>
      <Box x={386} y={60} w={240} h={104} stroke={C.relate} fill="rgba(143,227,232,0.10)" title="relate engine" sub="graph in memory" titleFill={C.relate} />
      <Arrow id={id} x1={506} y1={166} x2={506} y2={212} color="relate" />
      <Cylinder x={420} y={214} w={172} h={74} stroke={C.relate} />
      <text x={506} y={266} textAnchor="middle" className="t-mono" style={{ fontSize: 15, fill: C.relate }}>orbital.rl</text>
      <text x={34} y={240} className="t-sub">No network hop.</text>
      <text x={34} y={266} className="t-sub">No server to run.</text>
    </svg>
  );
};

const ServerArt = () => {
  const id = "srv";
  const apps = [
    { y: 22, t: "web app" },
    { y: 108, t: "agents" },
    { y: 194, t: "analytics" },
  ];
  const dbs = [
    { x: 428, y: 58 },
    { x: 538, y: 58 },
    { x: 483, y: 152 },
  ];
  return (
    <svg viewBox="0 0 660 296">
      <Markers id={id} />
      {apps.map((a) => (
        <g key={a.t}>
          <Box x={14} y={a.y} w={166} h={66} stroke={C.dim} title={a.t} />
          <Arrow id={id} x1={182} y1={a.y + 33} x2={388} y2={146} color="dbms" />
        </g>
      ))}
      <text x={282} y={278} textAnchor="middle" className="t-edge">over the network</text>
      <rect x={392} y={12} width={256} height={270} rx={18} fill="rgba(165,180,252,0.05)" stroke={C.dbms} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="7 7" />
      <text x={412} y={42} className="t-label dbms">cluster</text>
      <line x1={512} y1={96} x2={538} y2={96} stroke={C.dbms} strokeDasharray="4 5" strokeWidth={2} />
      <line x1={470} y1={134} x2={500} y2={152} stroke={C.dbms} strokeDasharray="4 5" strokeWidth={2} />
      <line x1={580} y1={134} x2={550} y2={152} stroke={C.dbms} strokeDasharray="4 5" strokeWidth={2} />
      {dbs.map((d, i) => (
        <Cylinder key={i} x={d.x} y={d.y} w={84} h={76} stroke={C.dbms} ry={11} />
      ))}
      <text x={520} y={264} textAnchor="middle" className="t-sub">replicated servers</text>
    </svg>
  );
};

const ContrastSlide = () => (
  <RvSlide kicker="WHERE RELATE FITS" className="wide">
    <h2>Two shapes of graph database</h2>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, flex: 1, minHeight: 0 }}>
      <div className="rv-panel relate">
        <div className="ph">
          <h3>Relate</h3>
          <span>an embedded graph database</span>
        </div>
        <EmbeddedArt />
        <ul>
          <li>The engine is a library: it runs <strong>inside your process</strong></li>
          <li>The whole graph is <strong>one file</strong> you copy, commit, ship</li>
          <li>Cypher, vector and full-text search, nothing to deploy</li>
        </ul>
      </div>
      <Frag at={1} style={{ display: "flex", flexDirection: "column" }}>
        <div className="rv-panel dbms" style={{ flex: 1 }}>
          <div className="ph">
            <h3>Graph DBMS</h3>
            <span>Neo4j, Aura</span>
          </div>
          <ServerArt />
          <ul>
            <li><strong>Many apps and writers</strong> share one database</li>
            <li>Graphs <strong>bigger than one machine's</strong> memory</li>
            <li>Replicas and failover, users and roles</li>
          </ul>
        </div>
      </Frag>
    </div>
    <Frag at={2}>
      <div className="rv-bridge">
        <span className="tag">Not either/or</span>
        <p>
          <code>relate serve</code> speaks Bolt, HTTP and MCP ·{" "}
          <code>relate pull</code> / <code>push</code> copy subgraphs to and from Neo4j and Aura
        </p>
      </div>
    </Frag>
  </RvSlide>
);

// ═══════════════════════════════════════════════════════════════════
// 5. How Relate is put together
// ═══════════════════════════════════════════════════════════════════
const ArchitectureArt = () => {
  const id = "arch";
  const chips = [
    { x: 480, y: 300, t: "labels, typed rel lists" },
    { x: 724, y: 300, t: "range indexes" },
    { x: 480, y: 360, t: "vector indexes" },
    { x: 724, y: 360, t: "full-text indexes" },
    { x: 480, y: 420, t: "point indexes" },
  ];
  return (
    <svg viewBox="0 0 1460 530" style={{ width: "100%", height: "100%" }}>
      <Markers id={id} />
      {/* Front doors */}
      <text x={0} y={18} className="t-label muted">front doors</text>
      <Box x={0} y={34} w={330} h={116} stroke={C.agent} title="Your app or agent" sub="Python, Node.js, Rust, Java," sub2=".NET, Go, Swift" titleFill={C.agent} />
      <Box x={0} y={170} w={330} h={80} stroke={C.dim} title="relate CLI" sub="one binary" />
      <Box x={0} y={270} w={330} h={80} stroke={C.dim} title="A browser page" sub="WebAssembly build" />
      <Arrow id={id} x1={332} y1={92} x2={428} y2={92} color="relate" />
      <Arrow id={id} x1={332} y1={210} x2={428} y2={210} color="relate" />
      <Arrow id={id} x1={332} y1={310} x2={428} y2={310} color="relate" />

      {/* Engine */}
      <rect x={430} y={34} width={560} height={476} rx={22} fill="rgba(143,227,232,0.05)" stroke={C.relate} strokeWidth={2.5} />
      <text x={460} y={76} className="t-title relate" style={{ fontSize: 28 }}>relate engine</text>
      <text x={460} y={102} className="t-sub">Rust, running inside the process that opened the store</text>
      {["parse", "plan", "execute"].map((t, i) => (
        <g key={t}>
          <rect x={460 + i * 180} y={124} width={140} height={52} rx={26} fill={C.panel} stroke={C.relate} strokeWidth={1.5} />
          <text x={530 + i * 180} y={157} textAnchor="middle" className="t-title" style={{ fontSize: 19 }}>{t}</text>
          {i < 2 ? <Arrow id={id} x1={602 + i * 180} y1={150} x2={638 + i * 180} y2={150} color="relate" /> : null}
        </g>
      ))}
      <Arrow id={id} x1={890} y1={178} x2={890} y2={212} color="relate2" />
      <rect x={460} y={214} width={500} height={272} rx={16} fill="rgba(143,203,98,0.06)" stroke={C.relate2} strokeWidth={2} />
      <text x={480} y={250} className="t-title relate2">whole graph in memory</text>
      <text x={480} y={276} className="t-sub">each commit adds versions; readers see a consistent view</text>
      {chips.map((c) => (
        <g key={c.t}>
          <rect x={c.x} y={c.y} width={224} height={46} rx={10} fill={C.panel} stroke={C.line} strokeWidth={1.5} />
          <text x={c.x + 112} y={c.y + 29} textAnchor="middle" style={{ fontSize: 17 }}>{c.t}</text>
        </g>
      ))}
      <text x={836} y={442} textAnchor="middle" className="t-sub">vector + full-text</text>
      <text x={836} y={464} textAnchor="middle" className="t-sub">serve Cypher SEARCH</text>

      {/* Storage */}
      <G at={1}>
        <text x={1090} y={18} className="t-label muted">durability</text>
        <Arrow id={id} x1={992} y1={124} x2={1088} y2={124} color="relate" />
        <text x={1040} y={112} textAnchor="middle" className="t-edge">commit</text>
        <Box x={1090} y={34} w={370} h={90} stroke={C.relate} title="write-ahead log" sub="every commit, synced first" />
        <Arrow id={id} x1={1275} y1={126} x2={1275} y2={198} color="relate" />
        <text x={1290} y={156} className="t-edge">checkpoint:</text>
        <text x={1290} y={176} className="t-edge">every 300 s, on exit</text>
        <Cylinder x={1110} y={200} w={330} h={156} stroke={C.relate} ry={18} />
        <text x={1275} y={262} textAnchor="middle" className="t-title relate">store</text>
        <text x={1275} y={292} textAnchor="middle" className="t-mono" style={{ fontSize: 15 }}>.rl file · directory · :memory:</text>
        <text x={1275} y={320} textAnchor="middle" className="t-sub">Parquet snapshots</text>
        <Arrow id={id} x1={1108} y1={300} x2={992} y2={300} color="relate" dash="6 6" />
        <text x={1050} y={288} textAnchor="middle" className="t-edge">open:</text>
        <text x={1050} y={324} textAnchor="middle" className="t-edge">load,</text>
        <text x={1050} y={342} textAnchor="middle" className="t-edge">replay</text>
      </G>

      {/* Server + second reader */}
      <G at={2}>
        <Box x={0} y={394} w={330} h={116} stroke={C.dbms} title="Bolt, HTTP, MCP clients" sub="Neo4j tools and drivers," sub2="other agents" titleFill={C.dbms} />
        <Arrow id={id} x1={332} y1={452} x2={428} y2={452} color="dbms" />
        <text x={380} y={440} textAnchor="middle" className="t-edge" style={halo}>relate</text>
        <text x={380} y={476} textAnchor="middle" className="t-edge" style={halo}>serve</text>
        <Box x={1110} y={420} w={330} h={90} stroke={C.dim} dash="6 6" title="another process" sub="--read-only, beside a writer" />
        <line x1={1275} y1={358} x2={1275} y2={418} stroke={C.dim} strokeWidth={2.5} strokeDasharray="3 6" />
        <text x={1290} y={395} className="t-edge">directory store only</text>
      </G>
    </svg>
  );
};

const ArchitectureSlide = () => (
  <RvSlide kicker="HOW RELATE IS PUT TOGETHER" className="wide">
    <h2>One engine, many front doors, one owner</h2>
    <div className="grow" style={{ display: "flex", alignItems: "center" }}>
      <ArchitectureArt />
    </div>
    <p className="rv-caption">
      <strong>One process owns the store.</strong> Disk is for durability; queries never scan it.
    </p>
  </RvSlide>
);

// ═══════════════════════════════════════════════════════════════════
// 6. The hackathon starter
// ═══════════════════════════════════════════════════════════════════
const STARTER_CODE = `
import relate
from crewai.tools import tool

db = relate.Database("data/orbital.rl", read_only=True)

@tool
def blast_radius(service: str, max_hops: int = 3) -> str:
    """What breaks if a service goes down, and who's on call."""
    rows = db.execute("""
      MATCH p = (up:Service)-[:DEPENDS_ON*1..3]->(:Service {id: $id})
      OPTIONAL MATCH (up)-[:OWNED_BY]->(t:Team)<-[:ON_CALL_FOR]-(oc)
      RETURN up.name, length(p), t.name, oc.name""", {"id": ...})
    return json.dumps(rows.data)
`;

type N = { k: string; x: number; y: number; r: number; l: string[]; c: string };
const NODES: N[] = [
  { k: "service", x: 300, y: 230, r: 58, l: ["Service"], c: C.relate },
  { k: "team", x: 548, y: 88, r: 46, l: ["Team"], c: C.relate2 },
  { k: "person", x: 290, y: 56, r: 46, l: ["Person"], c: C.agent },
  { k: "incident", x: 90, y: 176, r: 52, l: ["Incident"], c: C.dbms },
  { k: "runbook", x: 110, y: 404, r: 50, l: ["Runbook"], c: C.muted },
  { k: "document", x: 336, y: 428, r: 52, l: ["Document"], c: C.muted },
  { k: "chunk", x: 566, y: 404, r: 48, l: ["Chunk"], c: C.relate },
];
const EDGES: [string, string, string][] = [
  ["person", "team", "ON_CALL_FOR"],
  ["service", "team", "OWNED_BY"],
  ["person", "incident", "RESPONDED_TO"],
  ["incident", "service", "ROOT_CAUSE"],
  ["incident", "runbook", "USED_RUNBOOK"],
  ["runbook", "service", "APPLIES_TO"],
  ["document", "runbook", "ABOUT"],
  ["document", "chunk", "HAS_CHUNK"],
  ["chunk", "service", "MENTIONS"],
];

const GraphModel = () => {
  const id = "gm";
  const by = Object.fromEntries(NODES.map((n) => [n.k, n]));
  const s = by.service;
  return (
    <svg viewBox="0 0 640 480" style={{ width: "100%", height: "100%" }}>
      <Markers id={id} />
      {EDGES.map(([a, b, t]) => {
        const A = by[a], B = by[b];
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
        const ux = dx / d, uy = dy / d;
        const x1 = A.x + ux * A.r, y1 = A.y + uy * A.r;
        const x2 = B.x - ux * (B.r + 4), y2 = B.y - uy * (B.r + 4);
        return (
          <g key={t}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.dim} strokeWidth={2} markerEnd={`url(#${id}-dim)`} />
            <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 5} textAnchor="middle" className="t-edge" style={{ ...halo, stroke: C.bg, fontSize: 13 }}>{t}</text>
          </g>
        );
      })}
      <path
        d={`M${s.x + 54} ${s.y - 22} C ${s.x + 150} ${s.y - 60}, ${s.x + 150} ${s.y + 60}, ${s.x + 58} ${s.y + 22}`}
        fill="none" stroke={C.relate} strokeWidth={2} markerEnd={`url(#${id}-relate)`}
      />
      <text x={s.x + 176} y={s.y + 5} textAnchor="middle" className="t-edge" style={{ ...halo, stroke: C.bg, fontSize: 13, fill: C.relate }}>DEPENDS_ON</text>
      {NODES.map((n) => (
        <g key={n.k}>
          <circle cx={n.x} cy={n.y} r={n.r} fill={C.panel} stroke={n.c} strokeWidth={2.5} />
          {n.l.map((l, i) => (
            <text key={l} x={n.x} y={n.y + 6 + (i - (n.l.length - 1) / 2) * 20} textAnchor="middle" style={{ fontSize: 17, fontWeight: 600, fill: n.c }}>{l}</text>
          ))}
        </g>
      ))}
    </svg>
  );
};

const StarterSlide = () => (
  <RvSlide kicker="THE HACKATHON STARTER" className="wide">
    <h2>The graph is a file the agent opens</h2>
    <div className="row" style={{ gap: 36, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ flex: 1.3, gap: 18, justifyContent: "space-between" }}>
        <Code title="sre_agent/tools.py, simplified" highlight={[4]}>{STARTER_CODE}</Code>
        <div className="rv-stats">
          <div className="rv-stat"><div className="n">3.5 MB</div><div className="l">one .rl file, in git</div></div>
          <div className="rv-stat"><div className="n">108</div><div className="l">nodes</div></div>
          <div className="rv-stat"><div className="n">345</div><div className="l">relationships</div></div>
          <div className="rv-stat"><div className="n">8</div><div className="l">Cypher tools</div></div>
        </div>
      </div>
      <div className="col" style={{ flex: 0.85, alignItems: "center", justifyContent: "center" }}>
        <GraphModel />
      </div>
    </div>
  </RvSlide>
);

// ═══════════════════════════════════════════════════════════════════
// 7. Durable: kill it mid-question
// ═══════════════════════════════════════════════════════════════════
const DurableArt = () => {
  const id = "dur";
  const step = useStep();
  return (
    <svg viewBox="0 0 760 560" style={{ width: "100%", height: "100%" }}>
      <Markers id={id} />
      <Box x={20} y={20} w={330} h={96} stroke={C.muted} title="You, in the chat" sub="or another agent, over A2A" />
      <Box x={410} y={20} w={330} h={96} stroke={C.dbms} title="Nasiko" sub="gateway · LLM router · logs" titleFill={C.dbms} />
      <Arrow id={id} x1={352} y1={68} x2={408} y2={68} color="dbms" />
      <Arrow id={id} x1={575} y1={118} x2={575} y2={178} color="dbms" />
      <rect x={300} y={180} width={440} height={220} rx={18} fill="rgba(143,227,232,0.04)" stroke={C.relate} strokeOpacity={0.55} strokeWidth={2} strokeDasharray="7 7" />
      <text x={322} y={210} className="t-label relate">agent container</text>
      <Box x={322} y={226} w={190} h={150} stroke={C.agent} title="CrewAI" sub="agent + tools" titleFill={C.agent} />
      <Box x={530} y={226} w={190} h={150} stroke={C.relate} fill="rgba(143,227,232,0.10)" title="Relate" sub="orbital.rl" sub2="in process" titleFill={C.relate} />
      <Box x={20} y={226} w={230} h={150} stroke={C.relate2} title="Diagrid" sub="each LLM + tool call" sub2="is a checkpoint" titleFill={C.relate2} />
      <Arrow id={id} x1={252} y1={301} x2={298} y2={301} color="relate2" both />
      <g className="frag-g" data-hidden={step !== 1}>
        <rect x={300} y={180} width={440} height={220} rx={18} fill="rgba(255,123,114,0.10)" stroke="#ff7b72" strokeWidth={3} />
        <text x={520} y={456} textAnchor="middle" style={{ fontSize: 34, fontWeight: 700, fill: "#ff7b72" }}>✕ killed mid tool call</text>
        <text x={520} y={492} textAnchor="middle" className="t-sub">like an out-of-memory kill</text>
      </g>
      <g className="frag-g" data-hidden={step < 2}>
        <text x={520} y={456} textAnchor="middle" style={{ fontSize: 34, fontWeight: 700, fill: C.relate2 }}>↻ restarted, resumed</text>
        <text x={520} y={492} textAnchor="middle" className="t-sub">from the last checkpoint in Diagrid</text>
      </g>
      <G at={3}>
        <text x={575} y={160} textAnchor="start" className="t-edge" style={{ ...halo, stroke: C.bg, fill: C.dbms }}>  GetTask</text>
      </G>
    </svg>
  );
};

const DurableSlide = () => (
  <RvSlide kicker="AGENTS THAT WON'T QUIT" className="wide">
    <h2>Kill it mid-question. The answer still arrives.</h2>
    <div className="row" style={{ gap: 44, flex: 1, minHeight: 0, alignItems: "center" }}>
      <div style={{ flex: 1.05, height: "100%", display: "flex", alignItems: "center" }}>
        <DurableArt />
      </div>
      <ol className="rv-steps" style={{ flex: 1 }}>
        <li>
          <span className="n">1</span>
          <div>
            <div className="what">Ask with <code>#crash</code></div>
            <p className="how">The demo agent kills its own process during the first tool call.</p>
          </div>
        </li>
        <Frag at={2} mode="dim">
          <li>
            <span className="n">2</span>
            <div>
              <div className="what">The container restarts</div>
              <p className="how">Diagrid hands the workflow to it. Finished LLM and tool calls aren't redone.</p>
            </div>
          </li>
        </Frag>
        <Frag at={3} mode="dim">
          <li>
            <span className="n">3</span>
            <div>
              <div className="what">Same chat turn, same answer</div>
              <p className="how">Nasiko keeps the turn open and asks the agent for the task until it's done.</p>
            </div>
          </li>
        </Frag>
      </ol>
    </div>
    <Frag at={3}>
      <p className="rv-caption">In the logs: <code>RECOVERY: resuming workflow=…</code> then <code>RECOVERY: turn collected</code></p>
    </Frag>
  </RvSlide>
);

// ═══════════════════════════════════════════════════════════════════
// 8. Call to action
// ═══════════════════════════════════════════════════════════════════
const Qr = ({ src, href, label, side }: { src: string; href: string; label?: string; side?: "left" | "right" }) => (
  <figure className={`rv-qr ${side ?? ""}`}>
    <a href={href} target="_blank" rel="noopener noreferrer" title={href}>
      <img src={src} alt={`QR code: ${href}`} />
    </a>
    {label ? <figcaption>{label}</figcaption> : null}
  </figure>
);

const TrySlide = () => (
  <RvSlide kicker="YOUR TURN" className="wide">
    <div className="rv-try-head">
      <h2>Build on it today</h2>
      <img className="mascot" src={relateUrl} alt="" />
    </div>
    <div className="rv-try">
      <div className="rv-card">
        <span className="n">1</span>
        <h3>Fork the starter</h3>
        <p>Free Diagrid and Nasiko accounts and an OpenAI key. The graph comes in the repo.</p>
        <pre className="rv-cmd">{`uv sync
uv run tools-demo   # no keys needed`}</pre>
        <div className="url agent">github.com/jpadams/durable-agents-starter-repo</div>
        <div className="qrs"><Qr src={qrStarter} href="https://github.com/jpadams/durable-agents-starter-repo" /></div>
      </div>
      <div className="rv-card">
        <span className="n">2</span>
        <h3>Query Relate in your browser</h3>
        <p>The engine runs right in the page. Pick a dataset and write Cypher, with nothing to install.</p>
        <div className="url">relatedb.ai</div>
        <div className="qrs"><Qr src={qrRelate} href="https://relatedb.ai" /></div>
      </div>
      <div className="rv-card">
        <span className="n">3</span>
        <h3>Get hands-on in GraphAcademy</h3>
        <p>
          <strong>Get Started with Relate</strong> with the CLI, or{" "}
          <strong>Get Started with Relate in Python</strong>.
        </p>
        <div className="url">graphacademy.neo4j.com</div>
        <div className="qrs spread">
          <Qr src={qrGa} href="https://graphacademy.neo4j.com/courses/relate-get-started" label="CLI" side="right" />
          <Qr src={qrGaPy} href="https://graphacademy.neo4j.com/courses/relate-get-started-python" label="PY" side="left" />
        </div>
      </div>
    </div>
  </RvSlide>
);

export const slides: SlideDef[] = [
  { render: () => <TitleSlide /> },
  { steps: 1, render: () => <CypherSlide /> },
  { steps: 1, render: () => <UsesSlide /> },
  { steps: 2, render: () => <ContrastSlide /> },
  { steps: 2, render: () => <ArchitectureSlide /> },
  { render: () => <StarterSlide /> },
  { steps: 3, render: () => <DurableSlide /> },
  { render: () => <TrySlide /> },
];
