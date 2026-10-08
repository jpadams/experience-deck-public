import { useRef } from "react";
import { motion } from "./motion";
import { Flow, useFlowFrame } from "../flow";
import "./diagrams.css";

/**
 * The devoxx demo in one picture: the context graph on the left compiles to
 * the agent topology on the right (AssessCustomerExposureWorkflow.java). Drawn
 * twice from the same layout so the audience sees only the difference:
 *
 *   security=false  part 0 the graph draws in. The security cluster is already
 *                   there, ghosted: registered, governed, but unreachable.
 *                   part 1 compile: the topology builds top to bottom.
 *   security=true   part 0 the finished "before" picture, static.
 *                   part 1 one COMPRISES edge. The ghost cluster lights up, the
 *                   fan-out stage splits into a parallel pair, and gate 2 fails.
 *
 * Labels are the real ones from graph/ontology.mjs and the generated Java.
 * Not drawn, for clarity: DEPENDS_ON, McpTool/McpServer, Team, Skill.
 *
 * Stage is 1400 design units rendered at 1400px — units are px.
 */
const W = 1400;
const H = 480;
const NODE_H = 38;

type Kind = "op" | "concept" | "cap" | "binding" | "gov";
interface Node { id: string; label: string; kind: Kind; x: number; y: number; w: number; row: number; sec?: boolean }
const NODES: Node[] = [
  { id: "op", label: "AssessCustomerExposure", kind: "op", x: 150, y: 44, w: 250, row: 0 },
  { id: "exposure", label: "Exposure", kind: "concept", x: 470, y: 44, w: 130, row: 0 },
  { id: "dep", label: "Production Dependency", kind: "concept", x: 120, y: 150, w: 220, row: 1 },
  { id: "inc", label: "Service Incident", kind: "concept", x: 355, y: 150, w: 170, row: 1 },
  { id: "more", label: "+ contract, invoices", kind: "concept", x: 545, y: 150, w: 180, row: 1 },
  { id: "sec", label: "Security Risk", kind: "concept", x: 740, y: 150, w: 150, row: 1, sec: true },
  { id: "integ", label: "customer_integration", kind: "cap", x: 115, y: 262, w: 210, row: 2 },
  { id: "own", label: "service_ownership", kind: "cap", x: 335, y: 262, w: 190, row: 2 },
  { id: "rel", label: "service_reliability", kind: "cap", x: 548, y: 262, w: 196, row: 2 },
  { id: "vuln", label: "vulnerability_findings", kind: "cap", x: 790, y: 262, w: 216, row: 2, sec: true },
  { id: "services", label: "services", kind: "binding", x: 190, y: 380, w: 120, row: 3 },
  { id: "critical", label: "criticalServices", kind: "binding", x: 470, y: 380, w: 180, row: 3 },
  { id: "policy", label: "Policy P-SEC-03 · REDACT", kind: "gov", x: 672, y: 380, w: 204, row: 3, sec: true },
  { id: "scope", label: "Scope SecurityRead", kind: "gov", x: 860, y: 380, w: 152, row: 3, sec: true },
];
const byId = Object.fromEntries(NODES.map((n) => [n.id, n])) as Record<string, Node>;

