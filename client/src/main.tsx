import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CopilotKit } from "@copilotkit/react-core";
import "@copilotkit/react-ui/styles.css";
import { App } from "./App";
import "./styles.css";

const runtimeUrl =
  import.meta.env.VITE_API_BASE
    ? `${import.meta.env.VITE_API_BASE.replace(/\/$/, "")}/api/copilotkit`
    : "/api/copilotkit";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CopilotKit runtimeUrl={runtimeUrl}>
      <App />
    </CopilotKit>
  </StrictMode>,
);
