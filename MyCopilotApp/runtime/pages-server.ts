// ADDED: Copilot Runtime for the guide pages that run on a Strands agent (port 8342). No React Native page
// wires a Strands agent into the runtime; the wiring is the React quickstart's "Setup Copilot Runtime"
// (https://docs.copilotkit.ai/strands-typescript: an HttpAgent pointing at the agent server). One runtime per
// page, mounted at /<page-id>/api/copilotkit, with the page's agent under the id(s) the page's frontend uses.
// Built like the quickstart's server.ts (createCopilotNodeListener, cors: true).
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { HttpAgent } from "@ag-ui/client";
import { CopilotRuntime } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";

const AGENT_SERVER = process.env.AGENT_SERVER_URL ?? "http://localhost:8343";
// page id -> agent server path (backend/agent_server.ts) and the agent ids the page's frontend asks for
const PAGES: Record<string, { path: string; ids?: string[] }> = {
  "frontend-tools": { path: "/chart" },
  "tool-based": { path: "/chart" },
  "tool-rendering": { path: "/tool-rendering" },
  "shared-state": { path: "/shared-state" },
  "agent-readonly": { path: "/base" },
  "human-in-the-loop": { path: "/base" },
  "use-interrupt": { path: "/interrupt", ids: ["gen-ui-interrupt"] },
  "headless-interrupts": { path: "/interrupt", ids: ["interrupt-headless"] },
  subagents: { path: "/subagents" },
  "programmatic-control": { path: "/base" },
};

type Listener = (req: IncomingMessage, res: ServerResponse) => unknown;
const listeners: [string, Listener][] = Object.entries(PAGES).map(([page, { path, ids }]) => {
  const agents = Object.fromEntries((ids ?? ["default"]).map((id) => [id, new HttpAgent({ url: `${AGENT_SERVER}${path}/` })]));
  const runtime = new CopilotRuntime({ agents });
  return [`/${page}/`, createCopilotNodeListener({ runtime, basePath: `/${page}/api/copilotkit`, cors: true }) as Listener];
});

const port = Number(process.env.PORT ?? 8342);
createServer((req, res) => {
  const hit = listeners.find(([prefix]) => (req.url ?? "").startsWith(prefix));
  if (hit) return hit[1](req, res);
  res.writeHead(req.url === "/" ? 200 : 404, { "content-type": "text/plain" });
  res.end(req.url === "/" ? "page runtimes: " + Object.keys(PAGES).join(", ") : "not found");
}).listen(port, () => console.log(`page runtimes listening at http://localhost:${port}/<page>/api/copilotkit`));
