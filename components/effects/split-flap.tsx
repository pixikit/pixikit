'use client';

import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import { useInView, useMotionLevel, type MotionSetting } from '@/components/effects/motion';

export type SplitFlapProps = {
  /** What the board settles on, e.g. "OPEN NOW" or "TUE 09:30". */
  text: string;
  /** Milliseconds before the first tile starts. */
  delay?: number;
  animate?: MotionSetting;
  className?: string;
  /** Classes for each tile, e.g. a size. */
  tileClassName?: string;
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:·';

/**
 * Text on flip tiles, like a departures board: each tile runs through the
 * alphabet and lands on its letter, left to right, the first time it comes
 * into view. The page holds the real text from the start.
 */
export function SplitFlap({ text, delay = 0, animate, className, tileClassName }: SplitFlapProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const level = useMotionLevel(animate);
  const seen = useInView(ref);
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (level === 'off') {
      setShown(text);
      return;
    }
    if (!seen) return;
    const flips = level === 'subtle' ? 3 : 8;
    const step = 45;
    const start = performance.now() + delay;
    let frame = 0;
    const tick = (now: number) => {
      let done = true;
      const next = [...text]
        .map((char, index) => {
          if (char === ' ') return ' ';
          const turns = Math.floor((now - start) / step) - index * 2;
          if (turns >= flips) return char;
          done = false;
          if (turns < 0) return ' ';
          return ALPHABET[(index * 7 + turns * 5) % ALPHABET.length];
        })
        .join('');
      setShown(next);
      if (!done) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, seen, level, delay]);

  return (
    <span ref={ref} data-slot="split-flap" className={cn('inline-flex flex-wrap gap-1', className)}>
      <span className="sr-only">{text}</span>
      {[...shown.padEnd(text.length)].slice(0, text.length).map((char, index) => (
        <span
          key={index}
          aria-hidden
          className={cn(
            'relative grid h-[1.6em] w-[1.15em] place-items-center overflow-hidden rounded-[0.2em] bg-foreground font-mono font-semibold text-background',
            text[index] === ' ' && 'bg-transparent',
            tileClassName,
          )}
        >
          {char}
          {text[index] !== ' ' && (
            <span className="absolute inset-x-0 top-1/2 h-px bg-background/25" />
          )}
        </span>
      ))}
    </span>
  );
}
