// ADDED: the Sub-agents page never shows the supervisor agent, its system prompt, or where
// makeSubagentStateFromResult is wired (FINDINGS.md #2). The toolBehaviors below are verbatim from
// buildShowcaseAgent in agent.ts of the page's Code tab; that file's model ("./model-factory") and
// SYSTEM_PROMPT ("./prompts") are never shown, so the supervisor prompt is the harness's own.
import { Agent } from "@strands-agents/sdk";
import { StrandsAgent, type StrandsAgentConfig } from "@ag-ui/aws-strands";
import { createModel } from "../model";
import { makeSubagentStateFromResult } from "./state";
import { critiqueAgent, researchAgent, writingAgent } from "./tools";

const config: StrandsAgentConfig = {
  toolBehaviors: {
    // Sub-agents — append a delegation entry carrying the actual output.
    research_agent: {
      stateFromResult: makeSubagentStateFromResult("research_agent"),
    },
    writing_agent: {
      stateFromResult: makeSubagentStateFromResult("writing_agent"),
    },
    critique_agent: {
      stateFromResult: makeSubagentStateFromResult("critique_agent"),
    },
  },
};

export const aguiAgent = new StrandsAgent({
  agent: new Agent({
    model: await createModel(),
    systemPrompt:
      "You are a supervisor. For a writing request, delegate research to research_agent, the draft to writing_agent and a review to critique_agent, then give the user the final text.",
    tools: [researchAgent, writingAgent, critiqueAgent],
  }),
  name: "supervisor",
  config,
});
