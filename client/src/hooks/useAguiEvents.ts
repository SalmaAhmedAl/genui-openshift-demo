import { useEffect, useState } from "react";
import type { A2UIDocument, AguiEvent, PipelineStageEvent } from "../shared/a2ui";
import { apiUrl } from "../api";
import { buildOfflineDemoDocument } from "../demoDocument";

export function useAguiEvents() {
  const [document, setDocument] = useState<A2UIDocument | null>(null);
  const [demo, setDemo] = useState(true);
  const [demoReason, setDemoReason] = useState<string | undefined>();
  const [pipeline, setPipeline] = useState<PipelineStageEvent[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let closed = false;
    let es: EventSource | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    try {
      es = new EventSource(apiUrl("/api/agui/events"));
    } catch {
      setDocument(buildOfflineDemoDocument());
      setDemoReason("API unreachable — offline demo canvas");
      return;
    }

    es.onopen = () => {
      if (closed) return;
      setConnected(true);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
    es.onerror = () => {
      if (closed) return;
      setConnected(false);
      fallbackTimer = setTimeout(() => {
        if (!closed) {
          setDocument((prev) => prev ?? buildOfflineDemoDocument());
          setDemo(true);
          setDemoReason("API unreachable — offline demo canvas");
        }
      }, 1200);
    };
    es.onmessage = (msg) => {
      try {
        const event = JSON.parse(msg.data) as AguiEvent;
        if (event.type === "canvas.update") {
          setDocument(event.document);
        } else if (event.type === "canvas.clear") {
          setDocument(null);
        } else if (event.type === "demo.mode") {
          setDemo(event.demo);
          setDemoReason(event.reason);
        } else if (event.type === "pipeline.stage") {
          setPipeline((prev) => [event, ...prev].slice(0, 8));
        }
      } catch {
        // ignore malformed frames
      }
    };
    return () => {
      closed = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      es?.close();
    };
  }, []);

  return { document, demo, demoReason, pipeline, connected, setDocument };
}
