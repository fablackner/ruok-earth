'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef, useState } from 'react';

import EarthLogo from './EarthLogo';
import Message from './Message';
import { isToolPart } from './ToolCall';

const HERO_PROMPT = 'Earth, are you ok?';

const STARTER_PROMPTS = [
  'Any big quakes or tsunamis?',
  'Are your volcanoes behaving?',
  'Is the Sun messing with you?',
  'Do you have a fever?',
  'How are your ice caps holding up?',
  'Send me a selfie!',
  'Seen any cool animals today?',
];

const FOLLOWUP_CATALOG = [
  { tool: 'search_volcanic_activity', prompt: 'Any volcanoes acting up?' },
  { tool: 'get_tsunami_alerts', prompt: 'Any tsunami warnings?' },
  { tool: 'search_earthquakes', prompt: "What's shaking right now?" },
  { tool: 'get_earth_photo', prompt: 'Send me a selfie!' },
  { tool: 'get_space_weather', prompt: "How's the Sun treating you?" },
  { tool: 'get_global_temperature', prompt: 'How bad is your fever?' },
  { tool: 'get_sea_ice', prompt: 'How are your ice caps?' },
  { tool: 'get_near_earth_objects', prompt: 'Any asteroids passing by?' },
  { tool: 'search_disasters', prompt: 'Anything serious going on?' },
  { tool: 'get_wildlife_sightings', prompt: 'Seen any cool animals today?' },
  { tool: 'get_ocean_temperature', prompt: 'How warm are your oceans?' },
  { tool: 'get_fireballs', prompt: 'Did any space rocks hit you?' },
  { tool: 'get_earth_rotation', prompt: 'Are you spinning on time?' },
  { tool: 'get_ozone_hole', prompt: "How's your ozone hole?" },
  { tool: 'get_sea_level', prompt: 'How fast are your seas rising?' },
  { tool: 'get_snow_cover', prompt: 'How much snow do you have?' },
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
          <EarthLogo size={30} blink className="header-icon" />
          <h1>
            ruok<span className="dot-earth">.earth</span>
          </h1>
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
            <EarthLogo size={84} blink className="hero-icon" alt="ruok.earth" />
            <h2>
              ruok<span className="dot-earth">.earth</span>
            </h2>
            <p className="pitch">Ask Earth how it&apos;s doing.</p>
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
            <p className="sources-note">
              Live data from USGS, NOAA, tsunami.gov, NASA &amp; Smithsonian. For safety alerts,
              always follow local authorities.
            </p>
          </div>
        )}

        {messages.map((m) => (
          <Message key={m.id} message={m} />
        ))}

        {status === 'submitted' && (
          <div className="msg assistant">
            <EarthLogo size={26} blink className="avatar" />
            <div className="msg-body">
              <div className="bubble typing" aria-label="Earth is typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}

        {error && <div className="error">Something went wrong: {error.message}</div>}

        {followUps.length > 0 && (
          <div className="followups" aria-label="Keep texting Earth">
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
          placeholder='Text Earth… e.g. "earth, are you ok?"'
          maxLength={600}
          autoFocus
        />
        {busy ? (
          <button type="button" className="stop" onClick={stop}>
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
