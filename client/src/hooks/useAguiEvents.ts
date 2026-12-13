import { useEffect, useState } from "react";
import type { A2UIDocument, AguiEvent, PipelineStageEvent } from "@genui/shared";
import { apiUrl } from "../api";

export function useAguiEvents() {
  const [document, setDocument] = useState<A2UIDocument | null>(null);
  const [demo, setDemo] = useState(true);
  const [demoReason, setDemoReason] = useState<string | undefined>();
  const [pipeline, setPipeline] = useState<PipelineStageEvent[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource(apiUrl("/api/agui/events"));
    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);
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
    return () => es.close();
  }, []);

  return { document, demo, demoReason, pipeline, connected };
}
