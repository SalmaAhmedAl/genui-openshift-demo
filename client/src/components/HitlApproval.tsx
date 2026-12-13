import { useCopilotAction } from "@copilotkit/react-core";

/** Chat-side HITL gate via renderAndWaitForResponse. */
export function HitlApproval() {
  useCopilotAction({
    name: "approval_gate",
    description:
      "Ask a human to approve or reject a proposed OpenShift remediation before continuing.",
    parameters: [
      {
        name: "title",
        type: "string",
        description: "Short title for the approval request",
        required: true,
      },
      {
        name: "summary",
        type: "string",
        description: "What will happen if approved",
        required: true,
      },
      {
        name: "risk",
        type: "string",
        description: "Risk statement",
        required: false,
      },
    ],
    renderAndWaitForResponse: ({ args, respond, status }) => {
      if (status === "complete") {
        return (
          <div className="hitl-card">
            <h4>Decision recorded</h4>
            <p>{args.title}</p>
          </div>
        );
      }
      return (
        <div className="hitl-card">
          <h4>{args.title || "Approval required"}</h4>
          <p>{args.summary}</p>
          {args.risk ? <p>Risk: {args.risk}</p> : null}
          <div className="actions">
            <button
              className="yes"
              disabled={status !== "executing"}
              onClick={() => respond?.({ approved: true })}
            >
              Approve
            </button>
            <button
              className="no"
              disabled={status !== "executing"}
              onClick={() => respond?.({ approved: false })}
            >
              Reject
            </button>
          </div>
        </div>
      );
    },
  });

  return null;
}
