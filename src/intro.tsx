/**
 * Intro to Neo4j: the labeled property graph, basic Cypher, vector
 * embeddings, and hybrid vector + graph retrieval (GraphRAG). It sets up a
 * low-code Aura Agent workshop, so it stops at the building blocks: the
 * three Aura Agent tool types map onto the queries shown here.
 *
 * One running example throughout (src/diagrams/IntroGraph.tsx): people,
 * projects and skills, the same shape as the Aura Agent getting-started
 * employee graph. Swap it if the workshop dataset differs.
 *
 * Facts checked Dec 2026 against neo4j.com docs:
 *  - SEARCH clause: Cypher 25, vector indexes from Neo4j 2026.01;
 *    db.index.vector.queryNodes is the older procedure form.
 *  - ai.text.embed (GenAI plugin, 2025.11+) replaces genai.vector.encode.
 *  - Aura Agent tools: Cypher Template, Similarity Search, Text2Cypher;
 *    external agents deploy as an authenticated REST endpoint or MCP server.
 */
import type { ReactNode } from "react";
import type { SlideDef } from "./deck";
import { Frag, useStep } from "./deck";
import { Code, Slide } from "./ui";
import { Logo } from "./brand/Blobs";
import type { Tone } from "./brand/Blobs";
import { IntroGraph } from "./diagrams/IntroGraph";
import { EmbedSpace } from "./diagrams/EmbedSpace";
import "./intro.css";

const FOOTER = "Intro to Neo4j, Cypher & GraphRAG";

const S = (p: {
  children: ReactNode;
  kicker?: string;
  tone?: Tone;
  className?: string;
  blobs?: boolean;
}) => <Slide footerText={FOOTER} {...p} />;

/** A result grid, like Neo4j Browser's table view. */
const Result = ({ cols, rows, dimFrom, compact }: { cols: string[]; rows: ReactNode[][]; dimFrom?: number; compact?: boolean }) => (
  <table className={`in-result${compact ? " compact" : ""}`}>
    <thead>
      <tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr>
    </thead>
    <tbody>
      {rows.map((r, i) => (
        <tr key={i} className={dimFrom !== undefined && i >= dimFrom ? "dim" : ""}>
          {r.map((c, j) => <td key={j}>{c}</td>)}
        </tr>
      ))}
    </tbody>
  </table>
);

/** Section divider (template TITLE_1 layout). */
const Section = ({ n, title, bridge }: { n: string; title: string; bridge: ReactNode }) => (
  <S tone="cream" className="statement in-section">
    <p className="in-section-n">{n}</p>
    <h1>{title}</h1>
    <p className="in-bridge">{bridge}</p>
  </S>
);

// ═══════════════════════════════════════════════════════════════════
// OPENING
// ═══════════════════════════════════════════════════════════════════

const TitleSlide = () => (
  <Slide tone="navy">
    <Logo height={44} />
    <h1 style={{ maxWidth: 1300, fontSize: 84, lineHeight: 1.05 }}>From Graphs to GraphRAG</h1>
    <p className="lead" style={{ maxWidth: 1200, fontSize: 36 }}>
      Neo4j, Cypher and vector search: the building blocks of an Aura Agent
    </p>
    <p className="small byline" style={{ marginTop: 8, fontSize: 30 }}>Jeremy Adams · Neo4j</p>
  </Slide>
);

const AGENDA = [
  "The property graph model",
  "Cypher: asking the graph",
  "Vectors: searching by meaning",
  "GraphRAG: vectors + graph",
  "From building blocks to Aura Agent",
];
const AgendaSlide = () => (
  <S tone="teal" kicker="TODAY">
    <ol className="agenda" style={{ marginLeft: 520, marginTop: 150, gap: 12 }}>
      {AGENDA.map((a, i) => (
        <li key={a}>
          <span className="n">{String(i + 1).padStart(2, "0")}</span>
          <span>{a}</span>
        </li>
      ))}
    </ol>
  </S>
);

