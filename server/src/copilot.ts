import {
  CopilotRuntime,
  GoogleGenerativeAIAdapter,
  copilotRuntimeNodeExpressEndpoint,
} from "@copilotkit/runtime";
import type { Request, Response } from "express";
import { aguiBus, nowIso } from "./events.js";
import { buildFailingPodsCanvas, buildHealthCanvas } from "./canvas.js";
import { getClusterData, summarizeForSre, failingPods } from "./openshift.js";

function geminiAdapter() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
  if (!apiKey) {
    return null;
  }
  return new GoogleGenerativeAIAdapter({
    apiKey,
    model,
  });
}

export function createCopilotHandler() {
  const runtime = new CopilotRuntime({
    actions: [
      {
        name: "summarize_cluster_health",
        description:
          "Summarize OpenShift cluster health for an SRE. Publishes an A2UI canvas with metrics, alerts, charts, and failing pods.",
        parameters: [
          {
            name: "audience",
            type: "string",
            description: "Audience for the summary, e.g. SRE or manager",
            required: false,
          },
        ],
        handler: async ({ audience }: { audience?: string }) => {
          const data = await getClusterData();
          aguiBus.publish({
            type: "demo.mode",
            ts: nowIso(),
            demo: data.demo,
            reason: data.reason,
          });
          const document = buildHealthCanvas(data.snapshot, { demo: data.demo });
          aguiBus.publish({
            type: "canvas.update",
            ts: nowIso(),
            document,
          });
          const summary = summarizeForSre(data.snapshot);
          return {
            audience: audience ?? "SRE",
            demo: data.demo,
            reason: data.reason,
            summary,
            canvasSurfaceId: document.surfaceId,
          };
        },
      },
      {
        name: "list_failing_pods",
        description:
          "List failing pods in a namespace (default payments-prod). Updates the A2UI canvas with a failing-pods table and remediation approval gate.",
        parameters: [
          {
            name: "namespace",
            type: "string",
            description: "OpenShift namespace to inspect",
            required: false,
          },
        ],
        handler: async ({ namespace }: { namespace?: string }) => {
          const ns = namespace?.trim() || "payments-prod";
          const data = await getClusterData();
          aguiBus.publish({
            type: "demo.mode",
            ts: nowIso(),
            demo: data.demo,
            reason: data.reason,
          });
          const document = buildFailingPodsCanvas(data.snapshot, ns, data.demo);
          aguiBus.publish({
            type: "canvas.update",
            ts: nowIso(),
            document,
          });
          const pods = failingPods(data.snapshot, ns);
          return {
            namespace: ns,
            demo: data.demo,
            failingCount: pods.length,
            pods,
            canvasSurfaceId: document.surfaceId,
          };
        },
      },
      {
        name: "get_namespace_overview",
        description: "Return deployments, pods, and alerts for one namespace.",
        parameters: [
          {
            name: "namespace",
            type: "string",
            description: "Namespace name",
            required: true,
          },
        ],
        handler: async ({ namespace }: { namespace: string }) => {
          const data = await getClusterData();
          const ns = data.snapshot.namespaces.find((n) => n.name === namespace);
          if (!ns) {
            return {
              demo: data.demo,
              error: `Namespace ${namespace} not found`,
              available: data.snapshot.namespaces.map((n) => n.name),
            };
          }
          const document = buildHealthCanvas(data.snapshot, {
            demo: data.demo,
            focusNamespace: namespace,
          });
          aguiBus.publish({
            type: "demo.mode",
            ts: nowIso(),
            demo: data.demo,
            reason: data.reason,
          });
          aguiBus.publish({
            type: "canvas.update",
            ts: nowIso(),
            document,
          });
          return { demo: data.demo, namespace: ns };
        },
      },
    ],
  });

  const adapter = geminiAdapter();

  return async (req: Request, res: Response) => {
    if (!adapter) {
      res.status(503).json({
        error:
          "GEMINI_API_KEY is not set. OpenShift tools still work via /api/tools/* and demo data; chat requires a Gemini key.",
      });
      return;
    }

    const handler = copilotRuntimeNodeExpressEndpoint({
      endpoint: "/api/copilotkit",
      runtime,
      serviceAdapter: adapter,
    });

    return handler(req, res);
  };
}

export function hasGeminiKey() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}
