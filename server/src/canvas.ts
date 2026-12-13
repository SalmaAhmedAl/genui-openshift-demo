import type { A2UIDocument, OcpClusterSnapshot } from "@genui/shared";
import { failingPods } from "@genui/shared";
import { nowIso } from "./events.js";

export function buildHealthCanvas(
  snapshot: OcpClusterSnapshot,
  opts: { demo: boolean; focusNamespace?: string },
): A2UIDocument {
  const failing = failingPods(snapshot, opts.focusNamespace);
  const ns =
    snapshot.namespaces.find((n) => n.name === opts.focusNamespace) ??
    snapshot.namespaces[0];

  return {
    version: "1.0",
    surfaceId: "openshift-health",
    title: opts.focusNamespace
      ? `Namespace ${opts.focusNamespace}`
      : `Cluster ${snapshot.cluster.name}`,
    source: opts.demo ? "demo" : "openshift",
    updatedAt: nowIso(),
    root: {
      id: "root",
      type: "Layout",
      direction: "column",
      gap: 16,
      title: "OpenShift health",
      children: [
        {
          id: "alerts-row",
          type: "Layout",
          direction: "row",
          gap: 12,
          children: [
            {
              id: "m-cpu",
              type: "Metric",
              label: "CPU",
              value: `${snapshot.metrics.cpuUsagePercent}%`,
              trend: snapshot.metrics.cpuUsagePercent > 80 ? "up" : "neutral",
              trendValue: "util",
            },
            {
              id: "m-mem",
              type: "Metric",
              label: "Memory",
              value: `${snapshot.metrics.memoryUsagePercent}%`,
              trend: snapshot.metrics.memoryUsagePercent > 80 ? "up" : "neutral",
            },
            {
              id: "m-fail",
              type: "Metric",
              label: "Failing pods",
              value: snapshot.metrics.failingPods,
              trend: snapshot.metrics.failingPods > 0 ? "up" : "down",
              trendValue: snapshot.metrics.failingPods > 0 ? "attention" : "ok",
            },
            {
              id: "m-crit",
              type: "Metric",
              label: "Critical alerts",
              value: snapshot.metrics.criticalAlerts,
              trend: snapshot.metrics.criticalAlerts > 0 ? "up" : "neutral",
            },
          ],
        },
        ...(ns?.alerts ?? []).slice(0, 3).map((alert, i) => ({
          id: `alert-${i}`,
          type: "Alert" as const,
          severity:
            alert.severity === "critical"
              ? ("critical" as const)
              : alert.severity === "warning"
                ? ("warning" as const)
                : ("info" as const),
          title: alert.name,
          body: `${alert.summary} · since ${alert.since}`,
        })),
        {
          id: "tabs",
          type: "Tabs",
          tabs: [
            {
              id: "overview",
              label: "Overview",
              children: [
                {
                  id: "status-card",
                  type: "Card",
                  title: "Pod status mix",
                  subtitle: snapshot.cluster.name,
                  children: [
                    {
                      id: "status-chart",
                      type: "StatusChart",
                      title: "Workload status",
                      description: "Current pod phases across focused namespaces",
                      data: snapshot.statusSeries,
                    },
                  ],
                },
                {
                  id: "restarts-card",
                  type: "Card",
                  title: "Restart pressure",
                  children: [
                    {
                      id: "restart-chart",
                      type: "BarChart",
                      title: "Restarts by workload",
                      description: "Last observation window",
                      data: snapshot.restartSeries,
                    },
                  ],
                },
              ],
            },
            {
              id: "failing",
              label: "Failing pods",
              children: [
                {
                  id: "fail-table",
                  type: "Table",
                  title: failing.length
                    ? `${failing.length} unhealthy pods`
                    : "No failing pods",
                  columns: [
                    { key: "namespace", label: "Namespace" },
                    { key: "name", label: "Pod" },
                    { key: "status", label: "Status" },
                    { key: "restarts", label: "Restarts" },
                    { key: "reason", label: "Reason" },
                  ],
                  rows: failing.map((p) => ({
                    namespace: p.namespace,
                    name: p.name,
                    status: p.status,
                    restarts: p.restarts,
                    reason: p.reason ?? "—",
                  })),
                },
              ],
            },
            {
              id: "gate",
              label: "Remediation",
              children: [
                {
                  id: "approval",
                  type: "ApprovalGate",
                  title: "Propose remediation",
                  summary:
                    failing[0]?.status === "CrashLoopBackOff"
                      ? `Increase memory limit for ${failing[0].name.split("-").slice(0, -2).join("-") || "workload"} and roll restart.`
                      : "Scale healthy replicas and open an incident ticket for failing workloads.",
                  risk: "Changes a production deployment. Requires SRE approval.",
                  actionId: "remediate-failing-pods",
                  status: "pending",
                },
              ],
            },
          ],
        },
      ],
    },
  };
}

export function buildFailingPodsCanvas(
  snapshot: OcpClusterSnapshot,
  namespace: string,
  demo: boolean,
): A2UIDocument {
  return buildHealthCanvas(snapshot, { demo, focusNamespace: namespace });
}