const QUESTIONS = [
  "Who on my team has done something like this before?",
  "Which customers share a device, an address, a card?",
  "If this supplier fails, what ships late?",
  "Which documents mention this contract, and who signed it?",
];
const WhyGraphsSlide = () => (
  <S kicker="WHY GRAPHS">
    <h2>The questions that matter are about connections</h2>
    <div className="row grow" style={{ alignItems: "center", paddingBottom: 40 }}>
      <div className="col" style={{ flex: 1.15 }}>
        <ul className="in-qs">
          {QUESTIONS.map((q, i) => (
            <Frag key={q} at={i} mode="dim">
              <li>{q}</li>
            </Frag>
          ))}
        </ul>
      </div>
      <div className="col" style={{ gap: 18 }}>
        <Frag at={4}>
          <div className="card">
            <h3>In tables</h3>
            <p>Connections are rebuilt at query time: foreign keys, join tables, a JOIN per hop.</p>
          </div>
        </Frag>
        <Frag at={5}>
          <div className="card accent">
            <h3>In a graph</h3>
            <p>Connections are stored as data. Following one is a pointer hop, so ten hops is just a longer path.</p>
          </div>
        </Frag>
      </div>
    </div>
  </S>
);

// ═══════════════════════════════════════════════════════════════════
// 01 THE PROPERTY GRAPH MODEL
// ═══════════════════════════════════════════════════════════════════

const ModelSection = () => (
  <Section n="01" title="The property graph model" bridge="If you can draw it on a whiteboard, you've already modeled it." />
);

const LPG_PARTS = [
  { h: "Nodes", p: "The things: people, projects, skills." },
  { h: "Labels", p: "What kind of thing. A node can have several." },
  { h: "Relationships", p: "How things connect. Always typed and directed." },
  { h: "Properties", p: "Key–value details, on nodes…" },
  { h: "…and on relationships", p: "Alice was the lead on Fraud Graph." },
];
const LpgSlide = () => {
  const step = useStep();
  return (
    <S kicker="THE LABELED PROPERTY GRAPH" className="wide">
      <h2>Four building blocks</h2>
      <div className="row in-graph-row">
        <div className="in-graph">
          <IntroGraph
            names
            labels={step >= 1}
            rels={step >= 2}
            relTypes={step >= 2}
            nodeProps={step >= 3}
            relProps={step >= 4}
          />
        </div>
        <ol className="in-legend">
          {LPG_PARTS.map((x, i) => (
            <Frag key={x.h} at={i} mode="dim">
              <li>
                <h3>{x.h}</h3>
                <p>{x.p}</p>
              </li>
            </Frag>
          ))}
        </ol>
      </div>
    </S>
  );
};

const WhiteboardSlide = () => {
  const step = useStep();
  const cls = (k: "noun" | "verb" | "prop", at: number) => `in-w ${k}${step >= at ? " on" : ""}`;
  return (
    <S kicker="THE WHITEBOARD IS THE MODEL">
      <h2>Say it as a sentence, and the model falls out</h2>
      <div className="grow in-center">
        <p className="in-sentence">
          <span className={cls("noun", 1)}>Alice</span>, a{" "}
          <span className={cls("prop", 3)}>data engineer</span>,{" "}
          <span className={cls("verb", 2)}>worked on</span> the{" "}
          <span className={cls("noun", 1)}>Fraud Graph</span> project as{" "}
          <span className={cls("prop", 3)}>lead</span>, and{" "}
          <span className={cls("verb", 2)}>knows</span>{" "}
          <span className={cls("noun", 1)}>GenAI</span>.
        </p>
        <div className="in-keys">
          <Frag at={1}><span className="in-key noun">nouns → nodes</span></Frag>
          <Frag at={2}><span className="in-key verb">verbs → relationships</span></Frag>
          <Frag at={3}><span className="in-key prop">details → properties</span></Frag>
        </div>
      </div>
      <Frag at={4}>
        <p className="lead">No normalization step, no join tables. The diagram you sketch is the schema you store.</p>
      </Frag>
    </S>
  );
};

// ═══════════════════════════════════════════════════════════════════
// 02 CYPHER
// ═══════════════════════════════════════════════════════════════════