type EKind = "structure" | "evidence" | "flow" | "gov";
interface Edge { from: string; to: string; kind: EKind; label?: string; sec?: boolean; isNew?: boolean; labelAt?: number; flip?: boolean }
const EDGES: Edge[] = [
  { from: "op", to: "exposure", kind: "structure", label: "REQUIRES" },
  { from: "exposure", to: "dep", kind: "structure", label: "COMPRISES", labelAt: 0.4 },
  { from: "exposure", to: "inc", kind: "structure" },
  { from: "exposure", to: "more", kind: "structure" },
  { from: "exposure", to: "sec", kind: "structure", label: "COMPRISES", isNew: true, labelAt: 0.55 },
  { from: "integ", to: "dep", kind: "evidence", label: "EVIDENCE_FOR" },
  { from: "own", to: "dep", kind: "evidence" },
  { from: "rel", to: "inc", kind: "evidence" },
  { from: "vuln", to: "sec", kind: "evidence", sec: true },
  { from: "integ", to: "services", kind: "flow", label: "PRODUCES", labelAt: 0.45, flip: true },
  { from: "own", to: "services", kind: "flow", label: "FANS_OUT_OVER", labelAt: 0.45, flip: true },
  { from: "own", to: "critical", kind: "flow" },
  { from: "rel", to: "critical", kind: "flow" },
  { from: "vuln", to: "critical", kind: "flow", sec: true },
  { from: "policy", to: "vuln", kind: "gov", label: "GOVERNS", sec: true, labelAt: 0.2 },
  { from: "vuln", to: "scope", kind: "gov", sec: true },
];

// ── Topology (right panel) ───────────────────────────────────────────
const TX = 1175; // centre of the compiled column
const TW = 440;
type BKind = "cap" | "binding" | "llm" | "plain";
interface Box { id: string; title: string; tag?: string; kind: BKind; x: number; y: number; w: number; h: number; sec?: "only" | "before" }
const BOXES: Box[] = [
  { id: "stage0", title: "Stage0", tag: "@ParallelAgent · 6 MCP lookups", kind: "cap", x: TX, y: 52, w: TW, h: 44 },
  { id: "b1", title: "ServicesBinding", tag: "extractor", kind: "binding", x: TX, y: 118, w: TW, h: NODE_H },
  { id: "own", title: "ServiceOwnership", tag: "@ParallelMapperAgent ← services", kind: "cap", x: TX, y: 180, w: TW, h: NODE_H },
  { id: "b2", title: "CriticalServicesBinding", tag: "tier ∈ {0, 1}", kind: "binding", x: TX, y: 242, w: TW, h: NODE_H },
  { id: "rel", title: "ServiceReliability", tag: "@ParallelMapperAgent ← criticalServices", kind: "cap", x: TX, y: 310, w: TW, h: 44, sec: "before" },
  { id: "rel2", title: "ServiceReliability", tag: "← criticalServices", kind: "cap", x: TX - 112, y: 316, w: 212, h: 50, sec: "only" },
  { id: "vuln", title: "VulnerabilityFindings", tag: "← criticalServices · REDACT", kind: "cap", x: TX + 112, y: 316, w: 212, h: 50, sec: "only" },
  { id: "tail", title: "Guidance → Synthesizer → Approval", tag: "the only LLM", kind: "llm", x: TX, y: 386, w: TW, h: NODE_H },
];

// ── Timeline ─────────────────────────────────────────────────────────
// Before: graph rows draw in, pause, then the topology builds.
const B = {
  row: (r: number) => 200 + r * 650,
  stagger: 110,
  pause: 3300,
  compile: 3700,
  box: (i: number) => 4000 + i * 380,
};
const B_HOLD = B.box(BOXES.length) + 900;
// After: the "before" picture is already up; one edge, then its consequences.
const A = { edge: 500, light: 1300, morph: 2200, split: 2400, gate: 3400 };
const A_HOLD = 4300;
const FADE = 380;
/** Fade-in time for what is already on screen when a segment starts. */
const THERE = -FADE - 1;

const ramp = (t: number, from: number, ms: number) => Math.min(Math.max((t - from) / ms, 0), 1);

/** Trim a segment so it starts/ends at the pill boundary (ellipse approximation) plus a small gap. */
const trim = (a: Node, b: Node, gap = 7) => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const r = (n: Node) => 1 / Math.sqrt((ux / (n.w / 2)) ** 2 + (uy / (NODE_H / 2)) ** 2) + gap;
  const ra = r(a), rb = r(b);
  return { x1: a.x + ux * ra, y1: a.y + uy * ra, x2: b.x - ux * rb, y2: b.y - uy * rb, ux, uy };
};

