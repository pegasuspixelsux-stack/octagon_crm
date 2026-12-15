'use client';

import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Footer wordmark scaled so the word spans the full container width.
 * Only the top `visible` share of its height shows (cut flat on the line below it).
 */
export default function FitWordmark({ text, visible = 0.75 }: { text: string; visible?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<number | null>(null);

  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current || !word.current) return;
      const BASE = 100;
      word.current.style.fontSize = `${BASE}px`;
      const wordWidth = word.current.getBoundingClientRect().width;
      if (wordWidth <= 0) return;
      const next = (BASE * box.current.clientWidth) / wordWidth;
      // Restore the real size right away: React won't re-apply an unchanged font size after the 100px probe.
      word.current.style.fontSize = `${next}px`;
      setSize(next);
    };
    fit();
    const observer = new ResizeObserver(fit);
    if (box.current) observer.observe(box.current);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className="w-full overflow-hidden select-none"
      style={{ height: size ? size * visible : undefined, visibility: size ? 'visible' : 'hidden' }}
    >
      <span
        ref={word}
        className="block whitespace-nowrap leading-none font-semibold tracking-tighter text-white/25"
        style={{ fontSize: size ?? 100, width: 'max-content' }}
      >
        {text}
      </span>
    </div>
  );
}