const CypherSection = () => (
  <Section n="02" title="Cypher: asking the graph" bridge="You drew circles and arrows. Cypher lets you type them." />
);

const PatternSlide = () => {
  const step = useStep();
  const on = (at: number) => (step >= at ? " on" : "");
  return (
    <S kicker="CYPHER IS ASCII ART" className="wide">
      <h2>A query is a picture of what you're looking for</h2>
      <p className="in-pattern">
        <span className={`pn node${on(1)}`}>
          (a<span className={`pn label${on(2)}`}>:Person</span>{" "}
          <span className={`pn prop${on(4)}`}>{"{name: 'Alice'}"}</span>)
        </span>
        <span className={`pn rel${on(3)}`}>-[:WORKED_ON]-&gt;</span>
        <span className={`pn node${on(1)}`}>
          (p<span className={`pn label${on(2)}`}>:Project</span>)
        </span>
      </p>
      <div className="row in-graph-row">
        <ul className="in-anatomy">
          <Frag at={1} mode="dim"><li><code>( )</code> a node, <code>a</code> and <code>p</code> are variables</li></Frag>
          <Frag at={2} mode="dim"><li><code>:Person</code> a label</li></Frag>
          <Frag at={3} mode="dim"><li><code>-[:WORKED_ON]-&gt;</code> a relationship: type and direction</li></Frag>
          <Frag at={4} mode="dim"><li><code>{"{name: 'Alice'}"}</code> properties to match</li></Frag>
        </ul>
        <div className="in-graph sm">
          <IntroGraph hi={step >= 1 ? ["alice", "fraud", "a-fraud"] : undefined} />
        </div>
      </div>
    </S>
  );
};

const WriteSlide = () => (
  <S kicker="WRITING DATA">
    <h2>Create the picture, piece by piece</h2>
    <div className="row" style={{ alignItems: "flex-start" }}>
      <Code>{`
MERGE (a:Person {name: 'Alice'})
  SET a.role = 'Data Engineer'
MERGE (p:Project {name: 'Fraud Graph'})
MERGE (a)-[:WORKED_ON {role: 'lead'}]->(p)
MERGE (s:Skill {name: 'GenAI'})
MERGE (a)-[:KNOWS]->(s)
`}</Code>
      <div className="col">
        <div className="card">
          <h3><code>CREATE</code></h3>
          <p>Always makes something new. Run it twice, get two Alices.</p>
        </div>
        <div className="card accent">
          <h3><code>MERGE</code></h3>
          <p>Match the pattern if it exists, create it if it doesn't. Safe to re-run, which is what you want when loading data.</p>
        </div>
        <p className="small muted">In the workshop the data is already loaded. You'll mostly read.</p>
      </div>
    </div>
  </S>
);

const ReadSlide = () => {
  const step = useStep();
  return (
    <S kicker="READING DATA" className="wide">
      <h2>MATCH a pattern, filter it, RETURN what you need</h2>
      <div className="row in-graph-row">
        <div className="col" style={{ flex: 0.95 }}>
          <Code>{`
MATCH (p:Person)-[:KNOWS]->(s:Skill)
WHERE s.name = 'Python'
RETURN p.name
`}</Code>
          <Frag at={1}>
            <Result cols={["p.name"]} rows={[["\"Chen\""], ["\"Bob\""]]} />
          </Frag>
        </div>
        <div className="in-graph sm">
          <IntroGraph hi={step >= 1 ? ["chen", "bob", "python", "c-python", "b-python"] : undefined} />
        </div>
      </div>
    </S>
  );
};

