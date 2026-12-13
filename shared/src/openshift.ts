export interface OcpPod {
  name: string;
  ready: string;
  status: string;
  restarts: number;
  age: string;
  node: string;
  reason?: string;
  message?: string;
}

export interface OcpDeployment {
  name: string;
  ready: string;
  upToDate: number;
  available: number;
}

export interface OcpAlert {
  severity: "info" | "warning" | "critical";
  name: string;
  summary: string;
  since: string;
}

export interface OcpNamespace {
  name: string;
  status: string;
  pods: OcpPod[];
  deployments: OcpDeployment[];
  alerts: OcpAlert[];
}

export interface OcpClusterSnapshot {
  cluster: {
    name: string;
    version: string;
    apiServer: string;
    status: string;
    nodes: { ready: number; notReady: number; total: number };
    operators: { available: number; degraded: number; progressing: number };
  };
  namespaces: OcpNamespace[];
  metrics: {
    cpuUsagePercent: number;
    memoryUsagePercent: number;
    podRestartsLast1h: number;
    failingPods: number;
    criticalAlerts: number;
    warningAlerts: number;
  };
  statusSeries: Array<{ label: string; value: number }>;
  restartSeries: Array<{ label: string; value: number }>;
}

export function failingPods(snapshot: OcpClusterSnapshot, namespace?: string) {
  const nss = namespace
    ? snapshot.namespaces.filter((ns) => ns.name === namespace)
    : snapshot.namespaces;
  return nss.flatMap((ns) =>
    ns.pods
      .filter((p) => p.status !== "Running" && p.status !== "Succeeded")
      .map((p) => ({ namespace: ns.name, ...p })),
  );
}
