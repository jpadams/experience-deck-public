/**
 * AWS re:Invent 2026 (Neo4j booth 732, Venetian Expo Hall B):
 * "Build an Expert Agent with AWS Strands Agents and Neo4j Relate".
 *
 * A short deck around the live demo in ~/src/reinvent-agent. Facts about
 * Relate come from relatedb.ai/docs/concepts/where-relate-fits/ and
 * /docs/concepts/architecture/ (verified against relate 1.4.0); demo numbers
 * come from reinvent-2026.rl (counted with the relate CLI, 27 Nov 2026).
 */
import type { ReactNode } from "react";
import type { SlideDef } from "./deck";
import { Frag, useStep } from "./deck";
import { Code } from "./ui";
import { Logo } from "./brand/Blobs";
import strandsUrl from "./assets/strands-wordmark.svg";
import relateUrl from "./assets/relate-mascot.svg";
import shotUrl from "./assets/planner-screenshot.png";
import qrRelate from "./assets/qr/relatedb.svg";
import qrGa from "./assets/qr/ga-relate.svg";
import qrGaPy from "./assets/qr/ga-relate-python.svg";
import qrDemo from "./assets/qr/demo.svg";
import "./reinvent.css";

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
      <span>AWS re:Invent 2026 · Strands Agents + Relate</span>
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
  <section className="slide rv rv-title on-dark">
    <div className="rv-glow" />
    <div className="rv-event">
      <span>AWS re:Invent 2026 · Las Vegas</span>
      <span><b>Neo4j booth 732</b> · Venetian Expo Hall B</span>
    </div>
    <div className="rv-hero">
      <img className="strands" src={strandsUrl} alt="Strands Agents" />
      <span className="plus">+</span>
      <img className="mascot" src={relateUrl} alt="Relate" />
    </div>
    <h1>
      Build an Expert Agent with
      <br />
      AWS Strands Agents <span className="amp">&amp;</span> Neo4j Relate
    </h1>
    <div className="rv-bar">
      <div>
        <div className="who">Jeremy Adams</div>
        <div className="where">relatedb.ai · strandsagents.com</div>
      </div>
      <Logo height={34} />
    </div>
  </section>
);

// ═══════════════════════════════════════════════════════════════════
// 2. Relate vs a graph DBMS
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
      <text x={506} y={266} textAnchor="middle" className="t-mono" style={{ fontSize: 15, fill: C.relate }}>reinvent-2026.rl</text>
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
            <span>Neo4j, Amazon Neptune</span>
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
// 3. How Relate is put together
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
// 4. How the demo uses it
// ═══════════════════════════════════════════════════════════════════
const AGENT_CODE = `
import relate
from strands import Agent, tool

db = relate.connect("reinvent-2026.rl", read_only=True)

def run(cypher, **params):
    return [row.data() for row in db.execute(cypher, params)]

@tool
def find_sessions(query: str, date: str = "", venue: str = "") -> str:
    """Hybrid search: vector + full-text in one Cypher statement."""
    return json.dumps(run(HYBRID_SEARCH, embedding=embed(query), ...))

agent = Agent(model=model, tools=[find_sessions, venues_by_distance,
              other_times, related_sessions, plan_agenda, explain_pick])
`;

type N = { k: string; x: number; y: number; r: number; l: string[]; c: string };
const NODES: N[] = [
  { k: "session", x: 300, y: 228, r: 60, l: ["Session"], c: C.relate },
  { k: "speaker", x: 92, y: 84, r: 48, l: ["Speaker"], c: C.agent },
  { k: "series", x: 300, y: 58, r: 46, l: ["Series"], c: C.muted },
  { k: "topic", x: 520, y: 84, r: 46, l: ["Topic"], c: C.muted },
  { k: "service", x: 580, y: 236, r: 48, l: ["Service"], c: C.muted },
  { k: "chunk", x: 96, y: 352, r: 56, l: ["Session", "Chunk"], c: C.relate },
  { k: "slot", x: 270, y: 412, r: 44, l: ["Slot"], c: C.muted },
  { k: "venue", x: 480, y: 412, r: 48, l: ["Venue"], c: C.relate2 },
];
const EDGES: [string, string, string][] = [
  ["speaker", "session", "PRESENTS"],
  ["session", "series", "REPEAT_OF"],
  ["session", "topic", "HAS_TOPIC"],
  ["session", "service", "MENTIONS_SERVICE"],
  ["chunk", "session", "FROM_DOCUMENT"],
  ["session", "slot", "HAS_SLOT"],
  ["slot", "venue", "AT_VENUE"],
];

