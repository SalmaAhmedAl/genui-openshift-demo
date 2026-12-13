# GenUI OpenShift Demo — Knowledge Base

## Ports

| Service | URL |
|---------|-----|
| Vite UI | http://127.0.0.1:4173 |
| Express API | http://127.0.0.1:8787 |

## Environment

Copy `.env.example` to `.env`.

| Variable | Purpose |
|----------|---------|
| `GEMINI_API_KEY` | Required for CopilotKit chat turns |
| `GEMINI_MODEL` | Defaults to `gemini-2.0-flash` |
| `OCP_API` / `OCP_TOKEN` | Optional live OpenShift; demo JSON otherwise |
| `VITE_API_BASE` | Client → API base (empty uses Vite proxy) |

## Demo prompts

- “Summarize cluster health for an SRE”
- “Which pods are failing in payments-prod?”
- “Propose a remediation and ask me to approve it”

## REST helpers (no Gemini)

- `GET /api/health`
- `GET /api/tools/cluster-health`
- `GET /api/tools/failing-pods?namespace=payments-prod`
- `GET /api/agui/events` (SSE)
- `POST /api/pipeline/event`
- `POST /api/approvals`

## Catalog

`Card`, `Table`, `Metric`, `BarChart`, `StatusChart`, `Alert`, `ApprovalGate`, `Tabs`, `Layout`, `Text`.

## Pipeline skill

See `.cursor/skills/software-factory-genui/SKILL.md`. Stages land under `.genui/artifacts/`.
