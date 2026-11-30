// Doc: generative-ui/tool-rendering (react-native/strands-typescript), block titled src/agent/tools.ts, verbatim.
import { tool } from "@strands-agents/sdk"; // ADDED: the page never shows its imports
import { z } from "zod"; // ADDED
import { getWeatherImpl } from "./tool-impls"; // ADDED: getWeatherImpl is never defined (FINDINGS.md #5)

export const getWeather = tool({
  name: "get_weather",
  description: "Get current weather for a location.",
  inputSchema: z.object({
    location: z.string().describe("The location to get weather for."),
  }),
  callback: ({ location }) => JSON.stringify(getWeatherImpl(location)),
});
