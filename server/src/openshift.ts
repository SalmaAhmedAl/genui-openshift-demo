import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { OcpClusterSnapshot } from "@genui/shared";
import { failingPods } from "@genui/shared";

const __dirname = dirname(fileURLToPath(import.meta.url));
const samplePath = join(__dirname, "../../data/sample-openshift.json");

export type DataMode = {
  demo: boolean;
  reason?: string;
  snapshot: OcpClusterSnapshot;
};

let cachedSample: OcpClusterSnapshot | null = null;

function loadSample(): OcpClusterSnapshot {
  if (!cachedSample) {
    cachedSample = JSON.parse(readFileSync(samplePath, "utf8")) as OcpClusterSnapshot;
  }
  return structuredClone(cachedSample);
}

async function fetchLive(): Promise<OcpClusterSnapshot | null> {
  const api = process.env.OCP_API?.trim();
  const token = process.env.OCP_TOKEN?.trim();
  if (!api || !token) return null;

  const namespace = process.env.OCP_NAMESPACE?.trim() || "default";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(`${api}/api/v1/namespaces/${namespace}/pods`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`OpenShift API ${res.status}`);
    }
    const body = (await res.json()) as {
      items?: Array<{
        metadata?: { name?: string; creationTimestamp?: string };
        status?: {
          phase?: string;
          containerStatuses?: Array<{ restartCount?: number; ready?: boolean }>;
        };
        spec?: { nodeName?: string };
      }>;
    };

    const pods = (body.items ?? []).map((item) => {
      const containers = item.status?.containerStatuses ?? [];
      const readyCount = containers.filter((c) => c.ready).length;
      const restarts = containers.reduce((sum, c) => sum + (c.restartCount ?? 0), 0);
      return {
        name: item.metadata?.name ?? "unknown",
        ready: `${readyCount}/${containers.length || 1}`,
        status: item.status?.phase ?? "Unknown",
        restarts,
        age: item.metadata?.creationTimestamp ?? "",
        node: item.spec?.nodeName ?? "",
      };
    });

    const sample = loadSample();
    return {
      ...sample,
      cluster: {
        ...sample.cluster,
        name: "live-cluster",
        apiServer: api,
        status: "connected",
      },
      namespaces: [
        {
          name: namespace,
          status: "Active",
          pods,
          deployments: [],
          alerts: [],
        },
      ],
      metrics: {
        ...sample.metrics,
        failingPods: pods.filter((p) => p.status !== "Running").length,
      },
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function getClusterData(): Promise<DataMode> {
  const live = await fetchLive();
  if (live) {
    return { demo: false, snapshot: live };
  }
  const hasCreds = Boolean(process.env.OCP_API?.trim() && process.env.OCP_TOKEN?.trim());
  return {
    demo: true,
    reason: hasCreds
      ? "OpenShift API unreachable — serving bundled demo data"
      : "OCP_API / OCP_TOKEN not set — serving bundled demo data",
    snapshot: loadSample(),
  };
}

export function summarizeForSre(snapshot: OcpClusterSnapshot) {
  const failing = failingPods(snapshot);
  return {
    cluster: snapshot.cluster.name,
    status: snapshot.cluster.status,
    version: snapshot.cluster.version,
    nodes: snapshot.cluster.nodes,
    operators: snapshot.cluster.operators,
    metrics: snapshot.metrics,
    failingPods: failing,
    namespaces: snapshot.namespaces.map((ns) => ({
      name: ns.name,
      podCount: ns.pods.length,
      failing: ns.pods.filter((p) => p.status !== "Running" && p.status !== "Succeeded")
        .length,
      alerts: ns.alerts.length,
    })),
  };
}

export { failingPods };