const GraphModel = () => {
  const id = "gm";
  const by = Object.fromEntries(NODES.map((n) => [n.k, n]));
  const v = by.venue;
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
        d={`M${v.x + 34} ${v.y - 34} C ${v.x + 120} ${v.y - 120}, ${v.x + 150} ${v.y + 20}, ${v.x + 48} ${v.y + 12}`}
        fill="none" stroke={C.relate2} strokeWidth={2} markerEnd={`url(#${id}-relate2)`}
      />
      <text x={v.x + 120} y={v.y - 64} textAnchor="middle" className="t-edge" style={{ ...halo, stroke: C.bg, fontSize: 13, fill: C.relate2 }}>TRAVEL</text>
      <text x={v.x + 120} y={v.y - 46} textAnchor="middle" className="t-edge" style={{ ...halo, stroke: C.bg, fontSize: 13 }}>minutes</text>
      {NODES.map((n) => (
        <g key={n.k}>
          <circle cx={n.x} cy={n.y} r={n.r} fill={C.panel} stroke={n.c} strokeWidth={2.5} />
          {n.l.map((l, i) => (
            <text key={l} x={n.x} y={n.y + 6 + (i - (n.l.length - 1) / 2) * 20} textAnchor="middle" style={{ fontSize: 17, fontWeight: 600, fill: n.c }}>{l}</text>
          ))}
        </g>
      ))}
      <text x={96} y={432} textAnchor="middle" className="t-sub" style={{ fontSize: 15 }}>embedding + text,</text>
      <text x={96} y={452} textAnchor="middle" className="t-sub" style={{ fontSize: 15 }}>vector + full-text indexed</text>
    </svg>
  );
};

const DemoArchSlide = () => (
  <RvSlide kicker="HOW THE DEMO USES IT" className="wide">
    <h2>The graph is a file the agent opens</h2>
    <div className="row" style={{ gap: 36, flex: 1 }}>
      <div className="col" style={{ flex: 1.25, gap: 18, justifyContent: "space-between" }}>
        <Code title="planner.py, simplified" highlight={[4]}>{AGENT_CODE}</Code>
        <div className="rv-stats">
          <div className="rv-stat"><div className="n">41 MB</div><div className="l">one .rl file, in git</div></div>
          <div className="rv-stat"><div className="n">13,641</div><div className="l">nodes</div></div>
          <div className="rv-stat"><div className="n">23,660</div><div className="l">relationships</div></div>
          <div className="rv-stat"><div className="n">2,668</div><div className="l">embedded sessions</div></div>
        </div>
      </div>
      <div className="col" style={{ flex: 0.9, alignItems: "center", justifyContent: "center" }}>
        <GraphModel />
      </div>
    </div>
  </RvSlide>
);

// ═══════════════════════════════════════════════════════════════════
// 5. Demo
// ═══════════════════════════════════════════════════════════════════
const DemoSlide = () => (
  <RvSlide kicker="DEMO" className="wide">
    <div className="row" style={{ gap: 48, flex: 1, alignItems: "center" }}>
      <div className="col" style={{ flex: 0.8, gap: 34 }}>
        <h2>Plan my re:Invent day</h2>
        <ol className="rv-steps">
          <li>
            <span className="n">1</span>
            <div>
              <div className="what">"Plan my Tuesday afternoon"</div>
              <p className="how">Strands turns the goal into slots and searches the graph for each one. Plain Python checks the schedule.</p>
            </div>
          </li>
          <li>
            <span className="n">2</span>
            <div>
              <div className="what">Why this session?</div>
              <p className="how">The graph path: shared topics and services, and other runs of the same session.</p>
            </div>
          </li>
          <li>
            <span className="n">3</span>
            <div>
              <div className="what">Curveball</div>
              <p className="how">A meeting lands on the plan. Keep what still fits, replan the rest with travel times from the graph.</p>
            </div>
          </li>
        </ol>
        <div className="rv-links">
          <span>relatedb.ai</span>
          <span className="agent">strandsagents.com</span>
        </div>
      </div>
      <div style={{ flex: 1.2 }}>
        <img className="rv-shot" src={shotUrl} alt="The re:Invent planner demo" />
      </div>
    </div>
  </RvSlide>
);

// ═══════════════════════════════════════════════════════════════════
// 6. Call to action: try Relate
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
      <h2>Try Relate today</h2>
      <img className="mascot" src={relateUrl} alt="" />
    </div>
    <div className="rv-try">
      <div className="rv-card">
        <span className="n">1</span>
        <h3>Query it in your browser</h3>
        <p>The engine runs right in the page. Pick a dataset and write Cypher, with nothing to install.</p>
        <div className="url">relatedb.ai</div>
        <div className="qrs"><Qr src={qrRelate} href="https://relatedb.ai" /></div>
      </div>
      <div className="rv-card">
        <span className="n">2</span>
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
      <div className="rv-card">
        <span className="n">3</span>
        <h3>Run this demo yourself</h3>
        <p>All it needs is uv and an OpenAI key. The graph comes in the repo.</p>
        <pre className="rv-cmd">{`export OPENAI_API_KEY=sk-...
uv run planner.py`}</pre>
        <div className="url agent">github.com/jpadams/reinvent-agent</div>
        <div className="qrs"><Qr src={qrDemo} href="https://github.com/jpadams/reinvent-agent" /></div>
      </div>
    </div>
  </RvSlide>
);

export const slides: SlideDef[] = [
  { render: () => <TitleSlide /> },
  { steps: 2, render: () => <ContrastSlide /> },
  { steps: 2, render: () => <ArchitectureSlide /> },
  { render: () => <DemoArchSlide /> },
  { render: () => <DemoSlide /> },
  { render: () => <TrySlide /> },
];
