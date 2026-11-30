// ADDED: Tool Call Rendering shows only the get_weather tool, never an agent that registers it. The agent
// below is the Components as Tools agent shape (src/agent/agent.ts) with the page's tool in `tools` and the
// React quickstart's system prompt.
import { Agent } from "@strands-agents/sdk";
import { StrandsAgent } from "@ag-ui/aws-strands";
import { createModel } from "../model";
import { getWeather } from "./tools";

const strandsAgent = new Agent({
  model: await createModel(),
  systemPrompt: "You are a helpful AI assistant.",
  tools: [getWeather],
});

export const aguiAgent = new StrandsAgent({
  agent: strandsAgent,
  name: "weather_agent",
});
