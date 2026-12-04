/**
 * The running example for the intro deck: a tiny people / projects / skills
 * graph (the same shape as the Aura Agent getting-started employee graph).
 * One static SVG whose layers switch on with props, so the same picture can
 * grow across slides: nodes → labels → relationships → properties →
 * embeddings → a vector hit and the hops out from it.
 *
 * Layers fade with CSS transitions, so a fragment step within a slide
 * animates in place.
 */
const W = 1000;
const H = 590;
const R = 44;

export type GLabel = "Person" | "Project" | "Skill";
interface GNode { id: string; name: string; label: GLabel; x: number; y: number; props?: string[]; propsAt?: "above" | "below" }
interface GEdge { id: string; from: string; to: string; type: "WORKED_ON" | "KNOWS"; props?: string }

export const NODES: GNode[] = [
  { id: "fraud", name: "Fraud Graph", label: "Project", x: 200, y: 225,
    props: ["name: 'Fraud Graph'", "description: 'Real-time detection", "  of suspicious card transactions'"], propsAt: "below" },
  { id: "supply", name: "Supply Map", label: "Project", x: 200, y: 480 },
  { id: "alice", name: "Alice", label: "Person", x: 540, y: 140,
    props: ["name: 'Alice'", "role: 'Data Engineer'"], propsAt: "above" },
  { id: "chen", name: "Chen", label: "Person", x: 540, y: 310 },
  { id: "bob", name: "Bob", label: "Person", x: 540, y: 480 },
  { id: "cypher", name: "Cypher", label: "Skill", x: 870, y: 140 },
  { id: "genai", name: "GenAI", label: "Skill", x: 870, y: 310 },
  { id: "python", name: "Python", label: "Skill", x: 870, y: 480 },
];
const byId = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<string, GNode>;

export const EDGES: GEdge[] = [
  { id: "a-fraud", from: "alice", to: "fraud", type: "WORKED_ON", props: "{role: 'lead'}" },
  { id: "c-fraud", from: "chen", to: "fraud", type: "WORKED_ON" },
  { id: "b-supply", from: "bob", to: "supply", type: "WORKED_ON" },
  { id: "a-cypher", from: "alice", to: "cypher", type: "KNOWS" },
  { id: "a-genai", from: "alice", to: "genai", type: "KNOWS" },
  { id: "c-genai", from: "chen", to: "genai", type: "KNOWS" },
  { id: "c-python", from: "chen", to: "python", type: "KNOWS" },
  { id: "b-python", from: "bob", to: "python", type: "KNOWS" },
];

/** Deterministic pseudo-embedding values for the little vector strips. */
const VEC: Record<string, number[]> = {
  fraud: [0.8, -0.3, 0.5, 0.9, -0.7, 0.2, -0.1, 0.6, -0.9, 0.4, 0.1, -0.5, 0.7, -0.2, 0.3, -0.6],
  supply: [-0.4, 0.6, -0.8, 0.1, 0.5, -0.9, 0.7, -0.2, 0.3, -0.6, 0.9, 0.2, -0.5, 0.8, -0.1, 0.4],
};

export interface IntroGraphProps {
  /** Show the node names inside the circles (otherwise blank circles). */
  names?: boolean;
  labels?: boolean;
  rels?: boolean;
  /** Show relationship type text on the edges. */
  relTypes?: boolean;
  nodeProps?: boolean;
  relProps?: boolean;
  vectors?: boolean;
  /** Node and edge ids to emphasise; everything else dims. */
  hi?: string[];
  /** The question bubble and its vector-search link to the Fraud Graph. */
  question?: "off" | "ask" | "hit";
  className?: string;
}

const show = (on: boolean | undefined) => ({ opacity: on ? 1 : 0, transition: "opacity 420ms ease" });

/** Trim a segment to the circles' edges, plus a gap. */
const trim = (a: GNode, b: GNode, gap = 6) => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  return { x1: a.x + ux * (R + gap), y1: a.y + uy * (R + gap), x2: b.x - ux * (R + gap), y2: b.y - uy * (R + gap), ux, uy };
};

