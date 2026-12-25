import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
} from 'ai';

import { buildInstructions } from '@/lib/instructions';
import { allTools } from '@/lib/mcp';
import { getModel } from '@/lib/model';

export const maxDuration = 60;

const MAX_HISTORY_MESSAGES = 16;
const MAX_USER_CHARS = 600;

function lastUserTextLength(messages) {
  const last = [...messages].reverse().find((m) => m?.role === 'user');
  if (!last) return 0;
  if (typeof last.content === 'string') return last.content.length;
  return (last.parts ?? [])
    .filter((p) => p?.type === 'text' && typeof p.text === 'string')
    .reduce((sum, p) => sum + p.text.length, 0);
}

export async function POST(req) {
  const body = await req.json();
  const messages = Array.isArray(body?.messages) ? body.messages : [];
  if (messages.length === 0) {
    return new Response('Send a message to Earth first.', { status: 400 });
  }
  if (lastUserTextLength(messages) > MAX_USER_CHARS) {
    return new Response(`Keep it short — text Earth in under ${MAX_USER_CHARS} characters.`, {
      status: 400,
    });
  }

  const trimmed = messages.slice(-MAX_HISTORY_MESSAGES);
  const { tools, instructions } = await allTools();

  const result = streamText({
    model: getModel(),
    instructions: buildInstructions(instructions),
    messages: await convertToModelMessages(trimmed),
    tools,
    maxOutputTokens: 500,
    // Several steps for call -> result -> reply; capped for budget & latency.
    stopWhen: isStepCount(5),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
