# GenUI OpenShift Demo

Demo-ready generative UI MVP: **AG-UI** chat via CopilotKit, an **A2UI-style** declarative canvas, **Gemini** on the server, and **OpenShift** read tools with bundled demo fallback.

## Stack

| Layer | Details |
|--------|---------|
| **Client** (`client/`) | Vite + React: CopilotKit chat (AG-UI), dynamic A2UI canvas (`Card`, `Table`, `Metric`, `BarChart`/`StatusChart`, `Alert`, `ApprovalGate`, `Tabs`, `Layout`) |
| **Server** (`server/`) | Express + `GoogleGenerativeAIAdapter` (`GEMINI_API_KEY`, `GEMINI_MODEL`), OpenShift read tools, SSE `/api/agui/events` |
| **Demo data** | `data/sample-openshift.json` when `OCP_API` / `OCP_TOKEN` are missing or unreachable — **Demo Data** badge in the UI |
| **HITL** | `approval_gate` in chat (`renderAndWaitForResponse`) plus `ApprovalGate` on the canvas |
| **Software factory** | `.cursor/skills/software-factory-genui/SKILL.md` — artifacts in `.genui/artifacts/`, stages via `POST /api/pipeline/event` |
| **Docs** | `docs/ADR-001-genui-a2ui-agui.md`, `docs/KB.md`, `.env.example` |

## Run locally

```bash
cp .env.example .env
# Add GEMINI_API_KEY from Google AI Studio
npm install
npm run dev
```

- **UI:** http://127.0.0.1:4173  
- **API:** http://127.0.0.1:8787  

Without a Gemini key, chat will not call the model; OpenShift tools still use **demo data**. Try the toolbar buttons or ask: *“Summarize cluster health for an SRE”* / *“Which pods are failing in payments-prod?”*

## Scripts

```bash
npm run lint
npm run typecheck
npm run test
```

## Notes

Hosted static previews are mainly the Vite client. Full AG-UI + Gemini + OpenShift tools need the Node server (`npm run dev`).
