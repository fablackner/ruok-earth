'use client';

import { useEffect, useState } from 'react';

export default function EarthLogo({ size = 28, blink = false, className = '', alt = '' }) {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!blink) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let timer;

    const wait = (ms) =>
      new Promise((resolve) => {
        timer = setTimeout(resolve, ms);
      });

    async function loop() {
      while (!cancelled) {
        await wait(3200 + Math.random() * 3300);
        if (cancelled) break;

        setBlinking(true);
        await wait(140);
        if (cancelled) break;
        setBlinking(false);

        // Occasional quick double-blink so it feels natural.
        if (Math.random() < 0.2) {
          await wait(140);
          if (cancelled) break;
          setBlinking(true);
          await wait(140);
          if (cancelled) break;
          setBlinking(false);
        }
      }
    }

    loop();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [blink]);

  return (
    <span
      className={`earth-logo ${blinking ? 'is-blinking' : ''} ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      <img
        className="open-frame"
        src="/earth-open.png"
        alt={alt}
        width={size}
        height={size}
      />
      {blink && (
        <img
          className="blink-frame"
          src="/earth-blink.png"
          alt=""
          aria-hidden="true"
          width={size}
          height={size}
        />
      )}
    </span>
  );
}
