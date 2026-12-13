import { CopilotChat } from "@copilotkit/react-ui";
import { A2UIRenderer } from "./a2ui/Renderer";
import { HitlApproval } from "./components/HitlApproval";
import { useAguiEvents } from "./hooks/useAguiEvents";
import { apiUrl, getJson } from "./api";
import { buildOfflineDemoDocument } from "./demoDocument";

export function App() {
  const { document, demo, demoReason, pipeline, connected, setDocument } =
    useAguiEvents();

  async function loadHealth() {
    try {
      await getJson("/api/tools/cluster-health");
    } catch {
      setDocument(buildOfflineDemoDocument());
    }
  }

  async function loadFailing() {
    try {
      await getJson("/api/tools/failing-pods?namespace=payments-prod");
    } catch {
      setDocument(buildOfflineDemoDocument());
    }
  }

  async function clearCanvas() {
    try {
      await fetch(apiUrl("/api/canvas/clear"), { method: "POST" });
    } catch {
      setDocument(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <strong>GenUI OpenShift Demo</strong>
          <span>AG-UI chat · A2UI canvas · Gemini · OpenShift tools</span>
        </div>
        <div className="badge-row">
          <span className={`badge ${demo ? "demo" : "live"}`}>
            {demo ? "Demo Data" : "Live OpenShift"}
          </span>
          <span className="badge">{connected ? "SSE live" : "SSE reconnecting"}</span>
          {demoReason ? <span className="badge">{demoReason}</span> : null}
        </div>
      </header>

      <div className="workspace">
        <section className="chat-pane">
          <HitlApproval />
          <CopilotChat
            labels={{
              title: "SRE Copilot",
              initial:
                "Ask me to summarize cluster health for an SRE, or which pods are failing in payments-prod. I will call OpenShift tools and publish an A2UI surface on the canvas.",
            }}
            instructions={`You are an SRE copilot for OpenShift.
Prefer calling tools summarize_cluster_health, list_failing_pods, and get_namespace_overview.
When proposing remediation, call approval_gate and wait for the human decision.
Keep answers concise and operational.`}
          />
        </section>

        <section className="canvas-pane">
          <div className="pane-header">
            <div>
              <h2>A2UI canvas</h2>
              <p>Declarative Card · Table · Metric · Charts · Alert · ApprovalGate</p>
            </div>
          </div>

          <div className="toolbar">
            <button onClick={loadHealth}>Load cluster health</button>
            <button onClick={loadFailing}>Failing pods (payments-prod)</button>
            <button onClick={clearCanvas}>Clear canvas</button>
          </div>

          {pipeline.length > 0 ? (
            <div className="pipeline-strip">
              {pipeline.map((p, i) => (
                <span className="pipeline-chip" key={`${p.stage}-${i}`}>
                  {p.stage}: {p.status}
                </span>
              ))}
            </div>
          ) : null}

          <A2UIRenderer document={document} onDocumentChange={setDocument} />
        </section>
      </div>
    </div>
  );
}
