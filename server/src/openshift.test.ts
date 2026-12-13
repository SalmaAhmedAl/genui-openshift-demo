import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getClusterData, summarizeForSre, failingPods } from "./openshift.js";
import { buildHealthCanvas } from "./canvas.js";

describe("OpenShift demo data", () => {
  it("loads bundled sample when credentials are missing", async () => {
    delete process.env.OCP_API;
    delete process.env.OCP_TOKEN;
    const data = await getClusterData();
    assert.equal(data.demo, true);
    assert.ok(data.snapshot.namespaces.length >= 1);
    assert.ok(failingPods(data.snapshot, "payments-prod").length >= 1);
  });

  it("builds an A2UI health canvas", async () => {
    const data = await getClusterData();
    const doc = buildHealthCanvas(data.snapshot, { demo: true });
    assert.equal(doc.version, "1.0");
    assert.equal(doc.root.type, "Layout");
    const summary = summarizeForSre(data.snapshot);
    assert.equal(summary.cluster, data.snapshot.cluster.name);
  });
});