export const IntroGraph = ({
  names = true,
  labels = true,
  rels = true,
  relTypes = true,
  nodeProps = false,
  relProps = false,
  vectors = false,
  hi,
  question = "off",
  className,
}: IntroGraphProps) => {
  const dim = (id: string) => (hi && !hi.includes(id) ? " ig-dim" : "");
  const hot = (id: string) => (hi && hi.includes(id) ? " ig-hot" : "");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`ig ${className ?? ""}`} role="img"
      aria-label="A small graph: people Alice, Chen and Bob WORKED_ON the projects Fraud Graph and Supply Map, and KNOW the skills Cypher, GenAI and Python">
      <defs>
        <marker id="ig-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" className="ig-head" />
        </marker>
        <marker id="ig-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" className="ig-head hot" />
        </marker>
      </defs>

      {/* Relationships */}
      <g style={show(rels)}>
        {EDGES.map((e) => {
          const a = byId[e.from], b = byId[e.to];
          const s = trim(a, b);
          // Label sits above the midpoint. Near-flat edges centre it, lifted
          // enough to clear the slope under its half-width; sloped edges
          // anchor it to the side away from the line.
          let nx = -s.uy, ny = s.ux;
          if (ny > 0) { nx = -nx; ny = -ny; }
          const flat = Math.abs(s.uy) < 0.3;
          const textW = (e.type.length + (relProps && e.props ? e.props.length + 1 : 0)) * 8.6;
          const off = flat ? 12 + (textW / 2) * Math.abs(s.uy / s.ux) : 10;
          const lx = flat ? (s.x1 + s.x2) / 2 : (s.x1 + s.x2) / 2 + nx * off;
          const ly = flat ? (s.y1 + s.y2) / 2 - off : (s.y1 + s.y2) / 2 + ny * off;
          const anchor = flat ? "middle" : nx < 0 ? "end" : "start";
          const isHot = hi?.includes(e.id);
          return (
            <g key={e.id} className={`ig-edge${dim(e.id)}${hot(e.id)}`}>
              <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} markerEnd={`url(#${isHot ? "ig-arrow-hot" : "ig-arrow"})`} />
              <text x={lx} y={ly} textAnchor={anchor} className="ig-type" style={show(relTypes)}>
                {e.type}
                {e.props && relProps ? <tspan className="ig-relprop">{" " + e.props}</tspan> : null}
              </text>
            </g>
          );
        })}
      </g>

      {/* Question bubble → vector hit */}
      <g style={show(question !== "off")}>
        <rect x={20} y={14} width={420} height={56} rx={28} className="ig-q" />
        <text x={230} y={49} textAnchor="middle" className="ig-q-text">“Who has caught payment fraud before?”</text>
        <g style={show(question === "hit")}>
          <line x1={200} y1={74} x2={200} y2={225 - R - 8} className="ig-vec-link" markerEnd="url(#ig-arrow-hot)" />
          <text x={212} y={128} className="ig-vec-label">closest in meaning</text>
        </g>
      </g>

      {/* Nodes */}
      {NODES.map((n) => (
        <g key={n.id} className={`ig-node ${n.label}${dim(n.id)}${hot(n.id)}`}>
          <circle cx={n.x} cy={n.y} r={R} />
          <text x={n.x} y={n.y + 5} textAnchor="middle" className="ig-name" style={show(names)}>
            {n.name.includes(" ")
              ? n.name.split(" ").map((w, i) => <tspan key={w} x={n.x} dy={i ? 19 : -9}>{w}</tspan>)
              : n.name}
          </text>
          <g style={show(labels)}>
            <rect x={n.x - 46} y={n.y + R + 8} width={92} height={24} rx={12} className="ig-label" />
            <text x={n.x} y={n.y + R + 25} textAnchor="middle" className="ig-label-text">:{n.label}</text>
          </g>
        </g>
      ))}

      {/* Node property cards */}
      {NODES.filter((n) => n.props).map((n) => {
        const lines = n.props!;
        const w = n.id === "fraud" ? 330 : 200;
        const h = 18 + lines.length * 22;
        const x = n.id === "fraud" ? 30 : n.x - w - 52;
        const y = n.propsAt === "below" ? n.y + R + 42 : 18;
        return (
          <g key={`p-${n.id}`} style={show(nodeProps)}>
          <g className={`ig-props${dim(n.id)}`}>
            <rect x={x} y={y} width={w} height={h} rx={10} />
            {lines.map((l, i) => (
              <text key={i} x={x + 14} y={y + 27 + i * 22} xmlSpace="preserve">{l}</text>
            ))}
          </g>
          </g>
        );
      })}

      {/* Embedding strips on the projects */}
      {(["fraud", "supply"] as const).map((id) => {
        const n = byId[id];
        const x0 = n.x - 96, y0 = n.y + R + 40;
        return (
          <g key={`v-${id}`} style={show(vectors)}>
          <g className={`ig-vec${dim(id)}`}>
            <rect x={x0 - 6} y={y0 - 4} width={204} height={30} rx={8} className="ig-vec-bg" />
            {VEC[id].map((v, i) => (
              <rect key={i} x={x0 + i * 12} y={y0} width={10} height={22} rx={2}
                style={{ fill: v >= 0 ? "var(--teal)" : "var(--amber)", opacity: 0.25 + Math.abs(v) * 0.75 }} />
            ))}
          </g>
          </g>
        );
      })}
    </svg>
  );
};
