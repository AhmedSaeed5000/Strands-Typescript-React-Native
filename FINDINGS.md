# Findings: CopilotKit docs, AWS Strands (TypeScript) + React Native

Open doc defects for https://docs.copilotkit.ai/react-native/strands-typescript, found by following each page verbatim in this harness. Not probed on the emulator yet (owner hold before OpenAI calls): every entry below is proven from the doc text and from running the published code without a model call.

Stack: `@copilotkit/react-native` 1.93.1, `@copilotkit/runtime` 1.93.1, `@ag-ui/client` 1.0.5, React Native 0.88.1 (React Native CLI), React 19.3.0, Expo 58.0.26 (Expo modules), `react-native-streamdown` 0.3.0, `react-native-worklets` 0.14.0, `@babel/core` 7.29.13 (pinned, see #15) · `@strands-agents/sdk` 1.27.0, `@ag-ui/aws-strands` 1.0.3, `@modelcontextprotocol/sdk` 1.32.2, `express` 5.3.0, `openai` 6.49.0, `zod` 4.6.7 · Node 24.21.0, npm 11.19.0 · Android emulator (x86_64) · Microsoft Windows 11 Pro · docs snapshot 2026-12-10.

## Dev blockers

### [Quickstart](https://docs.copilotkit.ai/react-native/strands-typescript/quickstart)

**#1** The quickstart never connects a Strands agent: `server.ts` registers CopilotKit's built-in agent (`new BuiltInAgent({ model: "openai:gpt-6-luna", ... })`), and no React Native page shows how to serve a Strands agent (`createStrandsApp`) or register it in the runtime (`HttpAgent`). The page has no Strands code at all. The demo registers the React quickstart's agent instead (`MyCopilotApp/server.ts`); the doc's file is kept in `MyCopilotApp/doc-verbatim/server.ts`.
- **Result:** following the page gives a chat with the built-in agent, never with a Strands agent; every guide page's `src/agent/*.ts` excerpt needs that wiring, which the reader has to find on the React quickstart (https://docs.copilotkit.ai/strands-typescript) or work out alone.
- **Result (team status document, 2026-12-09):** ✅ (working, but the Strands agent setup snippets are missing). Status set from the team's document; the page is filmed (not probed).

### [Shared State](https://docs.copilotkit.ai/react-native/strands-typescript/shared-state)

**#7** The agent cannot be built from the page. `ShowcaseStrandsAgent extends BoardStateStrandsAgent`, and `BoardStateStrandsAgent` is never defined on any page (the Sub-agents Code tab imports it from `./todo-state-sync`, never shown). The config wires `set_notes`, but the tool is never defined on the page; `parseToolInput` and `formatPreferencesBlock` are used and never defined; the Strands `Agent` and the `ShowcaseStrandsAgent` call are left to "Pass `config` to `ShowcaseStrandsAgent` with your Strands `Agent`."
- **Doc:** `export class ShowcaseStrandsAgent extends BoardStateStrandsAgent { ... }` · `set_notes: { stateFromArgs: notesStateFromArgs }`
- **Error:** the page's two `src/agent/agent.ts` blocks, as published: `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../state'`; with the page's `state.ts` in place, `BoardStateStrandsAgent` is still undefined.
- **Confirmed by harness:** `backend/src/shared-state/` (`ADDED:` the adapter's `StrandsAgent` as the base class, `set_notes`, `parseToolInput` and `formatPreferencesBlock` copied from the Sub-agents page's Code tab, an `Agent` with the quickstart prompt). Not probed yet.
- **Result (team status document, 2026-12-09):** ✅ (works once the missing set_notes tool is added). Status set from the team's document; the page is filmed (not probed).

### [Sub-agents](https://docs.copilotkit.ai/react-native/strands-typescript/multi-agent/subagents)

**#2** The page has no React Native frontend and no supervisor agent. The prose ends with "On the frontend, the delegation log is a reactive render of the `delegations` slot" and no code; the Code tab beside the demo has only the web (Next.js) app (`page.tsx` with `"use client"`, `delegation-log.tsx`, `route.ts`). The excerpts give the sub-agent tools and `makeSubagentStateFromResult`, but never the supervisor `Agent`, its system prompt, or the `toolBehaviors` that wire the state hook (those are only in the Code tab's `agent.ts`, whose `./model-factory`, `./prompts` and `./todo-state-sync` are never shown).
- **Confirmed by harness:** `MyCopilotApp/pages/subagents/src/DelegationLog.tsx` and `backend/src/subagents/agent.ts` (`ADDED:`). Not probed yet.

### [Headless Interrupts](https://docs.copilotkit.ai/react-native/strands-typescript/human-in-the-loop/headless)
**#16 The interrupt_headless agent snippet is missing.**
- **Result (team status document, 2026-12-02 alignment):** ❌. Status set from the team's document (Flow A2); the page is not filmed.

### [Governed Action Approval UI](https://docs.copilotkit.ai/react-native/strands-typescript/human-in-the-loop/governed-actions)

- **#14** **Result (team status document, 2026-12-09):** ❌ (the send_email tool snippet is Python; no Strands equivalent (works for HITL)). Status set from the team's document; the page is not filmed.

### [Render agent state in your app](https://docs.copilotkit.ai/react-native/strands-typescript/shared-state/rendering-in-app)

**#17** The page gives no Strands agent that can read or change the `items` state its task board shows.
- **Doc:** "Ask the agent to add a task called "Write the launch post"". The page has only the React Native side; it never shows a tool or agent that writes `items`.
- **Result:** with the default agent from the React quickstart (https://docs.copilotkit.ai/strands-typescript), sent `items` and that prompt through the runtime (2027-01-01, local run, no emulator): "I can’t add tasks to your list from here", no change to `items`; asked what is on the board, it says it has no access to it.
- Until 2027-01-01 the harness ran this page on CopilotKit's built-in agent, which has its own state tools, so the gap did not show.

## Minor notes

- **#3** `createModel()` is called by every `src/agent/agent.ts` excerpt and never defined or imported (`ReferenceError: createModel is not defined` as published); the React quickstart's `OpenAIModel` is the stand-in.
- **#4** The Strands install line (`npm install @ag-ui/aws-strands @strands-agents/sdk express`, React quickstart TypeScript tab) leaves out `openai`, an optional peer of `@strands-agents/sdk`: the doc's `import { OpenAIModel } from "@strands-agents/sdk/models/openai"` fails with `ERR_MODULE_NOT_FOUND: Cannot find package 'openai'`. Installed in the harness.
- **#5** Tool Call Rendering: the `get_weather` tool uses `getWeatherImpl` (never defined) and shows no imports, and no agent registers the tool.
- **#6** Frontend Tools: the agent shown is the Components as Tools chart agent; its `SYSTEM_PROMPT` names `render_bar_chart`, never `filter_tasks`, though the page says "a model with no instruction about it will answer in prose and never call it".
- **#8** Pausing the Agent for Input: `ResumeEnvelope` and `readResume` are used and never defined, and the "dedicated interrupt agent" (registered as `gen-ui-interrupt`) is never shown. The prose describes `@ag-ui/aws-strands` 0.2.3; a new install gets 1.0.2.
- **#9** Headless Interrupts: no agent for `interrupt-headless` is given; the harness registers the Pausing the Agent for Input agent under that id.
- **#10** Links to State Streaming (`shared-state/streaming`, from Shared State, Render agent state in your app, Agent Read-Only Context and Sub-agents) and State Rendering (`generative-ui/state-rendering`, from the Generative UI overview) have no page: in the browser they redirect to Shared State and to the Generative UI overview.
- **#11** Agent Read-Only Context: "The setup above shows the code for your framework", but the page shows no agent setup.
- **#12** Guide pages set `runtimeUrl = "http://localhost:8200/api/copilotkit"`; on the Android emulator `localhost` is the device (the comment points to the quickstart's `10.0.2.2`).
- **#13** Markdown Rendering and Multimodal Attachments: the message list the snippets plug into is left to the reader (harness list added).
- **#14** Governed Action Approval UI: the interrupt path's only agent is LangGraph Python (`agent.py`); the page is run with its `useHumanInTheLoop` path.
- **#15** Prebuilt Components / Markdown: `react-native-streamdown` needs `react-native-worklets` Bundle Mode (Babel plugin, Metro config, a Metro patch), only described in that library's own guide. The app keeps the reference harness's Babel pin (7.29.13 / 7.29.14): with 7.29.16 every reply rendered by `/components` crashed there (`[Worklets] Tried to synchronously call a Remote Function`).
- **#18** Prebuilt Components, Markdown Rendering, Headless UI and Multimodal Attachments define no Strands agent and link to none; the demos use the default agent from the React quickstart (https://docs.copilotkit.ai/strands-typescript).