/**
 * Every timed element carries data-in (ms it fades in), optionally data-out
 * (ms it fades out), data-ghost (opacity it rests at while unreachable) and
 * data-lit (ms it stops being a ghost). One frame callback drives them all.
 */
interface Timing { in: number; out?: number; ghost?: number; lit?: number }
const timing = (tm: Timing) => ({
  "data-in": tm.in,
  "data-out": tm.out,
  "data-ghost": tm.ghost,
  "data-lit": tm.lit,
  style: { opacity: 0 },
});

const nodeTiming = (n: Node, security: boolean): Timing => {
  if (security) return n.sec ? { in: THERE, ghost: 0.28, lit: A.light } : { in: THERE };
  const t = B.row(n.row) + NODES.filter((m) => m.row === n.row).indexOf(n) * B.stagger;
  return n.sec ? { in: t, ghost: 0.28, lit: Infinity } : { in: t };
};
const edgeTiming = (e: Edge, security: boolean): Timing | null => {
  if (e.isNew) return security ? { in: A.edge } : null;
  const a = byId[e.from], b = byId[e.to];
  if (security) return e.sec ? { in: THERE, ghost: 0.28, lit: A.light } : { in: THERE };
  const t = Math.max(nodeTiming(a, false).in, nodeTiming(b, false).in) + 360;
  return e.sec ? { in: t, ghost: 0.28, lit: Infinity } : { in: t };
};
const boxTiming = (b: Box, i: number, security: boolean): Timing | null => {
  if (!security) return b.sec === "only" ? null : { in: B.box(i) };
  if (b.sec === "before") return { in: THERE, out: A.morph };
  if (b.sec === "only") return { in: b.id === "vuln" ? A.split + 300 : A.split };
  return { in: THERE };
};

