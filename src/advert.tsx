/**
 * Booth loop for AWS re:Invent 2026: one slide per Neo4j booth theater talk
 * (booth 732, Venetian Expo Hall B), in the style of the re:Invent title
 * slide (src/reinvent.tsx). Times come from the booth schedule, 1–3 Dec 2026.
 */
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Deck, type SlideDef } from "./deck";
import { Logo } from "./brand/Blobs";
import strandsUrl from "./assets/strands-wordmark.svg";
import relateUrl from "./assets/relate-mascot.svg";
import "./reinvent.css";
import "./advert.css";

/** One run of a talk. `iso` + 24h `start`/`end` are Las Vegas local time. */
type Run = { day: string; date: string; iso: string; start: string; end: string; time: string };
type Talk = { speaker: string; title: ReactNode; runs: Run[]; accent: string; hero?: ReactNode };

const TUE = { day: "Tuesday", date: "Dec 1", iso: "2026-12-01" };
const WED = { day: "Wednesday", date: "Dec 2", iso: "2026-12-02" };
const THU = { day: "Thursday", date: "Dec 3", iso: "2026-12-03" };

/** "1:30 – 2:00 PM" from 24h times. */
const label = (start: string, end: string) => {
  const f = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return { s: `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`, pm: h >= 12 };
  };
  const a = f(start), b = f(end);
  return a.pm === b.pm ? `${a.s} – ${b.s} ${b.pm ? "PM" : "AM"}` : `${a.s} ${a.pm ? "PM" : "AM"} – ${b.s} ${b.pm ? "PM" : "AM"}`;
};
const run = (d: { day: string; date: string; iso: string }, start: string, end: string): Run => ({
  ...d, start, end, time: label(start, end),
});

// Las Vegas is on PST (UTC−8) for the whole conference.
const VEGAS = "-08:00";
const at = (iso: string, hm: string) => new Date(`${iso}T${hm}:00${VEGAS}`).getTime();

const StrandsRelate = () => (
  <div className="ad-hero">
    <img className="strands" src={strandsUrl} alt="Strands Agents" />
    <span className="plus">+</span>
    <img className="mascot" src={relateUrl} alt="Relate" />
  </div>
);

// In order of each talk's first run.
const TALKS: Talk[] = [
  {
    speaker: "Kate Smith",
    title: "Building a Knowledge Layer for AI with Neo4j",
    runs: [run(TUE, "13:30", "14:00"), run(THU, "13:30", "14:00")],
    accent: "#8fe3e8",
  },
  {
    speaker: "Jacob Dasuqi",
    title: "Financial crime hides between your systems",
    runs: [run(TUE, "14:30", "15:00"), run(WED, "14:30", "15:00")],
    accent: "#ff8a6b",
  },
  {
    speaker: "Zach Blumenfeld",
    title: "Make Your AI Agents Predictable With Graph Engineering",
    runs: [run(TUE, "15:30", "16:00"), run(WED, "16:30", "17:00")],
    accent: "#a5b4fc",
  },
  {
    speaker: "Ryan Knight",
    title: "Query Iceberg Data With Neo4j Virtual Graph",
    runs: [run(TUE, "16:30", "17:00"), run(WED, "10:30", "11:00")],
    accent: "#7cc4ff",
  },
  {
    speaker: "Jeremy Adams",
    title: (
      <>
        Build an Expert Agent with
        <br />
        AWS Strands Agents <span className="amp">&amp;</span> Neo4j Relate
      </>
    ),
    runs: [run(TUE, "17:30", "18:00"), run(WED, "17:30", "18:00")],
    accent: "#8fcb62",
    hero: <StrandsRelate />,
  },
  {
    speaker: "Ben Squire",
    title: "Run More Graph Workloads Without Adding More Operational Complexity",
    runs: [run(WED, "13:30", "14:00"), run(THU, "10:30", "11:00")],
    accent: "#f7b955",
  },
];

// ── Next talk, from the clock ───────────────────────────────────────
/**
 * The current time, refreshed every 15 s. `?now=2026-12-01T15:10` pins it
 * (read as Las Vegas time unless it carries its own offset) for checking.
 */