const MultiHopSlide = () => {
  const step = useStep();
  return (
    <S kicker="MULTI-HOP" className="wide">
      <h2>Who has Alice worked with, and what do they know?</h2>
      <div className="row in-graph-row">
        <div className="col" style={{ flex: 1.1 }}>
          <Code>{`
MATCH (alice:Person {name: 'Alice'})
      -[:WORKED_ON]->(proj:Project)
      <-[:WORKED_ON]-(peer:Person)
      -[:KNOWS]->(skill:Skill)
RETURN peer.name, proj.name,
       collect(skill.name) AS skills
`}</Code>
          <Frag at={1}>
            <Result cols={["peer.name", "proj.name", "skills"]} rows={[["\"Chen\"", "\"Fraud Graph\"", "[\"GenAI\", \"Python\"]"]]} />
          </Frag>
          <Frag at={2}>
            <p className="small">
              Three hops, read left to right. In SQL that's a chain of JOINs through two join tables.
            </p>
          </Frag>
        </div>
        <div className="in-graph sm">
          <IntroGraph hi={step >= 1 ? ["alice", "a-fraud", "fraud", "c-fraud", "chen", "c-genai", "genai", "c-python", "python"] : undefined} />
        </div>
      </div>
    </S>
  );
};

const ParamsSlide = () => (
  <S kicker="PARAMETERS + AGGREGATION">
    <h2>Make it reusable: swap the literal for a <code>$parameter</code></h2>
    <div className="row" style={{ alignItems: "flex-start" }}>
      <div className="col">
        <Code mark="$skillName">{`
MATCH (p:Person)-[:KNOWS]->(s:Skill {name: $skillName})
RETURN count(p) AS numberOfPeople
`}</Code>
        <Result cols={["$skillName", "numberOfPeople"]} rows={[["\"Python\"", "2"], ["\"GenAI\"", "2"], ["\"Cypher\"", "1"]]} />
      </div>
      <div className="col" style={{ flex: 0.8 }}>
        <Frag at={1}>
          <div className="card accent">
            <span className="tag teal">Hold onto this</span>
            <h3>A parameterized query is a tool</h3>
            <p>
              Give it a name and a description, and an agent can call it with the
              right <code>$skillName</code>. In Aura Agent that's a <strong>Cypher Template</strong>.
            </p>
          </div>
        </Frag>
        <Frag at={2}>
          <p className="small muted">And notice: <code>count()</code> gives an exact answer. Keep that in mind when we get to vectors.</p>
        </Frag>
      </div>
    </div>
  </S>
);

// ═══════════════════════════════════════════════════════════════════
// 03 VECTORS
// ═══════════════════════════════════════════════════════════════════

const ExactVsFuzzySlide = () => (
  <S tone="teal" blobs={false} kicker="THE CATCH">
    <div className="grow in-center" style={{ alignItems: "flex-start", gap: 34 }}>
      <p className="claim">Cypher is exact. <em>People aren't.</em></p>
      <div className="in-mismatch">
        <div>
          <span className="in-mm-k">they ask</span>
          <p className="lead">“Who's caught payment fraud before?”</p>
        </div>
        <div>
          <span className="in-mm-k">the data says</span>
          <p className="lead">“Real-time detection of suspicious card transactions”</p>
        </div>
      </div>
      <Frag at={1}>
        <p className="lead" style={{ fontSize: 34 }}>
          No shared keywords, so <code>WHERE description CONTAINS 'fraud'</code> misses it. We need to match on <em>meaning</em>.
        </p>
      </Frag>
    </div>
  </S>
);

const VectorSection = () => (
  <Section n="03" title="Vectors: searching by meaning" bridge="Turn text into numbers, so 'similar' becomes 'nearby'." />
);

const EmbeddingSlide = () => {
  const step = useStep();
  return (
    <S kicker="EMBEDDINGS" className="wide">
      <div className="in-embed-head">
        <h2>Similar meaning, nearby numbers</h2>
        <p className="in-embed-fn">
          <span>“Real-time detection of suspicious card transactions”</span>
          <span className="arrow">→ embedding model →</span>
          <code>[0.021, -0.113, 0.087, … ]</code>
        </p>
      </div>
      <div className="grow in-center">
        <EmbedSpace part={step} />
      </div>
      <Frag at={2}>
        <p className="small">
          A vector search returns the <strong>top K</strong> nearest neighbors to the question, whatever words they use.
        </p>
      </Frag>
    </S>
  );
};

