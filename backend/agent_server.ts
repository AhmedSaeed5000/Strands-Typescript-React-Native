// ADDED: one Express server (port 8393) for every guide page's Strands agent. Each agent is served the way
// the React quickstart's main.ts does it (createStrandsApp(aguiAgent, { path: "/" })), mounted at /<page>;
// the doc's app.listen(8000) becomes the harness port (QA-RULES §4). The page runtimes
// (MyCopilotApp/runtime/pages-server.ts) reach each one with an HttpAgent.
import express from "express";
import { createStrandsApp } from "@ag-ui/aws-strands/server";
import type { StrandsAgent } from "@ag-ui/aws-strands";
import { aguiAgent as base } from "./src/base/agent";
import { aguiAgent as chart } from "./src/chart-agent/agent";
import { aguiAgent as weather } from "./src/tool-rendering/agent";
import { aguiAgent as sharedState } from "./src/shared-state/agent";
import { aguiAgent as interrupt } from "./src/interrupt/interrupt-agent";
import { aguiAgent as supervisor } from "./src/subagents/agent";

export const AGENTS: Record<string, StrandsAgent> = {
  "/base": base, // React quickstart agent: Quickstart + the chat pages (MyCopilotApp/server.ts), Agent Read-Only Context, HITL Overview, Programmatic Control
  "/chart": chart, // Frontend Tools, Components as Tools
  "/tool-rendering": weather,
  "/shared-state": sharedState,
  "/interrupt": interrupt, // Pausing the Agent for Input, Headless Interrupts
  "/subagents": supervisor,
};

const app = express();
for (const [path, agent] of Object.entries(AGENTS)) {
  app.use(path, await createStrandsApp(agent, { path: "/" }));
}
app.get("/", (_req, res) => {
  res.type("text/plain").send("strands agents: " + Object.keys(AGENTS).join(", "));
});

const port = Number(process.env.PORT ?? 8393);
app.listen(port, () => {
  console.log(`Strands agents listening on http://localhost:${port}/<agent>`);
});
