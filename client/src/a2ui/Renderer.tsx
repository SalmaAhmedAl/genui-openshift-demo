import { useMemo, useState } from "react";
import type {
  A2UIDocument,
  A2UINode,
  A2UIApprovalGate,
  A2UIBarChart,
  A2UIStatusChart,
  A2UIMetric,
  A2UITable,
  A2UIAlert,
  A2UITabs,
  A2UILayout,
  A2UICard,
  A2UIText,
} from "../shared/a2ui";
import { apiUrl } from "../api";

function MetricView({ node }: { node: A2UIMetric }) {
  return (
    <div className="a2-metric">
      <div className="label">{node.label}</div>
      <div className="value">{node.value}</div>
      {node.trend ? (
        <div className={`trend ${node.trend}`}>
          {node.trend === "up" ? "↑" : node.trend === "down" ? "↓" : "→"}
          {node.trendValue ? ` ${node.trendValue}` : ""}
        </div>
      ) : null}
      {node.hint ? <div className="sub">{node.hint}</div> : null}
    </div>
  );
}

function TableView({ node }: { node: A2UITable }) {
  return (
    <div className="a2-table-wrap">
      {node.title ? <h3>{node.title}</h3> : null}
      <table className="a2-table">
        <thead>
          <tr>
            {node.columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {node.rows.map((row, i) => (
            <tr key={i}>
              {node.columns.map((c) => (
                <td key={c.key}>{String(row[c.key] ?? "")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BarChartView({ node }: { node: A2UIBarChart }) {
  const max = Math.max(1, ...node.data.map((d) => d.value));
  return (
    <div className="a2-chart">
      <h3>{node.title}</h3>
      {node.description ? <div className="sub">{node.description}</div> : null}
      <div className="bars">
        {node.data.map((d) => (
          <div className="bar-row" key={d.label}>
            <span>{d.label}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: `${Math.round((d.value / max) * 100)}%` }}
              />
            </div>
            <strong>{d.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusChartView({ node }: { node: A2UIStatusChart }) {
  return (
    <div className="a2-chart">
      <h3>{node.title}</h3>
      {node.description ? <div className="sub">{node.description}</div> : null}
      <div className="status-pills">
        {node.data.map((d) => (
          <div className="status-pill" key={d.label}>
            <strong>{d.value}</strong>
            <span>{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AlertView({ node }: { node: A2UIAlert }) {
  return (
    <div className={`a2-alert ${node.severity}`}>
      <div className="sev">{node.severity}</div>
      <h3>{node.title}</h3>
      <p className="sub">{node.body}</p>
    </div>
  );
}

function ApprovalGateView({
  node,
  onDecision,
}: {
  node: A2UIApprovalGate;
  onDecision: (actionId: string, decision: "approved" | "rejected") => void;
}) {
  return (
    <div className="a2-gate">
      <h3>{node.title}</h3>
      <p className="sub">{node.summary}</p>
      {node.risk ? <p className="sub">Risk: {node.risk}</p> : null}
      {node.status === "pending" || !node.status ? (
        <div className="gate-actions">
          <button className="approve" onClick={() => onDecision(node.actionId, "approved")}>
            Approve
          </button>
          <button className="reject" onClick={() => onDecision(node.actionId, "rejected")}>
            Reject
          </button>
        </div>
      ) : (
        <div className="gate-status">Status: {node.status}</div>
      )}
    </div>
  );
}

function TabsView({
  node,
  onDecision,
}: {
  node: A2UITabs;
  onDecision: (actionId: string, decision: "approved" | "rejected") => void;
}) {
  const [active, setActive] = useState(node.tabs[0]?.id ?? "");
  const tab = node.tabs.find((t) => t.id === active) ?? node.tabs[0];
  return (
    <div>
      <div className="tabs">
        {node.tabs.map((t) => (
          <button
            key={t.id}
            className={t.id === tab?.id ? "active" : ""}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="a2-layout">
        {tab?.children.map((child) => (
          <NodeView key={child.id} node={child} onDecision={onDecision} />
        ))}
      </div>
    </div>
  );
}

function LayoutView({
  node,
  onDecision,
}: {
  node: A2UILayout;
  onDecision: (actionId: string, decision: "approved" | "rejected") => void;
}) {
  return (
    <div
      className={`a2-layout ${node.direction === "row" ? "row" : ""}`}
      style={{ gap: node.gap ?? 12 }}
    >
      {node.title ? <h2 style={{ margin: 0, fontSize: "1rem" }}>{node.title}</h2> : null}
      {node.children.map((child) => (
        <NodeView key={child.id} node={child} onDecision={onDecision} />
      ))}
    </div>
  );
}

function CardView({
  node,
  onDecision,
}: {
  node: A2UICard;
  onDecision: (actionId: string, decision: "approved" | "rejected") => void;
}) {
  return (
    <div className="a2-card">
      <h3>{node.title}</h3>
      {node.subtitle ? <div className="sub">{node.subtitle}</div> : null}
      <div className="a2-layout">
        {(node.children ?? []).map((child) => (
          <NodeView key={child.id} node={child} onDecision={onDecision} />
        ))}
      </div>
    </div>
  );
}

function TextView({ node }: { node: A2UIText }) {
  return <p className="sub">{node.text}</p>;
}

function NodeView({
  node,
  onDecision,
}: {
  node: A2UINode;
  onDecision: (actionId: string, decision: "approved" | "rejected") => void;
}) {
  switch (node.type) {
    case "Layout":
      return <LayoutView node={node} onDecision={onDecision} />;
    case "Tabs":
      return <TabsView node={node} onDecision={onDecision} />;
    case "Card":
      return <CardView node={node} onDecision={onDecision} />;
    case "Table":
      return <TableView node={node} />;
    case "Metric":
      return <MetricView node={node} />;
    case "BarChart":
      return <BarChartView node={node} />;
    case "StatusChart":
      return <StatusChartView node={node} />;
    case "Alert":
      return <AlertView node={node} />;
    case "ApprovalGate":
      return <ApprovalGateView node={node} onDecision={onDecision} />;
    case "Text":
      return <TextView node={node} />;
    default:
      return null;
  }
}

function patchApprovalStatus(
  node: A2UINode,
  actionId: string,
  decision: "approved" | "rejected",
): A2UINode {
  if (node.type === "ApprovalGate" && node.actionId === actionId) {
    return { ...node, status: decision };
  }
  if (node.type === "Layout" || node.type === "Card") {
    return {
      ...node,
      children: (node.children ?? []).map((c) =>
        patchApprovalStatus(c, actionId, decision),
      ),
    };
  }
  if (node.type === "Tabs") {
    return {
      ...node,
      tabs: node.tabs.map((t) => ({
        ...t,
        children: t.children.map((c) => patchApprovalStatus(c, actionId, decision)),
      })),
    };
  }
  return node;
}

export function A2UIRenderer({
  document,
  onDocumentChange,
}: {
  document: A2UIDocument | null;
  onDocumentChange?: (doc: A2UIDocument) => void;
}) {
  const onDecision = useMemo(
    () => async (actionId: string, decision: "approved" | "rejected") => {
      if (document && onDocumentChange) {
        onDocumentChange({
          ...document,
          updatedAt: new Date().toISOString(),
          root: patchApprovalStatus(document.root, actionId, decision),
        });
      }
      try {
        await fetch(apiUrl("/api/approvals"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ actionId, decision }),
        });
      } catch {
        // offline preview — local patch above is enough
      }
    },
    [document, onDocumentChange],
  );

  if (!document) {
    return (
      <div className="empty-canvas">
        <strong>A2UI canvas is waiting</strong>
        Ask the copilot to summarize cluster health, or load demo tools below.
        The agent will publish a declarative surface (metrics, tables, charts,
        approval gates) here over AG-UI events.
      </div>
    );
  }

  return (
    <div>
      <div className="pane-header">
        <div>
          <h2>{document.title ?? document.surfaceId}</h2>
          <p>
            surface <code>{document.surfaceId}</code> · updated{" "}
            {new Date(document.updatedAt).toLocaleTimeString()}
          </p>
        </div>
      </div>
      <NodeView node={document.root} onDecision={onDecision} />
    </div>
  );
}