const StoreVectorsSlide = () => (
  <S kicker="VECTORS LIVE IN THE GRAPH" className="wide">
    <h2>An embedding is just another property</h2>
    <div className="row in-graph-row">
      <div className="col" style={{ flex: 1.15 }}>
        <Code small title="1 · embed the text, store it on the node">{`
MATCH (p:Project)
SET p.embedding = ai.text.embed(p.description, 'OpenAI',
      {token: $key, model: 'text-embedding-3-small'})
`}</Code>
        <Code small title="2 · index the vectors so search is fast">{`
CREATE VECTOR INDEX project_embeddings IF NOT EXISTS
FOR (p:Project) ON p.embedding
OPTIONS {indexConfig: {
  \`vector.dimensions\`: 1536,
  \`vector.similarity_function\`: 'cosine'}}
`}</Code>
        <p className="tiny muted">
          Often the data arrives already embedded. What matters: which model made the vectors, and how many dimensions they have.
        </p>
      </div>
      <div className="in-graph sm">
        <IntroGraph vectors hi={["fraud", "supply"]} />
      </div>
    </div>
  </S>
);

const SearchSlide = () => (
  <S kicker="VECTOR SEARCH IN CYPHER">
    <h2>Embed the question, then find its nearest neighbors</h2>
    <div className="row" style={{ alignItems: "flex-start" }}>
      <div className="col" style={{ flex: 1.35 }}>
        <Code mark={["SEARCH", "VECTOR INDEX", "SCORE AS"]}>{`
WITH ai.text.embed($question, 'OpenAI',
       {token: $key, model: 'text-embedding-3-small'}) AS q
MATCH (p:Project)
  SEARCH p IN (
    VECTOR INDEX project_embeddings
    FOR q
    LIMIT 3
  ) SCORE AS score
RETURN p.name, p.description, score
`}</Code>
        <p className="tiny muted">
          <code>SEARCH</code> needs Cypher 25 on Neo4j 2026.01 or later (prefix the query with <code>CYPHER 25</code> if your database defaults to Cypher 5).
          <br />
          Older servers use a procedure: <code>db.index.vector.queryNodes('project_embeddings', 3, q)</code>
        </p>
      </div>
      <div className="col">
        <div className="card">
          <h3>Same model, both sides</h3>
          <p>The question must be embedded with the same model and dimensions as the stored vectors, or the distances mean nothing.</p>
        </div>
        <Frag at={1}>
          <div className="card accent">
            <span className="tag teal">Aura Agent</span>
            <h3>This is a Similarity Search tool</h3>
            <p>You pick the embedding provider and model, the index name, and top K. Aura embeds the question for you.</p>
          </div>
        </Frag>
      </div>
    </div>
  </S>
);

// ═══════════════════════════════════════════════════════════════════
// 04 GRAPHRAG
// ═══════════════════════════════════════════════════════════════════

const LIMITS = [
  { h: "Who?", p: "A matching project description doesn't tell you who worked on it." },
  { h: "What's connected?", p: "A hit is a single node. The skills and people are one or two hops away." },
  { h: "How many?", p: "Top K is “the K closest”, never “all of them”. It can't count." },
];
const VectorLimitsSlide = () => (
  <S kicker="WHAT VECTORS ALONE MISS">
    <h2>Vector search finds similar text. Then it stops.</h2>
    <div className="row" style={{ marginTop: 40 }}>
      {LIMITS.map((l, i) => (
        <Frag key={l.h} at={i}>
          <div className="card in-limit">
            <h3>{l.h}</h3>
            <p>{l.p}</p>
          </div>
        </Frag>
      ))}
    </div>
    <Frag at={3}>
      <p className="lead">
        Every one of those answers is a <em>relationship</em>, and we already know how to follow those.
      </p>
    </Frag>
  </S>
);

const GraphRagSection = () => (
  <Section n="04" title="GraphRAG: vectors + graph" bridge="Vectors find where to start. The graph supplies the context." />
);

