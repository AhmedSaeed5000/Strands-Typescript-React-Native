// ADDED: every Strands agent excerpt on the React Native pages calls `await createModel()` and no page
// defines or imports it (the Sub-agents page's Code tab imports it from "./model-factory", never shown).
// Stand-in: the model from the React quickstart's main.ts (https://docs.copilotkit.ai/strands-typescript,
// "Use an existing agent", TypeScript tab), the only Strands model setup the docs give.
import { OpenAIModel } from "@strands-agents/sdk/models/openai";

export async function createModel() {
  return new OpenAIModel({
    apiKey: process.env.OPENAI_API_KEY ?? "",
    modelId: "gpt-6-luna",
  });
}
