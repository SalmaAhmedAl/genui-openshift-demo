import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isA2UIDocument, type A2UIDocument } from "./a2ui.js";

describe("isA2UIDocument", () => {
  it("accepts a valid document", () => {
    const doc: A2UIDocument = {
      version: "1.0",
      surfaceId: "s1",
      updatedAt: new Date().toISOString(),
      root: { id: "root", type: "Text", text: "hello" },
    };
    assert.equal(isA2UIDocument(doc), true);
  });

  it("rejects incomplete payloads", () => {
    assert.equal(isA2UIDocument(null), false);
    assert.equal(isA2UIDocument({ version: "1.0" }), false);
  });
});