const RAG_STEPS = [
  { k: "Question", p: "from the user" },
  { k: "Retrieve", p: "find relevant facts in your data" },
  { k: "Augment", p: "put them in the prompt" },
  { k: "Generate", p: "the LLM answers from them" },
];
const RagSlide = () => {
  const step = useStep();
  return (
    <S kicker="RETRIEVAL-AUGMENTED GENERATION">
      <h2>The LLM doesn't know your data. So you hand it the facts.</h2>
      <div className="grow in-center">
        <div className="in-pipe">
          {RAG_STEPS.map((s, i) => (
            <div key={s.k} className={`in-pipe-box${step >= 1 && i === 1 ? " hot" : ""}${step >= 1 && i !== 1 ? " dim" : ""}`}>
              <span className="in-pipe-n">{i + 1}</span>
              <h3>{s.k}</h3>
              <p>{s.p}</p>
            </div>
          ))}
        </div>
      </div>
      <Frag at={1}>
        <p className="lead">
          The answer is only as good as step 2. <strong>GraphRAG</strong> makes retrieval use the graph: the facts <em>and how they connect</em>.
        </p>
      </Frag>
    </S>
  );
};

const HYBRID = [
  { h: "Search by meaning", p: "The vector index finds the entry point: Fraud Graph." },
  { h: "Follow relationships", p: "Who worked on it, in what role." },
  { h: "Keep going", p: "What those people know. Each hop is explicit and explainable." },
];
const HybridSlide = () => {
  const step = useStep();
  const hi =
    step >= 3 ? ["fraud", "a-fraud", "c-fraud", "alice", "chen", "a-cypher", "a-genai", "c-genai", "c-python", "cypher", "genai", "python"]
    : step >= 2 ? ["fraud", "a-fraud", "c-fraud", "alice", "chen"]
    : step >= 1 ? ["fraud"]
    : undefined;
  return (
    <S kicker="HYBRID RETRIEVAL" className="wide">
      <h2>Vector search finds the door. The graph shows the room.</h2>
      <div className="row in-graph-row">
        <div className="in-graph">
          <IntroGraph question={step >= 1 ? "hit" : "ask"} hi={hi} />
        </div>
        <ol className="in-legend">
          {HYBRID.map((x, i) => (
            <Frag key={x.h} at={i + 1} mode="dim">
              <li>
                <h3>{x.h}</h3>
                <p>{x.p}</p>
              </li>
            </Frag>
          ))}
        </ol>
      </div>
    </S>
  );
};

const HybridQuerySlide = () => (
  <S kicker="GRAPHRAG IN ONE QUERY" className="wide">
    <h2>Same picture, as Cypher</h2>
    <div className="row" style={{ alignItems: "flex-start" }}>
      <div className="col" style={{ flex: "none", width: 760 }}>
        <Code highlight={[3, 4, 5, 6]}>{`
WITH ai.text.embed($question, 'OpenAI',
       {token: $key, model: 'text-embedding-3-small'}) AS q
MATCH (proj:Project)
  SEARCH proj IN (
    VECTOR INDEX project_embeddings FOR q LIMIT 3
  ) SCORE AS score
MATCH (person:Person)-[w:WORKED_ON]->(proj)
OPTIONAL MATCH (person)-[:KNOWS]->(skill:Skill)
RETURN proj.name, person.name, w.role,
       collect(skill.name) AS skills, score
ORDER BY score DESC
`}</Code>
      </div>
      <div className="col">
        <p className="small"><strong>Highlighted:</strong> vector search picks the projects.</p>
        <p className="small"><strong>The rest:</strong> plain Cypher from section 02, walking out to people and skills.</p>
        <Frag at={1}>
          <Result
            cols={["proj.name", "person.name", "w.role", "skills"]}
            rows={[
              ["\"Fraud Graph\"", "\"Alice\"", "\"lead\"", "[\"GenAI\", \"Cypher\"]"],
              ["\"Fraud Graph\"", "\"Chen\"", "null", "[\"GenAI\", \"Python\"]"],
              ["\"Supply Map\"", "\"Bob\"", "null", "[\"Python\"]"],
            ]}
            dimFrom={2}
            compact
          />
          <p className="tiny muted">score column not shown · top K returns the nearest K even when they match weakly, so Supply Map still comes back, with a low score</p>
        </Frag>
        <Frag at={2}>
          <p className="small">
            That table is what goes into the LLM's prompt: grounded, connected, and every fact traceable to a node.
          </p>
        </Frag>
      </div>
    </div>
  </S>
);

