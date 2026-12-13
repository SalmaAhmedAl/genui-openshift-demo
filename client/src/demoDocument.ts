import type { A2UIDocument } from "./shared/a2ui";

/** Bundled canvas used when the Express API is unreachable (hosted preview). */
export function buildOfflineDemoDocument(): A2UIDocument {
  return {
    version: "1.0",
    surfaceId: "openshift-health",
    title: "Cluster demo-ocp-east",
    source: "demo",
    updatedAt: new Date().toISOString(),
    root: {
      id: "root",
      type: "Layout",
      direction: "column",
      gap: 16,
      title: "OpenShift health (offline demo)",
      children: [
        {
          id: "metrics",
          type: "Layout",
          direction: "row",
          gap: 12,
          children: [
            {
              id: "m-cpu",
              type: "Metric",
              label: "CPU",
              value: "67%",
              trend: "neutral",
              trendValue: "util",
            },
            {
              id: "m-mem",
              type: "Metric",
              label: "Memory",
              value: "74%",
              trend: "neutral",
            },
            {
              id: "m-fail",
              type: "Metric",
              label: "Failing pods",
              value: 3,
              trend: "up",
              trendValue: "attention",
            },
            {
              id: "m-crit",
              type: "Metric",
              label: "Critical alerts",
              value: 1,
              trend: "up",
            },
          ],
        },
        {
          id: "alert-1",
          type: "Alert",
          severity: "critical",
          title: "SettlementWorkerDown",
          body: "settlement-worker has 0 available replicas in payments-prod · since 2h14m",
        },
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
                  subtitle: "demo-ocp-east",
                  children: [
                    {
                      id: "status-chart",
                      type: "StatusChart",
                      title: "Workload status",
                      data: [
                        { label: "Running", value: 9 },
                        { label: "CrashLoop", value: 2 },
                        { label: "ImagePull", value: 1 },
                      ],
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
                      data: [
                        { label: "settlement", value: 95 },
                        { label: "fraud-score", value: 0 },
                        { label: "ledger-api", value: 1 },
                        { label: "webhook", value: 0 },
                      ],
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
                  title: "3 unhealthy pods",
                  columns: [
                    { key: "namespace", label: "Namespace" },
                    { key: "name", label: "Pod" },
                    { key: "status", label: "Status" },
                    { key: "restarts", label: "Restarts" },
                    { key: "reason", label: "Reason" },
                  ],
                  rows: [
                    {
                      namespace: "payments-prod",
                      name: "settlement-worker-…-h3n1w",
                      status: "CrashLoopBackOff",
                      restarts: 48,
                      reason: "OOMKilled",
                    },
                    {
                      namespace: "payments-prod",
                      name: "settlement-worker-…-p8v2k",
                      status: "CrashLoopBackOff",
                      restarts: 47,
                      reason: "OOMKilled",
                    },
                    {
                      namespace: "payments-prod",
                      name: "fraud-score-…-q7w3e",
                      status: "ImagePullBackOff",
                      restarts: 0,
                      reason: "ErrImagePull",
                    },
                  ],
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
                    "Increase memory limit for settlement-worker and roll restart.",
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
