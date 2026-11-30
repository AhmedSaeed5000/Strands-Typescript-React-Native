// Doc: shared-state (react-native/strands-typescript), the two blocks titled src/agent/agent.ts, verbatim
// (ShowcaseStrandsAgent, then the config with set_notes).
import type { RunAgentInput } from "@ag-ui/core"; // ADDED: the page never shows this import
import { StrandsAgent as BoardStateStrandsAgent } from "@ag-ui/aws-strands"; // ADDED: BoardStateStrandsAgent is never defined on any page (FINDINGS.md #7); stand-in = the adapter's StrandsAgent
import { withStateContext } from "./state"; // ADDED
import { Agent, tool } from "@strands-agents/sdk"; // ADDED
import { z } from "zod"; // ADDED
import { createModel } from "../model"; // ADDED

export class ShowcaseStrandsAgent extends BoardStateStrandsAgent {
  override async *run(inputData: RunAgentInput) {
    // The adapter exposes context during model calls and restores history afterward.
    yield* super.run(withStateContext(inputData));
  }
}

import type { StrandsAgentConfig } from "@ag-ui/aws-strands";
import { notesStateFromArgs } from "./state";

const config: StrandsAgentConfig = {
  toolBehaviors: {
    // Shared State (Read + Write) — notes panel.
    set_notes: { stateFromArgs: notesStateFromArgs },
  },
};

// ADDED: the page names the set_notes tool and never defines it; copied verbatim from tools.ts in the
// Sub-agents page's Code tab, the only place it appears.
export const setNotes = tool({
  name: "set_notes",
  description:
    "Replace the notes array in shared state with the full updated list. Use whenever the user asks you to remember something. ALWAYS pass the FULL notes list (existing + new), not a diff. Keep each note short (< 120 chars).",
  inputSchema: z.object({
    notes: z
      .array(z.string())
      .describe("The complete updated list of short note strings."),
  }),
  callback: ({ notes }) => `Notes updated. Tracking ${notes.length} note(s).`,
});

// ADDED: "Pass `config` to `ShowcaseStrandsAgent` with your Strands `Agent`." The page shows neither the
// Agent nor that call; the React quickstart's system prompt, the page's tool.
export const aguiAgent = new ShowcaseStrandsAgent({
  agent: new Agent({
    model: await createModel(),
    systemPrompt: "You are a helpful AI assistant.",
    tools: [setNotes],
  }),
  name: "strands_agent",
  config,
});