// ═══════════════════════════════════════════════════════════════════
// 05 FROM BUILDING BLOCKS TO AURA AGENT
// ═══════════════════════════════════════════════════════════════════

const AgentSection = () => (
  <Section n="05" title="From building blocks to Aura Agent" bridge="Everything you just saw becomes a tool an agent can choose." />
);

const AgentLoopSlide = () => (
  <S kicker="WHAT AN AGENT IS">
    <h2>An LLM, some instructions, and tools it can choose to call</h2>
    <div className="grow in-center">
      <div className="in-loop">
        <div className="in-loop-box q">
          <h3>Question</h3>
          <p>“Who could help with a payment-fraud project?”</p>
        </div>
        <span className="in-loop-arrow">→</span>
        <div className="in-loop-box llm">
          <h3>LLM + instructions</h3>
          <p>Reads the tool names and descriptions, decides which to call and with what parameters.</p>
        </div>
        <span className="in-loop-arrow both">⇄</span>
        <div className="in-loop-box tools">
          <h3>Tools</h3>
          <p>Each runs a query against your graph and returns the rows.</p>
        </div>
        <span className="in-loop-arrow both">⇄</span>
        <div className="in-loop-box graph">
          <h3>Neo4j</h3>
          <p>The knowledge graph: nodes, relationships, properties, vectors.</p>
        </div>
      </div>
    </div>
    <Frag at={1}>
      <p className="lead">
        It may call several tools in a row: find the project by meaning, then expand from it. The <em>descriptions</em> you write are how it chooses.
      </p>
    </Frag>
  </S>
);

const TOOLS = [
  {
    name: "Similarity Search",
    when: "Find things by meaning",
    cfg: "You set: embedding provider + model, vector index, top K",
    ex: "index: project_embeddings\nmodel: text-embedding-3-small\ntop K: 3",
    back: "= the SEARCH query, section 03",
  },
  {
    name: "Cypher Template",
    when: "Questions you can predict",
    cfg: "You write: a Cypher query with $parameters, a name, a description",
    ex: "MATCH (p:Person)-[:KNOWS]->\n      (s:Skill {name: $skillName})\nRETURN count(p) AS numberOfPeople",
    back: "= the $skillName query, section 02",
  },
  {
    name: "Text2Cypher",
    when: "Questions you didn't predict",
    cfg: "You set: a name and description. A model writes the Cypher from your schema at runtime",
    ex: "“How many projects has Bob\n worked on?” → MATCH …",
    back: "= an LLM writing section 02 for you",
  },
];
const ToolsSlide = () => (
  <S kicker="AURA AGENT TOOLS" className="wide">
    <h2>Three tool types. You've already seen all three.</h2>
    <div className="row in-tools">
      {TOOLS.map((t, i) => (
        <Frag key={t.name} at={i}>
          <div className={`card in-tool t${i}`}>
            <span className="in-tool-when">{t.when}</span>
            <h3>{t.name}</h3>
            <p>{t.cfg}</p>
            <pre className="in-tool-ex">{t.ex}</pre>
            <p className="in-tool-back">{t.back}</p>
          </div>
        </Frag>
      ))}
    </div>
    <Frag at={3}>
      <p className="small">
        Rule of thumb: Cypher Templates for the core questions, Similarity Search for fuzzy text, Text2Cypher as the fallback.
      </p>
    </Frag>
  </S>
);

