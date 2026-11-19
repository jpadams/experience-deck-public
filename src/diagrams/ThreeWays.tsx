/**
 * Three ways to decide a credit-limit request — the demo's three versions as
 * horizontal lanes. Every piece is exported so later slides can reuse a single
 * lane (e.g. <NoulLane />) or the primitives (Lane, Box, Arrow) on their own.
 */
import type { ReactNode } from "react";

export type LaneKind = "agent" | "choice" | "noul";
type BoxTone = "plain" | "agent" | "code" | "jev" | "out";

export const Arrow = ({ both = false }: { both?: boolean }) => (
  <span className="tw-arrow" aria-hidden>{both ? "⇄" : "→"}</span>
);

export const Box = ({
  tone = "plain",
  title,
  sub,
  grow = 1,
  children,
}: {
  tone?: BoxTone;
  title: ReactNode;
  sub?: ReactNode;
  grow?: number;
  children?: ReactNode;
}) => (
  <div className={`tw-box ${tone}`} style={{ flex: grow }}>
    <div className="tw-bt">{title}</div>
    {sub && <div className="tw-bs">{sub}</div>}
    {children}
  </div>
);

export const Lane = ({
  kind,
  title,
  note,
  dim = false,
  crossed = false,
  children,
}: {
  kind: LaneKind;
  title: ReactNode;
  note?: ReactNode;
  dim?: boolean;
  crossed?: boolean;
  children: ReactNode;
}) => (
  <section className={`tw-lane ${kind}`} data-dim={dim ? "true" : "false"} data-crossed={crossed ? "true" : "false"}>
    <header>
      <span className="tw-lt">{title}</span>
      {note && <span className="tw-note">{note}</span>}
    </header>
    <div className="tw-row">{children}</div>
    <svg className="tw-x" aria-hidden>
      <line x1="1.5%" y1="8%" x2="98.5%" y2="92%" pathLength={1} />
      <line x1="98.5%" y1="8%" x2="1.5%" y2="92%" pathLength={1} />
    </svg>
  </section>
);

// ── The three lanes ─────────────────────────────────────────────────

type LaneProps = { dim?: boolean; crossed?: boolean };

export const AgentLane = ({ dim, crossed }: LaneProps) => (
  <Lane kind="agent" title="1 · Claude agent" note="chooses graph queries at runtime" dim={dim} crossed={crossed}>
    <Box title="Credit-limit request" grow={0.8} />
    <Arrow />
    <Box tone="agent" title="Claude" sub="picks the next tool every turn" />
    <Arrow both />
    <Box title="Tools + Neo4j graph" sub="gathers evidence as it goes" />
    <Arrow />
    <Box tone="out" title="Recommends a decision" grow={0.9} />
  </Lane>
);

export const ChoiceLane = ({ dim, crossed }: LaneProps) => (
  <Lane kind="choice" title="2 · Jev · one Choice" note="queries prefetched upstream" dim={dim} crossed={crossed}>
    <Box tone="code" title="10 Cypher queries" sub="reused from successful agent runs" />
    <Arrow />
    <Box tone="jev" title="Jev reads the whole bundle" sub="one typed Choice question" grow={1.2} />
    <Arrow />
    <Box tone="out" title="Approve · Reject · Escalate" />
  </Lane>
);

export const GUARDS = [
  "Reject by written rules",
  "Escalate on code facts",
  "Escalate on Jev judgments or uncertainty",
  "Otherwise approve",
];

export const NoulLane = ({ dim, crossed }: LaneProps) => (
  <Lane kind="noul" title="3 · Jev · one Noul per item" note="queries prefetched upstream" dim={dim} crossed={crossed}>
    <Box tone="code" title="Same 10 Cypher queries" grow={0.8} />
    <Arrow />
    <div className="tw-stack" style={{ flex: 1.3 }}>
      <Box tone="code" title="Code computes policy facts" />
      <Box
        tone="jev"
        title="Jev answers one Noul per item"
        sub="Unresolved ticket? Unmet condition? Unexplained alert? Comparable precedent? · one request"
      />
    </div>
    <Arrow />
    <Box tone="code" title="Ordered guards, in code" grow={1.3}>
      <ol className="tw-guards">
        {GUARDS.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ol>
      <div className="tw-bs">Escalations go to Claude with the relevant policy.</div>
    </Box>
  </Lane>
);

/**
 * All three lanes. `focus` dims the others, for walking through one at a time;
 * `crossed` draws a red X over the given lanes (it animates in when toggled on).
 */
export const ThreeWays = ({
  show = ["agent", "choice", "noul"],
  focus,
  crossed = [],
}: {
  show?: LaneKind[];
  focus?: LaneKind;
  crossed?: LaneKind[];
}) => {
  const dim = (k: LaneKind) => focus !== undefined && focus !== k;
  const x = (k: LaneKind) => crossed.includes(k);
  return (
    <div className="tw">
      {show.includes("agent") && <AgentLane dim={dim("agent")} crossed={x("agent")} />}
      {show.includes("choice") && <ChoiceLane dim={dim("choice")} crossed={x("choice")} />}
      {show.includes("noul") && <NoulLane dim={dim("noul")} crossed={x("noul")} />}
    </div>
  );
};
