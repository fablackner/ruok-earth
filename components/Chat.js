'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef, useState } from 'react';

import Message from './Message';
import { isToolPart } from './ToolCall';

const HERO_PROMPT = 'How are you, Earth?';

const STARTER_PROMPTS = [
  'Do you have a fever right now?',
  'How are your polar ice caps?',
  "What's shaking on your crust today?",
  'Is the Sun acting up — any aurora?',
  'Any asteroids passing close by?',
  "How's the air and weather in Tokyo?",
];

const FOLLOWUP_CATALOG = [
  { tool: 'get_sea_ice', prompt: 'Zoom in on your polar ice' },
  { tool: 'get_global_temperature', prompt: 'Tell me more about your temperature fever' },
  { tool: 'get_enso_status', prompt: 'Are you in El Niño or La Niña?' },
  { tool: 'get_greenhouse_gases', prompt: 'Check your greenhouse gases' },
  { tool: 'search_earthquakes', prompt: 'Any big earthquakes today?' },
  { tool: 'search_volcanic_activity', prompt: 'Which of your volcanoes are active?' },
  { tool: 'search_disasters', prompt: 'Any major disasters right now?' },
  { tool: 'get_space_weather', prompt: "How's the Sun treating your shield?" },
  { tool: 'get_near_earth_objects', prompt: 'Any asteroids passing nearby?' },
];

function getUsedTools(messages) {
  const used = new Set();
  for (const m of messages) {
    for (const part of m.parts ?? []) {
      if (!isToolPart(part)) continue;
      const name = part.type === 'dynamic-tool' ? part.toolName : part.type.slice(5);
      used.add(name);
    }
  }
  return used;
}

function getFollowUps(messages) {
  if (messages.length === 0) return [];
  const last = messages.at(-1);
  if (last?.role !== 'assistant') return [];

  const used = getUsedTools(messages);
  const sentTexts = new Set(
    messages
      .filter((m) => m.role === 'user')
      .flatMap((m) => (m.parts ?? []).filter((p) => p.type === 'text').map((p) => p.text.trim())),
  );

  // Prefer unexplored vital signs first, then fall back to remaining prompts not yet sent.
  const unexplored = FOLLOWUP_CATALOG.filter((f) => !used.has(f.tool) && !sentTexts.has(f.prompt));
  const pool =
    unexplored.length >= 4
      ? unexplored
      : FOLLOWUP_CATALOG.filter((f) => !sentTexts.has(f.prompt));

  return pool.slice(0, 4).map((f) => f.prompt);
}

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, setMessages, sendMessage, status, error, stop } = useChat();
  const busy = status === 'submitted' || status === 'streaming';
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, status]);

  function send(text) {
    if (!text.trim() || busy) return;
    sendMessage({ text });
    setInput('');
  }

  function resetChat() {
    if (busy) stop();
    setMessages([]);
    setInput('');
  }

  const followUps = !busy ? getFollowUps(messages) : [];

  return (
    <main>
      <header>
        <div className="brand">
          <img src="/icon.svg" alt="" width="28" height="28" />
          <h1>How are you, Earth?</h1>
        </div>
        {messages.length > 0 && (
          <button type="button" className="reset" onClick={resetChat}>
            New chat
          </button>
        )}
      </header>

      <div className="messages">
        {messages.length === 0 && (
          <div className="empty">
            <img className="hero-icon" src="/icon.svg" alt="Planet Earth" width="56" height="56" />
            <h2>How are you, Earth?</h2>
            <p>Ask the planet directly — live global sensors, answered in Earth&apos;s own voice.</p>
            <div className="suggestions">
              <button className="primary" onClick={() => send(HERO_PROMPT)}>
                {HERO_PROMPT}
              </button>
              {STARTER_PROMPTS.map((s) => (
                <button key={s} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <Message key={m.id} message={m} />
        ))}

        {status === 'submitted' && <div className="msg assistant thinking">…</div>}
        {error && <div className="error">Something went wrong: {error.message}</div>}

        {followUps.length > 0 && (
          <div className="followups" aria-label="Ask Earth more">
            {followUps.map((prompt) => (
              <button key={prompt} type="button" onClick={() => send(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
        )}

        <div ref={bottom} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Earth anything — or dig deeper into what it just said…"
          autoFocus
        />
        {busy ? (
          <button type="button" onClick={stop}>
            Stop
          </button>
        ) : (
          <button type="submit" disabled={!input.trim()}>
            Send
          </button>
        )}
      </form>
    </main>
  );
}
