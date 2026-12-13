import { config as loadEnv } from "dotenv";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { isA2UIDocument, type PipelineEventInput } from "@genui/shared";
import { aguiBus, nowIso } from "./events.js";
import { createCopilotHandler, hasGeminiKey } from "./copilot.js";
import { buildFailingPodsCanvas, buildHealthCanvas } from "./canvas.js";
import { getClusterData, summarizeForSre, failingPods } from "./openshift.js";
import { handlePipelineEvent } from "./pipeline.js";
import { refuseCrossSiteWrites } from "./security.js";

loadEnv({ path: join(dirname(fileURLToPath(import.meta.url)), "../../.env") });


const port = Number(process.env.PORT || 8787);
const clientOrigin = process.env.CLIENT_ORIGIN || "http://127.0.0.1:4173";

const app = express();
app.use(
  cors({
    origin: [clientOrigin, "http://127.0.0.1:4173", "http://localhost:4173"],
    credentials: true,
  }),
);
app.use(express.json({ limit: "2mb" }));
app.use(refuseCrossSiteWrites);

app.get("/api/health", async (_req, res) => {
  const data = await getClusterData();
  res.json({
    ok: true,
    gemini: hasGeminiKey(),
    demo: data.demo,
    reason: data.reason,
    cluster: data.snapshot.cluster.name,
  });
});

app.get("/api/agui/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const snap = aguiBus.getSnapshot();
  res.write(
    `data: ${JSON.stringify({
      type: "demo.mode",
      ts: nowIso(),
      demo: snap.demo,
    })}\n\n`,
  );
  if (snap.document) {
    res.write(
      `data: ${JSON.stringify({
        type: "canvas.update",
        ts: nowIso(),
        document: snap.document,
      })}\n\n`,
    );
  }

  const onEvent = (event: unknown) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };
  aguiBus.on("event", onEvent);

  const heartbeat = setInterval(() => {
    res.write(
      `data: ${JSON.stringify({ type: "heartbeat", ts: nowIso() })}\n\n`,
    );
  }, 15000);

  req.on("close", () => {
    clearInterval(heartbeat);
    aguiBus.off("event", onEvent);
  });
});

app.get("/api/canvas", (_req, res) => {
  res.json(aguiBus.getSnapshot());
});

app.post("/api/canvas", (req, res) => {
  if (!isA2UIDocument(req.body)) {
    res.status(400).json({ error: "Invalid A2UI document" });
    return;
  }
  aguiBus.publish({
    type: "canvas.update",
    ts: nowIso(),
    document: req.body,
  });
  res.json({ ok: true });
});

app.post("/api/canvas/clear", (_req, res) => {
  aguiBus.publish({ type: "canvas.clear", ts: nowIso() });
  res.json({ ok: true });
});

app.post("/api/pipeline/event", (req, res) => {
  const body = req.body as PipelineEventInput;
  if (!body?.stage || !body?.status) {
    res.status(400).json({ error: "stage and status are required" });
    return;
  }
  const result = handlePipelineEvent(body);
  res.json(result);
});

app.get("/api/tools/cluster-health", async (req, res) => {
  const data = await getClusterData();
  aguiBus.publish({
    type: "demo.mode",
    ts: nowIso(),
    demo: data.demo,
    reason: data.reason,
  });
  const document = buildHealthCanvas(data.snapshot, {
    demo: data.demo,
    focusNamespace:
      typeof req.query.namespace === "string" ? req.query.namespace : undefined,
  });
  aguiBus.publish({ type: "canvas.update", ts: nowIso(), document });
  res.json({
    demo: data.demo,
    reason: data.reason,
    summary: summarizeForSre(data.snapshot),
    document,
  });
});

app.get("/api/tools/failing-pods", async (req, res) => {
  const namespace =
    typeof req.query.namespace === "string" ? req.query.namespace : "payments-prod";
  const data = await getClusterData();
  aguiBus.publish({
    type: "demo.mode",
    ts: nowIso(),
    demo: data.demo,
    reason: data.reason,
  });
  const document = buildFailingPodsCanvas(data.snapshot, namespace, data.demo);
  aguiBus.publish({ type: "canvas.update", ts: nowIso(), document });
  res.json({
    demo: data.demo,
    namespace,
    pods: failingPods(data.snapshot, namespace),
    document,
  });
});

app.post("/api/approvals", (req, res) => {
  const { actionId, decision } = req.body as {
    actionId?: string;
    decision?: "approved" | "rejected";
  };
  if (!actionId || !decision) {
    res.status(400).json({ error: "actionId and decision are required" });
    return;
  }
  const snap = aguiBus.getSnapshot();
  if (snap.document) {
    const next = structuredClone(snap.document);
    const walk = (node: { type?: string; actionId?: string; status?: string; children?: unknown[]; tabs?: Array<{ children?: unknown[] }> }) => {
      if (node.type === "ApprovalGate" && node.actionId === actionId) {
        node.status = decision;
      }
      if (Array.isArray(node.children)) node.children.forEach((c) => walk(c as typeof node));
      if (Array.isArray(node.tabs)) {
        node.tabs.forEach((t) => t.children?.forEach((c) => walk(c as typeof node)));
      }
    };
    walk(next.root as never);
    aguiBus.publish({ type: "canvas.update", ts: nowIso(), document: next });
  }
  res.json({ ok: true, actionId, decision });
});

app.use("/api/copilotkit", createCopilotHandler());

app.listen(port, "127.0.0.1", () => {
  console.log(`[genui-server] http://127.0.0.1:${port}`);
  console.log(
    `[genui-server] Gemini: ${hasGeminiKey() ? "configured" : "missing GEMINI_API_KEY (chat disabled, tools/demo OK)"}`,
  );
});
