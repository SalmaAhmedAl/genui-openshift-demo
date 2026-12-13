import type { A2UIDocument } from "./a2ui.js";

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

export interface PipelineEventInput {
  stage: string;
  status: "started" | "succeeded" | "failed" | "waiting";
  detail?: string;
  artifactPath?: string;
  document?: A2UIDocument;
}
