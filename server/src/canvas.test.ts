import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { OcpClusterSnapshot } from "@genui/shared";
import { buildFailingPodsCanvas } from "./canvas.js";

const sample = JSON.parse(
  readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "../../data/sample-openshift.json"),
    "utf8",
  ),
) as OcpClusterSnapshot;

describe("canvas builders", () => {
  it("focuses a namespace on the failing-pods canvas", () => {
    const doc = buildFailingPodsCanvas(sample, "payments-prod", true);
    assert.equal(doc.source, "demo");
    assert.match(doc.title ?? "", /payments-prod/);
  });
});
