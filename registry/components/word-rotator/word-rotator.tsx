'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

/** A word with an optional icon before it. */
export type WordRotatorWord = { text: string; icon?: ReactNode };

export type WordRotatorProps = {
  /** The words that take turns, as text or as `{ text, icon }`. The first one shows at rest. */
  words?: (string | WordRotatorWord)[];
  /** How long each word stays, in milliseconds. */
  interval?: number;
  /** How long a swap takes, in milliseconds; the slot's width follows in the same time. */
  duration?: number;
  /** The blur a word fades in from and out to, in pixels. */
  blur?: number;
  /** The colour of the words. `currentColor` follows the text around it. */
  color?: string;
  /** Hold the current word while the pointer is over it or it has focus. */
  pauseOnHover?: boolean;
  /** Announce each new word to screen readers. Off, they hear the whole list once. */
  live?: boolean;
  /** The size of the words in pixels, shrinking to fit a narrow container; 0 follows the text around it. */
  fontSize?: number;
  /** The font, as a CSS font-family; `inherit` follows the page. */
  fontFamily?: string;
  className?: string;
};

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

/** A word in a line of text that swaps with a soft blur, the slot growing to fit each word. */
export function WordRotator({
  words = ['teams', 'agents', 'designers', 'everyone'],
  interval = 2400,
  duration = 450,
  blur = 5,
  color = '#7c3aed',
  pauseOnHover = true,
  live = false,
  fontSize = 72,
  fontFamily = 'inherit',
  className,
}: WordRotatorProps) {
  const items = words.map((word) => (typeof word === 'string' ? { text: word } : word));
  const reduce = useReducedMotion();
  const [turn, setTurn] = useState<{ index: number; leaving: number | null }>({ index: 0, leaving: null });
  const [width, setWidth] = useState<number | null>(null);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLSpanElement>(null);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const current = reduce ? 0 : Math.min(turn.index, items.length - 1);
  const leaving = reduce ? null : turn.leaving;
  const textKey = items.map((item) => item.text).join('\n');

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const count = items.length;
  const running = !reduce && count > 1 && visible && !(pauseOnHover && held);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (!document.hidden) setTurn((t) => ({ index: (t.index + 1) % count, leaving: t.index }));
    }, interval);
    return () => clearInterval(timer);
  }, [running, interval, count]);

  useEffect(() => {
    if (leaving === null) return;
    const timer = setTimeout(() => setTurn((t) => ({ ...t, leaving: null })), duration);
    return () => clearTimeout(timer);
  }, [leaving, duration]);

  // Measure the word before paint so the slot never shows the wrong width.
  useIsoLayoutEffect(() => {
    const word = refs.current[current];
    const measure = () => setWidth(word?.offsetWidth ?? null);
    measure();
    if (!word) return;
    // Follows the word's size as the font, the font size or the container change.
    const observer = new ResizeObserver(measure);
    observer.observe(word);
    return () => observer.disconnect();
  }, [current, textKey]);

  const ease = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
  return (
    <span
      ref={root}
      data-slot="word-rotator"
      className={cn(
        'relative inline-block whitespace-nowrap align-bottom',
        fontSize > 0 &&
          'text-[length:min(var(--pk-word-rotator-size),13cqi)] leading-[1.15] font-medium tracking-tight',
        className,
      )}
      style={
        {
          color,
          width: width ?? undefined,
          transition: reduce ? undefined : `width ${duration}ms ${ease}`,
          ...(fontSize > 0 ? { '--pk-word-rotator-size': `${fontSize}px` } : {}),
          ...(fontFamily && fontFamily !== 'inherit' ? { fontFamily } : {}),
        } as CSSProperties
      }
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {items.map((item, i) => {
        const active = i === current;
        const out = i === leaving;
        return (
          <span
            key={`${item.text}-${i}`}
            ref={(el) => {
              refs.current[i] = el;
            }}
            aria-hidden
            className={cn(
              'inline-flex items-center gap-[0.22em] whitespace-nowrap',
              active ? 'relative' : 'absolute top-0 left-0',
            )}
            style={{
              opacity: active ? 1 : 0,
              transform: active ? 'none' : `translateY(${out ? -0.4 : 0.4}em)`,
              filter: active || reduce ? 'none' : `blur(${blur}px)`,
              transition: reduce
                ? undefined
                : out || active
                  ? `opacity ${duration}ms, transform ${duration}ms ${ease}, filter ${duration}ms`
                  : 'none',
            }}
          >
            {item.icon && (
              <span className="inline-flex size-[0.85em] shrink-0 items-center justify-center [&>svg]:size-full">
                {item.icon}
              </span>
            )}
            {item.text}
          </span>
        );
      })}
      {live ? (
        <span className="sr-only" aria-live="polite">
          {items[current]?.text}
        </span>
      ) : (
        <span className="sr-only">{items.map((item) => item.text).join(', ')}</span>
      )}
    </span>
  );
}
