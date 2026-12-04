'use client';

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import { cn } from '@/lib/utils';

export type RollingNumberProps = {
  /** The number to show; when it changes, only the digits that differ roll. */
  value?: number;
  /** The language the number is written in, as for `Intl.NumberFormat`. Its own digits are used. */
  locale?: string;
  /** Currency, percent, decimals and grouping, as for `Intl.NumberFormat`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** How long one roll takes, in milliseconds. */
  duration?: number;
  /** The timing function of a roll. */
  easing?: string;
  /** The size of the digits in pixels, shrinking to fit a narrow container; 0 follows the text around it. */
  fontSize?: number;
  /** The font, as a CSS font-family; `inherit` follows the page. */
  fontFamily?: string;
  className?: string;
};

// Five copies of 0-9 per column, so a roll can wrap past 9 or 0 in either direction.
const COPIES = 5;
const CELLS = COPIES * 10;
const HOME = 20;
const QUERY = '(prefers-reduced-motion: reduce)';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

type Token =
  | { kind: 'digit'; key: string; digit: number }
  | { kind: 'text'; key: string; text: string };

const glyphCache = new Map<string, string[]>();
function digitGlyphs(locale: string): string[] {
  let glyphs = glyphCache.get(locale);
  if (!glyphs) {
    const format = new Intl.NumberFormat(locale, { useGrouping: false });
    glyphs = Array.from({ length: 10 }, (_, i) => format.format(i));
    glyphCache.set(locale, glyphs);
  }
  return glyphs;
}

/** Splits a formatted number into digit columns keyed by place value, and the text around them. */
function tokenize(value: number, locale: string, options: Intl.NumberFormatOptions): Token[] {
  const parts = new Intl.NumberFormat(locale, options).formatToParts(value);
  const glyphs = digitGlyphs(locale);
  let place = parts.filter((p) => p.type === 'integer').reduce((n, p) => n + p.value.length, 0);
  let fraction = 0;
  const seen: Record<string, number> = {};
  const tokens: Token[] = [];
  for (const part of parts) {
    if (part.type === 'integer' || part.type === 'fraction') {
      for (const ch of part.value) {
        const digit = glyphs.indexOf(ch);
        const key = part.type === 'integer' ? `i${--place}` : `f${fraction++}`;
        tokens.push(digit === -1 ? { kind: 'text', key, text: ch } : { kind: 'digit', key, digit });
      }
    } else {
      const n = (seen[part.type] = (seen[part.type] ?? 0) + 1);
      // A group separator belongs to the digit on its right, so it stays put as digits come and go.
      tokens.push({ kind: 'text', key: part.type === 'group' ? `g${place}` : `${part.type}${n}`, text: part.value });
    }
  }
  return tokens;
}

const offset = (index: number) => `translateY(${(-index * 100) / CELLS}%)`;

function DigitColumn({
  digit,
  direction,
  glyphs,
  reduce,
  duration,
  easing,
}: {
  digit: number;
  direction: 1 | -1;
  glyphs: string[];
  reduce: boolean;
  duration: number;
  easing: string;
}) {
  const strip = useRef<HTMLSpanElement>(null);
  const index = useRef(HOME + digit);
  const [initial] = useState(() => offset(HOME + digit));

  const place = (el: HTMLElement, at: number, animate: boolean) => {
    el.style.transition = animate ? `transform ${duration}ms ${easing}` : 'none';
    el.style.transform = offset(at);
  };

  useIsoLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const current = ((index.current % 10) + 10) % 10;
    if (current === digit) return;
    if (reduce) {
      index.current = HOME + digit;
      place(el, index.current, false);
      return;
    }
    // Back to the middle copy when a burst of changes has drifted towards an edge.
    if (index.current < 10 || index.current > CELLS - 11) {
      index.current = HOME + current;
      place(el, index.current, false);
      void el.offsetHeight;
    }
    index.current += direction > 0 ? (digit - current + 10) % 10 : -((current - digit + 10) % 10);
    place(el, index.current, true);
  }, [digit, direction, reduce, duration, easing]);

  return (
    <span className="relative inline-block h-[1lh] overflow-y-clip align-top">
      <span
        ref={strip}
        className="flex flex-col"
        style={{ transform: initial }}
        onTransitionEnd={(e) => {
          const settled = HOME + (((index.current % 10) + 10) % 10);
          if (settled !== index.current) {
            index.current = settled;
            place(e.currentTarget, settled, false);
          }
        }}
      >
        {Array.from({ length: CELLS }, (_, i) => (
          <span key={i} className="block h-[1lh]">
            {glyphs[i % 10]}
          </span>
        ))}
      </span>
    </span>
  );
}

/** A number that rolls like an odometer: only the digits that change move, up or down. */
export function RollingNumber({
  value = 12480,
  locale = 'en-US',
  formatOptions,
  duration = 450,
  easing = 'cubic-bezier(0.22, 1, 0.36, 1)',
  fontSize = 96,
  fontFamily = 'inherit',
  className,
}: RollingNumberProps) {
  const reduce = useReducedMotion();
  const optionsKey = JSON.stringify(formatOptions ?? {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tokens = useMemo(() => tokenize(value, locale, formatOptions ?? {}), [value, locale, optionsKey]);
  const text = useMemo(
    () => new Intl.NumberFormat(locale, formatOptions).format(value),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value, locale, optionsKey],
  );
  const glyphs = digitGlyphs(locale);

  // Rolls up when the value grows, down when it shrinks.
  const [roll, setRoll] = useState<{ value: number; direction: 1 | -1 }>({ value, direction: 1 });
  if (!Object.is(roll.value, value)) setRoll({ value, direction: value >= roll.value ? 1 : -1 });
  const direction = roll.direction;

  // Screen readers get the value once the roll has settled.
  const [spoken, setSpoken] = useState(text);
  useEffect(() => {
    const timer = setTimeout(() => setSpoken(text), reduce ? 0 : duration);
    return () => clearTimeout(timer);
  }, [text, duration, reduce]);

  const style = {
    ...(fontSize > 0 ? { '--pk-rolling-number-size': `${fontSize}px` } : {}),
    ...(fontFamily && fontFamily !== 'inherit' ? { fontFamily } : {}),
  } as CSSProperties;

  return (
    <span
      data-slot="rolling-number"
      className={cn(
        'inline-block tabular-nums',
        fontSize > 0 &&
          'text-[length:min(var(--pk-rolling-number-size),14cqi)] leading-[1.1] font-medium tracking-tight',
        className,
      )}
      style={style}
    >
      <span aria-hidden dir="ltr" className="inline-flex whitespace-pre [unicode-bidi:isolate]">
        {tokens.map((token) =>
          token.kind === 'digit' ? (
            <DigitColumn
              key={token.key}
              digit={token.digit}
              direction={direction}
              glyphs={glyphs}
              reduce={reduce}
              duration={duration}
              easing={easing}
            />
          ) : (
            <span key={token.key}>{token.text}</span>
          ),
        )}
      </span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}
