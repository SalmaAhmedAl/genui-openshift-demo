/** A2UI-style declarative document for the GenUI canvas. */

export type A2UIComponentType =
  | "Layout"
  | "Tabs"
  | "Card"
  | "Table"
  | "Metric"
  | "BarChart"
  | "StatusChart"
  | "Alert"
  | "ApprovalGate"
  | "Text";

export type AlertSeverity = "info" | "warning" | "critical" | "success";

export interface A2UIBase {
  id: string;
  type: A2UIComponentType;
}

export interface A2UILayout extends A2UIBase {
  type: "Layout";
  direction?: "row" | "column";
  gap?: number;
  title?: string;
  children: A2UINode[];
}

export interface A2UITabs extends A2UIBase {
  type: "Tabs";
  tabs: Array<{ id: string; label: string; children: A2UINode[] }>;
}

export interface A2UICard extends A2UIBase {
  type: "Card";
  title: string;
  subtitle?: string;
  children?: A2UINode[];
}

export interface A2UITable extends A2UIBase {
  type: "Table";
  title?: string;
  columns: Array<{ key: string; label: string }>;
  rows: Array<Record<string, string | number>>;
}

export interface A2UIMetric extends A2UIBase {
  type: "Metric";
  label: string;
  value: string | number;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  hint?: string;
}

export interface A2UIBarChart extends A2UIBase {
  type: "BarChart";
  title: string;
  description?: string;
  data: Array<{ label: string; value: number }>;
}

export interface A2UIStatusChart extends A2UIBase {
  type: "StatusChart";
  title: string;
  description?: string;
  data: Array<{ label: string; value: number }>;
}

export interface A2UIAlert extends A2UIBase {
  type: "Alert";
  severity: AlertSeverity;
  title: string;
  body: string;
}

export interface A2UIApprovalGate extends A2UIBase {
  type: "ApprovalGate";
  title: string;
  summary: string;
  risk?: string;
  actionId: string;
  status?: "pending" | "approved" | "rejected";
}

export interface A2UIText extends A2UIBase {
  type: "Text";
  text: string;
}

export type A2UINode =
  | A2UILayout
  | A2UITabs
  | A2UICard
  | A2UITable
  | A2UIMetric
  | A2UIBarChart
  | A2UIStatusChart
  | A2UIAlert
  | A2UIApprovalGate
  | A2UIText;

export interface A2UIDocument {
  version: "1.0";
  surfaceId: string;
  title?: string;
  source?: "demo" | "openshift" | "pipeline" | "agent";
  updatedAt: string;
  root: A2UINode;
}

export function isA2UIDocument(value: unknown): value is A2UIDocument {
  if (!value || typeof value !== "object") return false;
  const doc = value as A2UIDocument;
  return (
    doc.version === "1.0" &&
    typeof doc.surfaceId === "string" &&
    typeof doc.updatedAt === "string" &&
    !!doc.root &&
    typeof doc.root === "object" &&
    typeof (doc.root as A2UIBase).type === "string"
  );
}
