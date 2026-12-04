'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export type DotMatrixProps = {
  /** What the board shows: letters, digits and common punctuation; long text wraps at spaces. */
  text?: string;
  /** Numbers in the text count up from zero when the board comes into view. */
  countUp?: boolean;
  /** Seconds the count takes. */
  duration?: number;
  /** Each dot's size in pixels; the board shrinks to fit a narrower container. */
  dotSize?: number;
  /** The space between dots in pixels; it shrinks with the dots. */
  gap?: number;
  /** The lit dots' colour. */
  color?: string;
  /** The unlit dots' colour. */
  offColor?: string;
  /** A soft glow around the lit dots. */
  glow?: boolean;
  /** The lit dots fade in and out, out of step with each other. */
  twinkle?: boolean;
  className?: string;
};

/** A 5x7 dot font: seven rows of five, 1 for a lit dot. */
const GLYPHS: Record<string, string[]> = {
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '10001', '11001', '10101', '10011', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00010', '00100', '00000', '00100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '/': ['00001', '00001', '00010', '00100', '01000', '10000', '10000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '"': ['01010', '01010', '01010', '00000', '00000', '00000', '00000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '#': ['01010', '01010', '11111', '01010', '11111', '01010', '01010'],
  $: ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '*': ['00000', '00100', '10101', '01110', '10101', '00100', '00000'],
  '<': ['00010', '00100', '01000', '10000', '01000', '00100', '00010'],
  '>': ['01000', '00100', '00010', '00001', '00010', '00100', '01000'],
  _: ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
};

const KEYFRAMES = '@keyframes pk-dot-matrix-twinkle{0%,100%{opacity:1}50%{opacity:.45}}';

const BLANK = GLYPHS[' '];
const DEFAULT_TEXT = '40%';
/** Blank rows between two lines of text. */
const LEADING = 2;
/** How often a running count shows a new number, in ms, so each change reads dot by dot. */
const COUNT_STEP = 80;

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The text with every number at `p` (0 to 1) of its value, padded so the board never changes size. */
function countedText(text: string, p: number) {
  if (p >= 1) return text;
  return text
    .split(/(\d+(?:\.\d+)?)/)
    .map((part, i) => {
      if (i % 2 === 0) return part;
      const decimals = part.split('.')[1]?.length ?? 0;
      return (Number(part) * (1 - (1 - p) ** 3)).toFixed(decimals).padStart(part.length, ' ');
    })
    .join('');
}

/** Breaks the characters into lines of at most `fit` characters, at spaces where it can. */
function linesOf(chars: string[], fit: number) {
  const lines: [number, number][] = [];
  let line: [number, number] | null = null;
  for (let i = 0; i <= chars.length; i++) {
    if (i < chars.length && chars[i] !== ' ') continue;
    let start = i;
    while (start > 0 && chars[start - 1] !== ' ') start--;
    if (start === i) continue;
    if (line && i - line[0] <= fit) line[1] = i;
    else {
      if (line) lines.push(line);
      line = [start, i];
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [[0, chars.length] as [number, number]];
}

/** Text on a board of dots in a 5x7 font, the lit ones glowing and twinkling; its numbers count up into view. */
export function DotMatrix({
  text = '40%',
  countUp = true,
  duration = 1.6,
  dotSize = 20,
  gap = 6,
  color = '#2563eb',
  offColor = 'color-mix(in oklab, var(--foreground) 8%, transparent)',
  glow = true,
  twinkle = true,
  className,
}: DotMatrixProps) {
  const root = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState(1);
  const [width, setWidth] = useState(0);
  const label = text.trim() ? text.trim() : DEFAULT_TEXT;
  const counts = countUp && /\d/.test(label);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The count restarts from zero before the first paint, and again when the text changes.
  useIsomorphicLayoutEffect(() => {
    const el = root.current;
    if (!counts || !el || reducedMotion() || typeof IntersectionObserver === 'undefined') {
      setProgress(1);
      return;
    }
    setProgress(0);
    let frame = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const total = Math.max(duration * 1000, 1);
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        setProgress(elapsed >= total ? 1 : Math.floor(elapsed / COUNT_STEP) / Math.ceil(total / COUNT_STEP));
        if (elapsed < total) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [label, counts, duration]);

  const finalChars = [...label.toUpperCase()];
  const shownChars = [...countedText(label, progress).toUpperCase()];
  const size = Math.max(1, dotSize);
  const space = Math.max(0, gap);
  const pitch = size + space;
  const fit = width ? Math.max(1, Math.floor(((width + space) / pitch + 1) / 6)) : Infinity;
  const lines = linesOf(finalChars, fit).map(([a, b]) => shownChars.slice(a, b).map((ch) => GLYPHS[ch] ?? BLANK));
  const columns = Math.max(1, ...lines.map((l) => l.length * 6 - 1));
  const rows = lines.length * (7 + LEADING) - LEADING;
  const lefts = lines.map((l) => Math.floor((columns - (l.length * 6 - 1)) / 2));
  const ratio = space / size;
  const across = (columns + (columns - 1) * ratio).toFixed(3);

  const lit = (row: number, col: number) => {
    const n = Math.floor(row / (7 + LEADING));
    const r = row % (7 + LEADING);
    const c = col - lefts[n];
    if (r >= 7 || c < 0 || c % 6 === 5) return false;
    return lines[n][Math.floor(c / 6)]?.[r][c % 6] === '1';
  };

  return (
    <span
      ref={root}
      role="img"
      aria-label={label}
      dir="ltr"
      data-slot="dot-matrix"
      className={cn('flex w-full justify-center [container-type:inline-size]', className)}
      style={{ '--pk-dot-matrix-size': `${size}px`, '--pk-dot-matrix-ratio': ratio } as CSSProperties}
    >
      <style>{KEYFRAMES}</style>
      <span
        className="inline-grid shrink-0 grid-cols-[repeat(var(--pk-dot-matrix-columns),var(--pk-dot-matrix-dot))] gap-[calc(var(--pk-dot-matrix-dot)*var(--pk-dot-matrix-ratio))]"
        style={
          {
            '--pk-dot-matrix-columns': columns,
            '--pk-dot-matrix-dot': `min(var(--pk-dot-matrix-size), 100cqi / ${across})`,
          } as CSSProperties
        }
      >
        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: columns }, (_, c) => {
            const on = lit(r, c);
            return (
              <span
                key={`${r}-${c}`}
                className={cn(
                'size-[var(--pk-dot-matrix-dot)] rounded-full transition-[background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none',
                on && twinkle && 'animate-[pk-dot-matrix-twinkle_2.6s_ease-in-out_infinite] motion-reduce:animate-none',
              )}
                style={{
                  background: on ? color : offColor,
                  boxShadow:
                    on && glow
                      ? `0 0 calc(var(--pk-dot-matrix-dot) * 0.7) color-mix(in oklab, ${color} 70%, transparent)`
                      : undefined,
                  transitionDelay: `${Math.min(c * 4, 120)}ms`,
                  animationDelay: on && twinkle ? `${((r * 5 + c * 3) % 11) * 0.2}s` : undefined,
                }}
              />
            );
          }),
        )}
      </span>
    </span>
  );
}
