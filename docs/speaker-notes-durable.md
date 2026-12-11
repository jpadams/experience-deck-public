# Durable Agents Hack Day: speaker notes

Deck: `src/durable.tsx` on branch `durable`. **Under 10 minutes**, 8 slides.
Event: *Durable Agents Hack Day: Agents That Won't Quit*, San Francisco, Fri Dec 11, 2026
(HackerSquad, with Diagrid, Nasiko, Relate by Neo4j and CrewAI).

`[click]` marks a build step. If time runs short, skip slide 5 (architecture).

**Before going on stage:** send the deployed agent one normal question a few minutes ahead.
A parked agent shows *Pending* / 503 for 30–60 s while it wakes. If the `#crash` demo stalls,
"continue" in the same chat still recovers the answer.

## 1 · Title (0:20)
I'm Jeremy from Neo4j. Relate is our embedded graph database, and it's the graph inside today's
starter. Five minutes on graphs and AI, then how the starter puts Relate, CrewAI, Diagrid and
Nasiko together.

## 2 · Neo4j in one slide (1:15)
A graph is what you'd draw on a whiteboard: circles are nodes, with labels for what kind of thing
they are; arrows are typed, directed relationships; both carry properties. Cypher is that picture
typed out in ASCII art: parentheses for nodes, arrows for relationships.
`[click]` Who gets paged if redis-sessions fails? Walk back up the dependencies, one to three hops,
to the owning team and who's on call. Four rows, from the starter's real graph. In SQL that's a
join per hop; here it's one pattern, however many hops.

## 3 · Where graphs show up in AI (1:30)
Three classic patterns.
**Knowledge graph:** explicit entities and relationships, inspectable, with provenance. The starter's
services, teams, on-call and incidents.
**GraphRAG:** search finds where to start, the graph supplies the context: who, what's connected,
how many. Vectors alone can't count or follow a dependency chain.
**Graph memory:** what the agent saw and did, linked to the entities it touched, so recall follows
relationships. Not in the starter yet: a good hack.
`[click]` Also on the map: **context graphs** (conversation, knowledge and decision traces in one
graph: the why), **ontologies** (the domain model and its rules), and the **semantic layer**
(business terms mapped onto the data).

## 4 · Where Relate fits (1:00)
Two shapes of graph database. Relate is a library inside your process, and the whole graph is one
file you commit and ship. `[click]` A graph DBMS like Neo4j or Aura is a server many apps share,
for graphs bigger than one machine. `[click]` Not either/or: `relate serve` speaks Bolt, HTTP and
MCP, and `pull`/`push` move subgraphs to and from Neo4j.

## 5 · How Relate is put together (0:45, skippable)
One engine, many front doors: your code, the CLI, a browser page. The whole graph is in memory with
vector, full-text and range indexes. `[click]` Durability: a write-ahead log and checkpoints to the
file. `[click]` `relate serve` for Bolt/HTTP/MCP clients. One process owns the store.

## 6 · The hackathon starter (1:00)
The agent opens the graph read-only: one line. Each tool is a Cypher query in a CrewAI `@tool`.
`blast_radius` is the dependency walk from slide 2. 3.5 MB, 108 nodes, 345 relationships, 8 tools.
On the right, the model: services, teams, people, incidents, runbooks, plus documents chunked and
linked to the entities they mention. That's the GraphRAG part.

## 7 · Kill it mid-question (1:30)
Each question is a Diagrid workflow: every LLM call and tool call is a checkpoint. Nasiko is the
gateway and LLM router.
`[click]` Ask with `#crash` and the demo agent kills its own process mid tool call, like an
out-of-memory kill. `[click]` The container restarts and Diagrid hands it the workflow. Nothing
finished is redone. `[click]` Nasiko keeps the chat turn open and asks the agent for the task, so the
answer arrives in the same turn. You can see it in the logs: `RECOVERY: resuming…`, then
`RECOVERY: turn collected`.
(Optional live demo: Try it in Nasiko, `#crash If redis-sessions goes down, what breaks?`)

## 8 · Build on it today (0:40)
Fork the starter. You need free Diagrid and Nasiko accounts and an OpenAI key; `uv run tools-demo`
needs no keys at all. Try Relate in the browser at relatedb.ai, and GraphAcademy has CLI and Python
courses. Come find us at the Neo4j table.
