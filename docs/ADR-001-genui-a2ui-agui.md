# ADR-001: GenUI with A2UI canvas and AG-UI (CopilotKit)

## Status

Accepted for the demo MVP.

## Context

We need a demo-ready generative UI for OpenShift SRE workflows:

- Chat that can call cluster tools (AG-UI / CopilotKit)
- A durable visual canvas that is not a free-form HTML dump
- Human approval before remediation
- Offline/demo mode when a cluster token is unavailable

## Decision

1. **AG-UI transport** — CopilotKit React chat + Express runtime with `GoogleGenerativeAIAdapter` (Gemini via `GEMINI_API_KEY` / `GEMINI_MODEL`).
2. **A2UI-style canvas** — Tools publish a closed catalog document (`Layout`, `Tabs`, `Card`, `Table`, `Metric`, `BarChart`, `StatusChart`, `Alert`, `ApprovalGate`, `Text`) over SSE `/api/agui/events`.
3. **OpenShift tools** — Server actions read live APIs when `OCP_API` + `OCP_TOKEN` work; otherwise `data/sample-openshift.json` with a **Demo Data** badge.
4. **HITL** — `approval_gate` in chat (`renderAndWaitForResponse`) plus canvas `ApprovalGate` wired to `POST /api/approvals`.
5. **Software factory hook** — `POST /api/pipeline/event` writes `.genui/artifacts/` and can push canvas documents.

## Consequences

- The model never invents arbitrary React; it fills known components.
- Chat requires Gemini; tools and canvas work without a key via REST helpers.
- Hosted static previews show the client only; full demos need the Node server.
