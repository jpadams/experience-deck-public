# Beyond MCP — run of show (AGNTCon + MCPCon NA, 22 Oct 2026, 2:20 PM, 25 min)

Deck: `src/mcpcon.tsx` (`pnpm dev`). Demo: `~/src/agntcon-mcpcon`, minute-by-minute in its
`RUNBOOK.md`. Every number on a slide comes from that demo's captured runs (`recording/*.out`).

**Recurring line** (slides 10 and 18, and minute 1 out loud): *MCP answers how an agent interacts
with enterprise systems. The Enterprise Knowledge Layer answers which systems matter, why, and how
their knowledge comes together into a trustworthy decision.*

| Min | Slide | Beat |
|---|---|---|
| 0:00 | 1 Title | |
| 0:20 | 2 MCP solved how | 51 servers / 500 tools ≈ 69k tokens is from the September community demo. Say the recurring line. |
| 1:00 | 3 The question | Let it sit. It looks easy. |
| 1:30 | 4 Fan-out | "Which server first?" Pause. Click: nothing in the protocol can tell it. |
| 2:15 | 5 Not a field | Five concepts, five systems. Click: someone has to sign. |
| 3:00 | 6 Demo 1 | **Switch to demo: `npm run naive`.** Back to slide 6, click for the scoreboard. |
| 5:30 | 7 The missing layer | Don't say "graph" yet. Click: it decides what MCP gets pointed at. |
| 7:00 | 8 Demo 2 | **Switch to demo: `npm run ekl` (dashboard Tab B, flow mode).** Step 7: point at the route, then type your name. Back to slide 8, click for the scoreboard. |
| 11:00 | 9 Findings | Three clicks: contract, blast radius, who signs. |
| 12:00 | 10 Reveal | "Everything you just watched was queries…" **Switch to Neo4j Browser: queries 1–3, 9–10. Press G on the dashboard.** |
| 13:30 | 11 Six layers | Three clicks: understand, connect, learn. Context Engine is private preview; the demo is a hand-built slice. |
| 15:00 | 12 Roles, not people | Credit Morgan Sénéchal's series. Workday never called; no comp crosses over. |
| 16:30 | 13 Context graph | Short-term, long-term, reasoning. Queries 4–6 if time allows. |
| 17:30 | 14 Production-ready | Explainable, observable, governable, interoperable. |
| 18:30 | 15 Just another MCP server | `.mcp.json`; `ekl_accountable` is new. Optional encore: Claude Code with `ekl_plan`. |
| 20:00 | 16 Demo 3 | **Switch to demo: `npm run renew`.** Point at the magenta REUSE rows and the graph reaching back. Back to slide 16, two clicks. |
| 23:00 | 17 Shift | LLM → MCP → Tools becomes Agent → EKL → MCP → systems. |
| 24:00 | 18 Lesson | Recurring line. Context Engine design partners. Stop. |
| 24:40 | 19 Thank you | |

Backup after slide 19: the vacancy query (ask the route 22 days ago), GraphRAG study numbers,
Barrasa's knowledge-layer diagram, the "Customer" means two things slide, and the Devoxx
compile/one-edge demo slides.

Before going on stage: `docker compose up -d`, `node ekl/seed.mjs --reset`, `npm run rehearse`,
`npm run reset`, `npm run dash`. If presenting as someone else, `export EKL_PRESENTER="Name"`
before seeding and set the dashboard approver field to match.
