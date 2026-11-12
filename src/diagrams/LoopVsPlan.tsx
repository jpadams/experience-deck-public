import "./diagrams.css";

/**
 * Demo cue: version 1 (left) and version 2 (right) of the NODES context-graph demo.
 * Tool chips are the stage-1 MCP tool set of jpadams/context-graph-demo (branch jev);
 * USED marks the tools Claude actually called on the 14 labeled cases (cases that used
 * each tool), the desire path that became the fixed evidence plan.
 * Left: an LLM with tools in a loop — the model picks the next MCP
 * tool every turn (tool list from the credit-decision demo's context-graph
 * server). Right: the same job as code plus a classifier — Cypher and Python
 * in a fixed order, then one typed question to Jev, escalating to an LLM only
 * on low confidence. Static; 1400 design units, units are px.
 */
const W = 1400;
const H = 500;

const TOOLS = [
  "search_customer", "get_customer_decisions",
  "find_similar_decisions", "find_precedents",
  "get_causal_chain", "record_decision",
  "detect_fraud_patterns", "find_decision_community",
  "get_policy", "execute_cypher",
  "get_schema",
];
const LONG_TOOL = "find_accounts_with_high_shared_transaction_volume";
// eval_20261112_130658 (context-graph-demo, stage-1 tool set, Claude Sonnet 5.5)
const USED: Record<string, string> = {
  search_customer: "14",
  get_policy: "14",
  find_precedents: "13",
  detect_fraud_patterns: "12",
  execute_cypher: "4",
  get_customer_decisions: "1",
};

const MCP = { x: 300, y: 70, w: 404, h: 340 };
const COL_W = 186, ROW_H = 40, CHIP_H = 30;
const chip = (i: number) => ({ x: MCP.x + 12 + (i % 2) * (COL_W + 8), y: MCP.y + 40 + Math.floor(i / 2) * ROW_H });
const LLM = { x: 140, y: 255, r: 70 };

const PLAN = [
  { k: "code", t: "Cypher", d: "resolve the customer" },
  { k: "code", t: "Cypher", d: "10 retrievals · the tools that mattered" },
  { k: "code", t: "Python", d: "policy arithmetic" },
  { k: "jev", t: "Jev", d: "one choice(yes, no, needs_llm)" },
  { k: "code", t: "Python", d: "route on confidence ≥ 0.6" },
];
const PX = 770, PW = 470, PY0 = 70, PH = 54, PGAP = 22;
const py = (i: number) => PY0 + i * (PH + PGAP);

export const LoopVsPlan = () => (
  <div className="dg-loop" style={{ position: "relative", aspectRatio: `${W} / ${H}` }}>
    <svg viewBox={`0 0 ${W} ${H}`} className="dg-svg lp-svg" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <marker id="lp-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--fg-tertiary)" />
        </marker>
        <marker id="lp-head-coral" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--coral)" />
        </marker>
      </defs>

      {/* ── left: LLM with tools in a loop ── */}
      <text className="lp-head" x={20} y={28}>1 · Claude with tools in a loop</text>
      <rect className="lp-mcp" x={MCP.x} y={MCP.y} width={MCP.w} height={MCP.h} rx={16} />
      <text className="lp-mcp-label" x={MCP.x + 14} y={MCP.y + 24}>MCP · context-graph</text>
      <text className="lp-used-key" x={MCP.x + MCP.w - 14} y={MCP.y + 24} textAnchor="end">cases that used it, of 14</text>
      {TOOLS.map((name, i) => {
        const c = chip(i);
        const used = USED[name];
        return (
          <g key={name}>
            <rect className={`lp-tool ${used ? "used" : "unused"}`} x={c.x} y={c.y} width={COL_W} height={CHIP_H} rx={8} />
            <text className={`lp-tool-t ${used ? "used" : "unused"}`} x={c.x + 10} y={c.y + 20}>{name}</text>
            {used ? (
              <g>
                <circle className="lp-used-b" cx={c.x + COL_W - 2} cy={c.y + 2} r={11} />
                <text className="lp-used-n" x={c.x + COL_W - 2} y={c.y + 6.5} textAnchor="middle">{used}</text>
              </g>
            ) : null}
          </g>
        );
      })}
      {(() => {
        const c = chip(TOOLS.length + 1);
        return (
          <g>
            <rect className="lp-tool unused" x={MCP.x + 12} y={c.y} width={COL_W * 2 + 8} height={CHIP_H} rx={8} />
            <text className="lp-tool-t unused" x={MCP.x + 22} y={c.y + 20}>{LONG_TOOL}</text>
          </g>
        );
      })()}
      <circle className="lp-llm" cx={LLM.x} cy={LLM.y} r={LLM.r} />
      <text className="lp-llm-t" x={LLM.x} y={LLM.y + 2} textAnchor="middle">LLM</text>
      <text className="lp-llm-s" x={LLM.x} y={LLM.y + 24} textAnchor="middle">claude-sonnet-5-5</text>
      <path className="lp-arrow" d={`M ${LLM.x + 50} ${LLM.y - 50} C 230 140, 260 140, ${MCP.x - 8} 160`} markerEnd="url(#lp-head)" />
      <text className="lp-note" x={232} y={128} textAnchor="middle">which tool next?</text>
      <path className="lp-arrow" d={`M ${MCP.x - 8} 350 C 260 370, 230 370, ${LLM.x + 50} ${LLM.y + 50}`} markerEnd="url(#lp-head)" />
      <text className="lp-note" x={170} y={392} textAnchor="middle">result → read → decide again</text>
      <path className="lp-loop" d={`M ${LLM.x - 40} ${LLM.y + 58} C ${LLM.x - 140} ${LLM.y + 120}, ${LLM.x - 140} ${LLM.y - 120}, ${LLM.x - 40} ${LLM.y - 58}`} markerEnd="url(#lp-head-coral)" />
      <text className="lp-caption" x={20} y={H - 18}>The model chooses the path, every run. A few tools do the work.</text>

      {/* divider */}
      <line className="lp-divider" x1={720} y1={50} x2={720} y2={H - 40} />

      {/* ── right: code plus a classifier model ── */}
      <text className="lp-head" x={PX - 20} y={28}>2 · 10 queries + one Jev Choice</text>
      {PLAN.map((p, i) => (
        <g key={i}>
          <rect className={`lp-step ${p.k}`} x={PX} y={py(i)} width={PW} height={PH} rx={12} />
          <text className={`lp-step-t ${p.k}`} x={PX + 18} y={py(i) + 33}>{p.t}</text>
          <text className="lp-step-d" x={PX + 110} y={py(i) + 33}>{p.d}</text>
          {i < PLAN.length - 1 ? (
            <line className="lp-arrow" x1={PX + PW / 2} y1={py(i) + PH + 3} x2={PX + PW / 2} y2={py(i + 1) - 4} markerEnd="url(#lp-head)" />
          ) : null}
        </g>
      ))}
      <path className="lp-arrow dashed" d={`M ${PX + PW + 6} ${py(4) + PH / 2} L ${PX + PW + 70} ${py(4) + PH / 2}`} markerEnd="url(#lp-head)" />
      <text className="lp-esc" x={PX + PW + 78} y={py(4) + PH / 2 - 4}>escalate</text>
      <text className="lp-esc" x={PX + PW + 78} y={py(4) + PH / 2 + 16}>to an LLM</text>
      <text className="lp-caption" x={PX - 20} y={H - 18}>Code fixes the path. One Jev Choice reads it all and decides.</text>
    </svg>
  </div>
);
