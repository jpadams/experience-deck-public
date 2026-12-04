/**
 * Embeddings, drawn in 2D for humans: texts with similar meaning land near
 * each other. `part` 1 drops the question in; part 2 draws the top-K links.
 * Positions are illustrative, not a real projection.
 */
const W = 1000;
const H = 470;

type Cluster = "fraud" | "supply" | "people";
interface Pt { text: string; x: number; y: number; c: Cluster; anchor?: "start" | "end"; hit?: boolean }
const PTS: Pt[] = [
  { text: "Real-time detection of suspicious card transactions", x: 950, y: 90, c: "fraud", anchor: "end", hit: true },
  { text: "Flagging money-laundering rings", x: 700, y: 240, c: "fraud", anchor: "end", hit: true },
  { text: "Chargeback dispute triage", x: 930, y: 330, c: "fraud", anchor: "end", hit: true },
  { text: "Mapping supplier dependencies", x: 200, y: 330, c: "supply" },
  { text: "Forecasting delivery delays", x: 330, y: 400, c: "supply" },
  { text: "Warehouse inventory levels", x: 90, y: 440, c: "supply" },
  { text: "New-hire onboarding guide", x: 100, y: 70, c: "people" },
  { text: "Team offsite agenda", x: 230, y: 150, c: "people" },
  { text: "Quarterly review template", x: 70, y: 210, c: "people" },
];
const Q = { x: 800, y: 175 };

export const EmbedSpace = ({ part = 0 }: { part?: number }) => (
  <svg viewBox={`0 0 ${W} ${H}`} className="es" role="img"
    aria-label="Texts plotted by meaning: fraud texts cluster together, supply-chain texts and HR texts form their own clusters. The question 'catching payment fraud' lands in the fraud cluster.">
    <rect x={1} y={1} width={W - 2} height={H - 2} rx={18} className="es-frame" />
    {PTS.map((p) => (
      <line key={`l-${p.text}`} x1={Q.x} y1={Q.y} x2={p.x} y2={p.y} className="es-link"
        style={{ opacity: part >= 2 && p.hit ? 1 : 0 }} />
    ))}
    {PTS.map((p) => {
      const a = p.anchor ?? "start";
      return (
        <g key={p.text} className={`es-pt ${p.c}${part >= 2 && !p.hit ? " es-fade" : ""}`}>
          <circle cx={p.x} cy={p.y} r={9} />
          <text x={a === "end" ? p.x - 16 : p.x + 16} y={p.y + 6} textAnchor={a}>{p.text}</text>
        </g>
      );
    })}
    <g className="es-q" style={{ opacity: part >= 1 ? 1 : 0 }}>
      <path d={`M ${Q.x} ${Q.y - 16} L ${Q.x + 5} ${Q.y - 5} L ${Q.x + 16} ${Q.y - 4} L ${Q.x + 8} ${Q.y + 4} L ${Q.x + 10} ${Q.y + 16} L ${Q.x} ${Q.y + 10} L ${Q.x - 10} ${Q.y + 16} L ${Q.x - 8} ${Q.y + 4} L ${Q.x - 16} ${Q.y - 4} L ${Q.x - 5} ${Q.y - 5} Z`} />
      <text x={Q.x - 26} y={Q.y + 7} textAnchor="end" className="es-q-text">“catching payment fraud”</text>
    </g>
    <text x={W - 24} y={H - 22} textAnchor="end" className="es-note">real embeddings have hundreds to thousands of dimensions · drawn here in 2</text>
  </svg>
);
