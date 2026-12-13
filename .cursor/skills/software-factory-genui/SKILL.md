---
name: software-factory-genui
description: Push software-factory pipeline stages into the GenUI OpenShift demo canvas and artifact store.
---

# Software Factory → GenUI

Use this skill when a coding agent completes a factory stage (spec, retrieve, draft, evaluate, approve) and should notify the GenUI demo.

## Artifact layout

Write intermediate JSON under `.genui/artifacts/` (created automatically by the server). Keep secrets out of artifacts.

## Notify the running demo

```bash
curl -sS -X POST http://127.0.0.1:8787/api/pipeline/event \
  -H 'content-type: application/json' \
  -d '{
    "stage": "evaluate",
    "status": "succeeded",
    "detail": "Packet passed citation and board-gate checks",
    "document": {
      "version": "1.0",
      "surfaceId": "factory-evaluate",
      "title": "Factory evaluate",
      "updatedAt": "2026-01-01T00:00:00.000Z",
      "root": {
        "id": "root",
        "type": "Alert",
        "severity": "success",
        "title": "Evaluate passed",
        "body": "Citations and board gate OK"
      }
    }
  }'
```

## Stages

Suggested `stage` values: `spec`, `retrieve`, `draft`, `evaluate`, `revise`, `board`.

`status`: `started` | `succeeded` | `failed` | `waiting`.

The UI shows recent pipeline chips and, when `document` is provided, replaces the A2UI canvas.
