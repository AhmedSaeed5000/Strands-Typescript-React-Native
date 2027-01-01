// ADDED: no React Native page gives a Strands agent to chat with (the quickstart registers CopilotKit's
// built-in agent). This is the React quickstart's main.ts (https://docs.copilotkit.ai/strands-typescript,
// "Use an existing agent", TypeScript tab), verbatim down to the AG-UI wrapper; its server lines
// (createStrandsApp + app.listen(8000)) are in ../../agent_server.ts. Used by the guide pages that show
// no agent of their own (Agent Read-Only Context, HITL Overview, Programmatic Control) and, through
// MyCopilotApp/server.ts, by the Quickstart, Prebuilt Components, Markdown, Headless UI, Multimodal and
// Render agent state in your app.
import { Agent } from "@strands-agents/sdk";
import { OpenAIModel } from "@strands-agents/sdk/models/openai";
import { StrandsAgent } from "@ag-ui/aws-strands";

// Setup your Strands agent
const model = new OpenAIModel({
  apiKey: process.env.OPENAI_API_KEY ?? "",
  modelId: "gpt-6-luna",
});

const agent = new Agent({
  model,
  systemPrompt: "You are a helpful AI assistant.",
});

await agent.initialize();

// Wrap with AG-UI integration
export const aguiAgent = new StrandsAgent({ // CHANGED: + export (the doc's main.ts serves it in the same file)
  agent,
  name: "strands_agent",
});
