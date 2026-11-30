// Doc: frontend-tools and generative-ui/tool-based (react-native/strands-typescript), block titled
// src/agent/agent.ts, verbatim. Both pages show the same agent.
import { createModel } from "../model"; // ADDED: createModel is never defined or imported (FINDINGS.md #3)
import { SYSTEM_PROMPT } from "./prompts"; // ADDED: the page never shows this import
import { Agent } from "@strands-agents/sdk";
import { StrandsAgent } from "@ag-ui/aws-strands";

const strandsAgent = new Agent({
  model: await createModel(),
  systemPrompt: SYSTEM_PROMPT,
  tools: [],
});

export const aguiAgent = new StrandsAgent({
  agent: strandsAgent,
  name: "chart_agent",
  description: "Renders charts from data.",
});