const Frame = ({ security }: { security: boolean }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const hold = security ? A_HOLD : B_HOLD;
  useFlowFrame((t) => {
    const root = ref.current;
    if (!root) return;
    const decay = t >= hold ? Math.max(0, 1 - (t - hold) / 400) : 1;
    root.querySelectorAll<HTMLElement | SVGElement>("[data-in]").forEach((el) => {
      const d = el.dataset;
      let o = ramp(t, Number(d.in), FADE);
      if (d.out) o *= 1 - ramp(t, Number(d.out), FADE);
      if (d.ghost) {
        const lit = ramp(t, Number(d.lit), 500);
        o *= Number(d.ghost) + (1 - Number(d.ghost)) * lit;
        el.dataset.on = lit > 0 ? "true" : "false";
      }
      el.style.opacity = String(o * decay);
    });
  });

  const compileIn = security ? THERE : B.compile;
  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="dg-svg gv-svg" style={{ position: "absolute", inset: 0 }}>
        <text className="label" x={20} y={14}>the context graph · Neo4j</text>
        <text className="label" x={TX + TW / 2} y={14} textAnchor="end">generated · AssessCustomerExposureWorkflow.java</text>
        {EDGES.map((e) => {
          const tm = edgeTiming(e, security);
          if (!tm) return null;
          const a = byId[e.from], b = byId[e.to];
          const s = trim(a, b);
          const u = e.labelAt ?? 0.5;
          const mx = s.x1 + (s.x2 - s.x1) * u, my = s.y1 + (s.y2 - s.y1) * u;
          let nx = -s.uy, ny = s.ux;
          if (ny > 0 !== !!e.flip) { nx = -nx; ny = -ny; }
          const horizontal = Math.abs(s.uy) < 0.35;
          const off = horizontal ? 14 : 10;
          const lx = mx + nx * off, ly = my + ny * off + 4;
          const anchor = horizontal ? "middle" : nx < 0 ? "end" : "start";
          const cls = `gv-edge ${e.kind} ${e.sec ? "sec" : ""} ${e.isNew ? "new" : ""}`;
          return (
            <g key={e.from + e.to} className={cls} {...timing(tm)}>
              <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} markerEnd={`url(#gv-head-${e.isNew ? "new" : e.kind})`} />
              {e.label ? <text x={lx} y={ly} textAnchor={anchor}>{e.label}</text> : null}
            </g>
          );
        })}
        <g className="gv-compile" {...timing({ in: compileIn })}>
          <line x1={900} y1={210} x2={944} y2={210} markerEnd="url(#gv-head-compile)" />
        </g>
        {BOXES.slice(0, -1).map((b, i) => {
          // Connector from each row to the next. The split row needs two.
          if (b.sec === "only") return null;
          const next = BOXES.slice(i + 1).find((n) => n.sec !== "only")!;
          const tm = boxTiming(next, BOXES.indexOf(next), security);
          return tm ? (
            <line key={b.id} className="gv-seq" x1={TX} y1={b.y + b.h / 2 + 2} x2={TX} y2={next.y - next.h / 2 - 2} {...timing({ in: tm.in })} />
          ) : null;
        })}
        {security ? (
          <rect className="gv-par" x={TX - TW / 2} y={316 - 37} width={TW} height={74} rx={14} {...timing({ in: A.split })} />
        ) : null}
        <defs>
          {(["structure", "evidence", "flow", "gov", "new", "compile"] as const).map((k) => (
            <marker key={k} id={`gv-head-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className={`gv-head ${k}`} />
            </marker>
          ))}
        </defs>
      </svg>

      {NODES.map((n) => (
        <div
          key={n.id}
          className={`gv-node ${n.kind} ${n.sec ? "sec" : ""}`}
          {...timing(nodeTiming(n, security))}
          style={{ opacity: 0, left: n.x - n.w / 2, top: n.y - NODE_H / 2, width: n.w, height: NODE_H }}
        >
          {n.label}
        </div>
      ))}

      {BOXES.map((b, i) => {
        const tm = boxTiming(b, i, security);
        if (!tm) return null;
        const stacked = b.sec !== undefined;
        return (
          <div
            key={b.id}
            className={`gv-box ${b.kind} ${stacked ? "stacked" : ""} ${b.id === "vuln" ? "new" : ""}`}
            {...timing(tm)}
            style={{ opacity: 0, left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h }}
          >
            <b>{b.title}</b>
            {b.tag ? <span>{b.tag}</span> : null}
          </div>
        );
      })}

      {security ? (
        <div className="gv-gate" {...timing({ in: A.gate })} style={{ opacity: 0, left: TX - TW / 2, top: 422, width: TW }}>
          <b>✗ GATE 2 · PERMISSION</b>
          <span>needs SecurityRead · the agent identity doesn't hold it</span>
        </div>
      ) : null}
    </div>
  );
};

export const ExposureCompile = ({ part = 1, security = false }: { part?: number; security?: boolean }) => {
  const hold = security ? A_HOLD : B_HOLD;
  const pause = security ? 200 : B.pause;
  return (
    <Flow.Root
      duration={hold + 700}
      posterTime={hold - 100}
      resumeOnStep
      aria-label={
        security
          ? "The same graph and workflow. One new COMPRISES edge connects Exposure to Security Risk; the vulnerability_findings capability, its REDACT policy and its SecurityRead permission become reachable; the fan-out stage of the generated workflow splits into ServiceReliability and VulnerabilityFindings in parallel; and gate 2 fails because the agent identity does not hold SecurityRead."
          : "A context graph: the AssessCustomerExposure operation requires Exposure, which comprises concepts; capabilities supply evidence for them, and produce or fan out over runtime bindings. It compiles into the generated Java workflow: a parallel stage of six MCP lookups, a services binding, a ServiceOwnership mapper over services, a criticalServices binding, a ServiceReliability mapper, then guidance, the one LLM synthesizer, and approval."
      }
      controls={false}
      {...motion({ holdAt: part === 0 ? pause : hold })}
    >
      <Flow.Stage width={W} height={H} className="dg-loop">
        <Frame security={security} />
      </Flow.Stage>
    </Flow.Root>
  );
};