const BUILD = [
  { h: "Pick an instance", p: "an AuraDB with your graph (and its vector index)" },
  { h: "Describe the agent", p: "name, description, instructions, or Create with AI" },
  { h: "Add tools", p: "Cypher Templates, Similarity Search, Text2Cypher" },
  { h: "Test", p: "chat with it in the console and read its tool calls" },
  { h: "Deploy", p: "external agents get a REST endpoint or an MCP server" },
];
const AuraAgentSlide = () => (
  <S kicker="IN THE WORKSHOP">
    <h2>Building an Aura Agent is mostly configuration</h2>
    <div className="grow in-center" style={{ alignItems: "stretch", gap: 48 }}>
    <ol className="in-build">
      {BUILD.map((b, i) => (
        <li key={b.h}>
          <span className="n">{i + 1}</span>
          <div>
            <h3>{b.h}</h3>
            <p>{b.p}</p>
          </div>
        </li>
      ))}
    </ol>
    <p className="lead" style={{ fontSize: 34 }}>
      The low-code part is the plumbing. What makes the agent <em>good</em> is today's material: a clear model, precise queries, the right index.
    </p>
    </div>
  </S>
);

const RECAP = [
  { k: "Model", p: "nodes, labels, relationships, properties" },
  { k: "Query", p: "Cypher patterns, MATCH, $parameters" },
  { k: "Embed", p: "vectors as properties, a vector index" },
  { k: "Retrieve", p: "vector search in, graph traversal out" },
  { k: "Agent", p: "each query shape becomes a tool" },
];
const RecapSlide = () => (
  <S kicker="RECAP">
    <h2>Each block builds on the last</h2>
    <div className="grow in-center">
      <div className="ladder">
        {RECAP.map((r, i) => (
          <div key={r.k} style={{ display: "contents" }}>
            {i ? <span className="step">→</span> : null}
            <div className="rung" data-level={i + 1}>
              <span className="yr">{String(i + 1).padStart(2, "0")}</span>
              <h3>{r.k}</h3>
              <p>{r.p}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </S>
);

const LINKS = [
  { href: "https://console.neo4j.io", t: "console.neo4j.io", d: "Aura: create an instance and your agents" },
  { href: "https://graphacademy.neo4j.com/courses/aura-agents", t: "GraphAcademy: Aura Agents", d: "free course, design and build agents" },
  { href: "https://neo4j.com/developer/genai-ecosystem/aura-agent-getting-started/", t: "Aura Agent getting started", d: "step-by-step tutorial" },
  { href: "https://neo4j.com/docs/cypher-manual/current/clauses/search/", t: "Cypher manual: SEARCH", d: "vector search syntax and filters" },
];
const ClosingSlide = () => (
  <S tone="closing" className="statement in-closing">
    <p className="claim">Now let's build one.</p>
    <div className="refs in-links">
      {LINKS.map((l) => (
        <div key={l.href}>
          <a href={l.href} target="_blank" rel="noreferrer">{l.t}</a>
          <div className="desc">{l.d}</div>
        </div>
      ))}
    </div>
  </S>
);

export const slides: SlideDef[] = [
  { render: () => <TitleSlide /> },
  { render: () => <AgendaSlide /> },
  { steps: 5, render: () => <WhyGraphsSlide /> },
  { render: () => <ModelSection /> },
  { steps: 4, render: () => <LpgSlide /> },
  { steps: 4, render: () => <WhiteboardSlide /> },
  { render: () => <CypherSection /> },
  { steps: 4, render: () => <PatternSlide /> },
  { render: () => <WriteSlide /> },
  { steps: 1, render: () => <ReadSlide /> },
  { steps: 2, render: () => <MultiHopSlide /> },
  { steps: 2, render: () => <ParamsSlide /> },
  { steps: 1, render: () => <ExactVsFuzzySlide /> },
  { render: () => <VectorSection /> },
  { steps: 2, render: () => <EmbeddingSlide /> },
  { render: () => <StoreVectorsSlide /> },
  { steps: 1, render: () => <SearchSlide /> },
  { steps: 3, render: () => <VectorLimitsSlide /> },
  { render: () => <GraphRagSection /> },
  { steps: 1, render: () => <RagSlide /> },
  { steps: 3, render: () => <HybridSlide /> },
  { steps: 2, render: () => <HybridQuerySlide /> },
  { render: () => <AgentSection /> },
  { steps: 1, render: () => <AgentLoopSlide /> },
  { steps: 3, render: () => <ToolsSlide /> },
  { render: () => <AuraAgentSlide /> },
  { render: () => <RecapSlide /> },
  { render: () => <ClosingSlide /> },
];
