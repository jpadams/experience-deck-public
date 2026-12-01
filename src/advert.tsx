/**
 * Booth loop for AWS re:Invent 2026: one slide per Neo4j booth theater talk
 * (booth 732, Venetian Expo Hall B), in the style of the re:Invent title
 * slide (src/reinvent.tsx). Times come from the booth schedule, 1–3 Dec 2026.
 */
import type { CSSProperties, ReactNode } from "react";
import type { SlideDef } from "./deck";
import { Logo } from "./brand/Blobs";
import strandsUrl from "./assets/strands-wordmark.svg";
import relateUrl from "./assets/relate-mascot.svg";
import "./reinvent.css";
import "./advert.css";

type Run = { day: string; date: string; time: string };
type Talk = { speaker: string; title: ReactNode; runs: Run[]; accent: string; hero?: ReactNode };

const TUE = { day: "Tuesday", date: "Dec 1" };
const WED = { day: "Wednesday", date: "Dec 2" };
const THU = { day: "Thursday", date: "Dec 3" };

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
    runs: [{ ...TUE, time: "1:30 – 2:00 PM" }, { ...THU, time: "1:30 – 2:00 PM" }],
    accent: "#8fe3e8",
  },
  {
    speaker: "Jacob Dasuqi",
    title: "Financial crime hides between your systems",
    runs: [{ ...TUE, time: "2:30 – 3:00 PM" }, { ...WED, time: "2:30 – 3:00 PM" }],
    accent: "#ff8a6b",
  },
  {
    speaker: "Zach Blumenfeld",
    title: "Make Your AI Agents Predictable With Graph Engineering",
    runs: [{ ...TUE, time: "3:30 – 4:00 PM" }, { ...WED, time: "4:30 – 5:00 PM" }],
    accent: "#a5b4fc",
  },
  {
    speaker: "Ryan Knight",
    title: "Query Iceberg Data With Neo4j Virtual Graph",
    runs: [{ ...TUE, time: "4:30 – 5:00 PM" }, { ...WED, time: "10:30 – 11:00 AM" }],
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
    runs: [{ ...TUE, time: "5:30 – 6:00 PM" }, { ...WED, time: "5:30 – 6:00 PM" }],
    accent: "#8fcb62",
    hero: <StrandsRelate />,
  },
  {
    speaker: "Ben Squire",
    title: "Run More Graph Workloads Without Adding More Operational Complexity",
    runs: [{ ...WED, time: "1:30 – 2:00 PM" }, { ...THU, time: "10:30 – 11:00 AM" }],
    accent: "#f7b955",
  },
];

const TalkSlide = ({ talk }: { talk: Talk }) => (
  <section
    className={`slide rv rv-ad on-dark ${talk.hero ? "has-hero" : ""}`}
    style={{ "--acc": talk.accent } as CSSProperties}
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
      {talk.runs.map((r) => (
        <div className="ad-time" key={r.day}>
          <div className="d">{r.day} · {r.date}</div>
          <div className="t">{r.time}</div>
        </div>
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

export const slides: SlideDef[] = TALKS.map((talk) => ({ render: () => <TalkSlide talk={talk} /> }));
