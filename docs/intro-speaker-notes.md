# Intro to Neo4j, Cypher & GraphRAG: speaker notes

Deck: `src/intro.tsx` on branch `intro`. About 25–30 minutes, ahead of a low-code
Aura Agent workshop. One running example throughout: people, projects and
skills (Alice, Chen and Bob; Fraud Graph and Supply Map; Cypher, GenAI and
Python). It has the same shape as the Aura Agent getting-started employee
graph. If the workshop uses a different dataset, swap it in
`src/diagrams/IntroGraph.tsx`.

Every query on the slides was run on Neo4j 2026.10 (Cypher 25) and returned
the results shown. The `ai.text.embed` queries were checked with EXPLAIN
only, because running them needs an OpenAI key.

The **→** lines are the bridges into the next slide.

## Opening
1. **Title.**
2. **Agenda.** "Each section adds one building block. By the end, every block maps to something you'll click in Aura Agent."
3. **Why graphs.** Read the questions aloud. Every one is about connections. Tables vs graph: a JOIN per hop vs stored relationships.
   → "So what does a graph actually store?"

## 01 The property graph model
4. **Section.** "If you can draw it on a whiteboard, you've modeled it."
5. **Four building blocks** (5 clicks). Nodes, labels, relationships (typed, directed), properties on nodes, then on relationships. Point at `{role: 'lead'}`: relationships carry data too.
6. **Whiteboard sentence** (4 clicks). Nouns become nodes, verbs relationships, details properties. No normalization step.
   → "That sentence is almost a query already."

## 02 Cypher
7. **Section.** "You drew circles and arrows. Cypher lets you type them."
8. **ASCII art** (4 clicks). `()` is a node, `:Label` a label, `-[:TYPE]->` a relationship, `{}` properties. The graph highlights the match.
9. **Writing.** CREATE vs MERGE. The workshop data is preloaded, so this is for recognition.
10. **Reading** (1 click). MATCH / WHERE / RETURN. Chen and Bob light up.
11. **Multi-hop** (2 clicks). Three hops read left to right. In SQL that's a chain of JOINs.
12. **Parameters + aggregation** (2 clicks). The query becomes reusable with `$skillName`. Plant the seed: this *is* a Cypher Template tool. `count()` is exact; remember that.
   → "Cypher is precise. That's also its problem."

## 03 Vectors
13. **The catch** (1 click). "Who's caught payment fraud before?" vs "suspicious card transactions": no shared words, so `CONTAINS` misses.
14. **Section.** "Turn text into numbers, so similar becomes nearby."
15. **Embeddings** (2 clicks). Drop the question in, then the top-K links. Drawn in 2D. Real embeddings have hundreds to thousands of dimensions.
16. **Vectors live in the graph.** The embedding is just a property, plus a vector index. Usually the data already comes embedded. What matters is which model made the vectors.
17. **Vector search** (1 click). `SEARCH … VECTOR INDEX … LIMIT … SCORE AS` (Cypher 25, Neo4j 2026.01+; prefix `CYPHER 25` if the database defaults to Cypher 5). Use the same model on both sides. This is the Similarity Search tool, and Aura embeds the question for you.
   → "So we can find the Fraud Graph project. Now ask who worked on it."

## 04 GraphRAG
18. **What vectors miss** (3 clicks). Who? What's connected? How many? Each answer is a relationship.
19. **Section.** "Vectors find where to start. The graph supplies the context."
20. **RAG** (1 click). Question → Retrieve → Augment → Generate. The answer is only as good as step 2.
21. **Hybrid retrieval** (3 clicks). The same graph as section 01. The question hits Fraud Graph, expands to Alice and Chen, then to their skills.
22. **One query** (2 clicks). The highlighted part is vector search; the rest is section-02 Cypher. Top K returns the nearest K even when they match weakly, so Supply Map comes back with a low score. That's another reason vectors alone can't answer "how many". This table is what goes into the prompt.
   → "Now let the LLM decide which of these queries to run."

## 05 Aura Agent
23. **Section.** "Everything you just saw becomes a tool an agent can choose."
24. **What an agent is** (1 click). LLM + instructions + tools. It chooses tools by their names and descriptions, so write those carefully.
25. **Three tool types** (3 clicks). Similarity Search = section 03, Cypher Template = the `$skillName` query, Text2Cypher = an LLM writing section 02 for you, as a fallback.
26. **The workshop flow.** Pick an instance, describe the agent, add tools, test, deploy (REST or MCP for external agents).
27. **Recap.** Model → Query → Embed → Retrieve → Agent.
28. **Closing.** "Now let's build one." Links: console.neo4j.io, the GraphAcademy Aura Agents course, the getting-started tutorial, and the Cypher manual's SEARCH page.
