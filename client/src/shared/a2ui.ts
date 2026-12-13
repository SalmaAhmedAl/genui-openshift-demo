/** Local copy of shared A2UI types so the Vite client publishes standalone. */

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

export type AguiEventType =
  | "canvas.update"
  | "canvas.clear"
  | "pipeline.stage"
  | "demo.mode"
  | "heartbeat";

export interface AguiEventBase {
  type: AguiEventType;
  ts: string;
}

export interface CanvasUpdateEvent extends AguiEventBase {
  type: "canvas.update";
  document: A2UIDocument;
}

export interface CanvasClearEvent extends AguiEventBase {
  type: "canvas.clear";
}

export interface PipelineStageEvent extends AguiEventBase {
  type: "pipeline.stage";
  stage: string;
  status: "started" | "succeeded" | "failed" | "waiting";
  detail?: string;
  artifactPath?: string;
}

export interface DemoModeEvent extends AguiEventBase {
  type: "demo.mode";
  demo: boolean;
  reason?: string;
}

export interface HeartbeatEvent extends AguiEventBase {
  type: "heartbeat";
}

export type AguiEvent =
  | CanvasUpdateEvent
  | CanvasClearEvent
  | PipelineStageEvent
  | DemoModeEvent
  | HeartbeatEvent;
