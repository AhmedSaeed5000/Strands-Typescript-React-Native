// Doc: human-in-the-loop/useInterrupt (react-native/strands-typescript), block titled
// src/agent/interrupt-agent.ts, verbatim (the same block is on HITL Overview).
import { Agent, tool } from "@strands-agents/sdk"; // ADDED: the page never shows its imports
import { StrandsAgent } from "@ag-ui/aws-strands"; // ADDED
import { z } from "zod"; // ADDED
import { createModel } from "../model"; // ADDED

// ADDED: ResumeEnvelope and readResume are used and never defined (FINDINGS.md #8). Written from the prose:
// "the pinned @ag-ui/aws-strands 0.2.3 hands the client's payload through untouched and signals a cancel as
// { status: "cancelled" }; the Python adapter wraps an answer as { response: ... } and cancels with
// { cancelled: true }. Read both shapes". The picker's Cancel resolves { cancelled: true }.
type Choice = { chosen_label?: string; chosen_time?: string };
type ResumeEnvelope = Choice & { response?: Choice & { cancelled?: boolean }; status?: string; cancelled?: boolean };
function readResume(answer: ResumeEnvelope | undefined): { choice: Choice; cancelled: boolean } {
  const a = (answer ?? {}) as ResumeEnvelope;
  const inner = a.response && typeof a.response === "object" ? a.response : a;
  const cancelled = a.status === "cancelled" || a.cancelled === true || inner.cancelled === true;
  return { choice: { chosen_label: inner.chosen_label, chosen_time: inner.chosen_time }, cancelled };
}
// ADDED end

export const scheduleMeeting = tool({
  name: "schedule_meeting",
  description:
    "Ask the user to pick a meeting time, then confirm what was scheduled.",
  inputSchema: z.object({
    topic: z.string().describe("Short description of the meeting purpose."),
    attendee: z.string().optional().describe("Who the meeting is with."),
  }),
  callback: ({ topic, attendee }, context) => {
    // Typed optional by the SDK, so this is checked rather than asserted: with
    // no context there is nothing to pause on, and pretending otherwise would
    // schedule a meeting the user never saw.
    if (!context) {
      throw new Error("schedule_meeting needs a tool context to pause on");
    }
    // `attendee` is optional and the reason has to be JSON, which has no
    // `undefined`, so it is omitted rather than sent as undefined.
    const answer = context.interrupt<ResumeEnvelope>({
      name: "schedule_meeting",
      reason: attendee === undefined ? { topic } : { topic, attendee },
    });
    // Three cancel shapes reach here: each bridge's own sentinel for a
    // cancelled resume entry, and the picker's Cancel button, which resolves
    // with a `cancelled` flag inside the payload.
    const { choice, cancelled } = readResume(answer);
    if (cancelled) {
      return `User cancelled. Meeting NOT scheduled: ${topic}`;
    }
    const label = choice.chosen_label || choice.chosen_time;
    return label
      ? `Meeting scheduled for ${label}: ${topic}`
      : `User did not pick a time. Meeting NOT scheduled: ${topic}`;
  },
});

// ADDED: "This showcase mounts a dedicated interrupt agent" — the page never shows it. The tool above on an
// agent with the React quickstart's system prompt; the runtime registers it under the ids the frontends use
// (gen-ui-interrupt on Pausing the Agent for Input, interrupt-headless on Headless Interrupts).
export const aguiAgent = new StrandsAgent({
  agent: new Agent({
    model: await createModel(),
    systemPrompt: "You are a helpful AI assistant.",
    tools: [scheduleMeeting],
  }),
  name: "interrupt_agent",
});
