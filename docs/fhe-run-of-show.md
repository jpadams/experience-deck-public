# Run of show: Private Group Exposure Check (Encrypted Compute Hackathon, 3 min)

Deck: `pnpm dev` (src/fhe.tsx). App and runbook: `~/src/fhe-hack/niobium-hackathon-app-jeremy`
(README "Demo beat"). Judges score: runs on the Fog and matches the twin; total
wall time; business value; privacy model.

| Time | Slide | Say / do |
|---|---|---|
| 0:00 | Title | "Exposure is not a field. The graph decides what counts; the Fog does the math blind." |
| 0:10 | The business question | Define exposure (what we could lose if Acme and everyone tied to it failed) and the cap on it. Then two halves: *who is Acme* (graph) and *how much they owe* (sensitive). Click: traversal in Neo4j, arithmetic encrypted on the Fog. |
| 0:35 | What counts is graph data | Exposure COMPRISES evidence types with factors. Others (Salesforce, SAP, PagerDuty) are the same engine, other slices. Click: undrawn lines light up; "a graph edit, not a crypto change." |
| 1:00 | Privacy model | Six parties; nobody holds money *and* selection. Click: auditor + analyst. Click: server refuses keys, key service refuses subtraction. |
| 1:30 | How it works | Cypher → encrypt with public keys → Σ balance×weight on the Fog → band / line items. |
| 1:50 | **Live** | In Claude Code (MCP `private-exposure`): "What's our exposure to the Acme group?" → MODERATE (~16 s). Run the ontology add (below). Ask again → ELEVATED. If time: "What if Acme Holdings buys 60% of Delta?" → BREACHED (undrawn lines now count; 1.13× limit). |
| 2:25 | Results | Exact to the cent; ~16 s per question; regulatory use. |
| 2:40 | Caveats and next steps | Synthetic data; key service bands; auditor copy custody. Next: threshold decryption (proxy re-encryption rejected: a universal conversion key). |
| 2:52 | Takeaway | "The graph decides what counts. The Fog computes it blind." |

Before going on stage (in the app folder): `./scripts/demo.sh prep` does all of this. Live edit: `./scripts/demo.sh add`; reset after: `./scripts/demo.sh remove`. To show the graph side: `./scripts/demo.sh show` (definition with audit trail, items by evidence type). Phone-readable script: `docs/TALK_TRACK.md` in the app repo.

Manual equivalent:

```bash
./vm.sh "rm -f run_agent/key_service_history.json"          # clear rehearsal history
neo4j-cli query --env aura.env --rw "$(cat cypher/ontology_remove_commitments.cypher)"   # start state
# warm the gateway so keys are already uploaded: ask one throwaway question (e.g. Cascade) via the agent
```

Live edit: `neo4j-cli query --env aura.env --rw "$(cat cypher/ontology_add_commitments.cypher)"`

Fallback if the Fog is slow: `EXPOSURE_MODE=cpu` (same encrypted program on the VM CPU), or show
`./vm.sh "./demo/run_demo.sh fog"` output from a rehearsal.