const PARAMS = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
const NOW_PARAM = PARAMS.get("now");
/** `?all=true` shows every talk and slot; by default only what is still to come this week. */
const SHOW_ALL = PARAMS.has("all") && !["false", "0"].includes(PARAMS.get("all") ?? "");
/** A slot stays until its end time, so a talk ON NOW keeps its slide. */
const shownRuns = (talk: Talk, now: number) => (SHOW_ALL ? talk.runs : talk.runs.filter((r) => now < at(r.iso, r.end)));
const pinned = NOW_PARAM ? new Date(/[zZ]|[+-]\d\d:\d\d$/.test(NOW_PARAM) ? NOW_PARAM : `${NOW_PARAM}${NOW_PARAM.length <= 16 ? ":00" : ""}${VEGAS}`).getTime() : NaN;
const currentTime = () => (Number.isNaN(pinned) ? Date.now() : pinned);
const useNow = () => {
  const [now, setNow] = useState(currentTime);
  useEffect(() => {
    if (!Number.isNaN(pinned)) return;
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
};

const ALL_RUNS = TALKS.flatMap((t) => t.runs);
/** The run in its slot right now, if any. */
const onNow = (now: number) => ALL_RUNS.find((r) => at(r.iso, r.start) <= now && now < at(r.iso, r.end)) ?? null;
/** The next run to start; null after the last one starts. */
const upNext = (now: number) =>
  ALL_RUNS.filter((r) => at(r.iso, r.start) > now).sort((a, b) => at(a.iso, a.start) - at(b.iso, b.start))[0] ?? null;

const until = (ms: number) => {
  const m = Math.ceil(ms / 60_000);
  if (m >= 120) return "";
  return m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim();
};

const TimeCard = ({ r, tag, now }: { r: Run; tag: "now" | "next" | null; now: number }) => {
  const soon = tag === "next" ? until(at(r.iso, r.start) - now) : "";
  return (
    <div className={`ad-time ${tag ? "next" : ""}`}>
      {tag ? (
        <div className="ad-flag">
          <span className="dot" />
          {tag === "now" ? "On now" : "Up next"}
          {soon ? <span className="soon"> · {soon}</span> : null}
        </div>
      ) : null}
      <div className="d">{r.day} · {r.date}</div>
      <div className="t">{r.time}</div>
    </div>
  );
};

/**
 * Background drift. Each layer's animation is offset by the wall clock, so
 * every slide mounts mid-drift at the same point: the background moves on
 * continuously across slide changes instead of restarting. Read the offset
 * once per mount (useDrift): recomputing it on a re-render (the 15 s clock
 * tick) would shift a running animation and make it jump.
 */
const DRIFT_A = 9_000, DRIFT_B = 13_000; // ms per leg; keep in step with advert.css
const drift = () => {
  const t = Date.now();
  return { "--drift-a": `-${t % (2 * DRIFT_A)}ms`, "--drift-b": `-${t % (2 * DRIFT_B)}ms` } as CSSProperties;
};
const useDrift = () => useState(drift)[0];

const TalkSlide = ({ talk }: { talk: Talk }) => {
  const now = useNow();
  const phase = useDrift();
  const live = onNow(now);
  const next = upNext(now);
  return (
  <section
    className={`slide rv rv-ad on-dark ${talk.hero ? "has-hero" : ""}`}
    style={{ "--acc": talk.accent, ...phase } as CSSProperties}
  >
    <div className="ad-glow" />
    <div className="ad-event">
      <span>AWS re:Invent 2026 · Las Vegas</span>
      <span><b>Neo4j booth theater</b> · 30-minute talks</span>
    </div>
    <div className="ad-main">
      {talk.hero}
      <h1>{talk.title}</h1>
      <div className="ad-speaker">{talk.speaker}</div>
    </div>
    <div className="ad-times">
      {shownRuns(talk, now).map((r) => (
        <TimeCard key={r.iso} r={r} tag={r === live ? "now" : r === next ? "next" : null} now={now} />
      ))}
    </div>
    <div className="ad-bar">
      <div className="where">
        <b>Neo4j booth 732</b> · Venetian Expo Hall B
      </div>
      <Logo height={34} />
    </div>
  </section>
  );
};

const talkSlide = (talk: Talk): SlideDef => ({
  // In ?loop=N mode, a slide carrying an ON NOW or UP NEXT tag holds twice as long.
  loopHold: () => {
    const now = currentTime();
    return talk.runs.some((r) => r === onNow(now) || r === upNext(now)) ? 2 : 1;
  },
  render: () => <TalkSlide talk={talk} />,
});

/** Shown by default once every booth talk has finished. */
const WrapSlide = () => {
  const phase = useDrift();
  return (
  <section className="slide rv rv-ad on-dark" style={{ "--acc": "#8fe3e8", ...phase } as CSSProperties}>
    <div className="ad-glow" />
    <div className="ad-event">
      <span>AWS re:Invent 2026 · Las Vegas</span>
      <span><b>Neo4j booth theater</b></span>
    </div>
    <div className="ad-main">
      <h1>That's a wrap for the booth theater</h1>
      <div className="ad-speaker">Thanks for joining us</div>
    </div>
    <div className="ad-bar">
      <div className="where">
        <b>Neo4j booth 732</b> · Venetian Expo Hall B
      </div>
      <Logo height={34} />
    </div>
  </section>
  );
};
const WRAP: SlideDef[] = [{ render: () => <WrapSlide /> }];

/**
 * The booth deck. By default it drops talks with no slot left this week and
 * re-checks every 15 s, so it can run all day; `?all=true` keeps every talk.
 */
export const AdvertDeck = () => {
  const now = useNow();
  const shown = SHOW_ALL ? TALKS : TALKS.filter((t) => shownRuns(t, now).length > 0);
  const key = shown.map((t) => t.speaker).join("|");
  // Rebuild the slide list only when the set of talks changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const slides = useMemo(() => (shown.length ? shown.map(talkSlide) : WRAP), [key]);
  return <Deck slides={slides} />;
};
