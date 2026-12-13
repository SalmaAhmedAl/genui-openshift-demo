import { EventEmitter } from "node:events";
import type { AguiEvent, A2UIDocument } from "@genui/shared";

class AguiEventBus extends EventEmitter {
  private lastDocument: A2UIDocument | null = null;
  private demo = true;

  publish(event: AguiEvent) {
    if (event.type === "canvas.update") {
      this.lastDocument = event.document;
    }
    if (event.type === "canvas.clear") {
      this.lastDocument = null;
    }
    if (event.type === "demo.mode") {
      this.demo = event.demo;
    }
    this.emit("event", event);
  }

  getSnapshot() {
    return {
      document: this.lastDocument,
      demo: this.demo,
    };
  }
}

export const aguiBus = new AguiEventBus();

export function nowIso() {
  return new Date().toISOString();
}
