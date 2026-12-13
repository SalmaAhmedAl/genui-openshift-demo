import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { PipelineEventInput } from "@genui/shared";
import { isA2UIDocument } from "@genui/shared";
import { aguiBus, nowIso } from "./events.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const artifactsRoot = join(__dirname, "../../.genui/artifacts");

export function handlePipelineEvent(input: PipelineEventInput) {
  mkdirSync(artifactsRoot, { recursive: true });
  const stamp = nowIso().replace(/[:.]/g, "-");
  const artifactPath =
    input.artifactPath ??
    join(artifactsRoot, `${stamp}-${input.stage}-${input.status}.json`);

  writeFileSync(
    artifactPath,
    JSON.stringify({ ...input, receivedAt: nowIso() }, null, 2),
    "utf8",
  );

  aguiBus.publish({
    type: "pipeline.stage",
    ts: nowIso(),
    stage: input.stage,
    status: input.status,
    detail: input.detail,
    artifactPath,
  });

  if (input.document && isA2UIDocument(input.document)) {
    aguiBus.publish({
      type: "canvas.update",
      ts: nowIso(),
      document: {
        ...input.document,
        source: "pipeline",
        updatedAt: nowIso(),
      },
    });
  }

  return { ok: true, artifactPath };
}
