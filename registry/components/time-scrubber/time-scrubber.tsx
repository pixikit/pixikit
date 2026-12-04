'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { cn } from '@/lib/utils';

export type TimeScrubberProps = {
  /** The window's first moment. */
  start?: Date | number;
  /** The window's last moment; the default label counts back from it. */
  end?: Date | number;
  /** The moment under the cursor, for a controlled scrubber. */
  value?: Date | number;
  /** The starting moment when uncontrolled. Defaults to three quarters along. */
  defaultValue?: Date | number;
  /** Called with each moment the cursor moves to. */
  onValueChange?: (value: Date) => void;
  /** Tick marks under the track: how many, evenly spread, or the moments to mark. */
  markers?: number | Date[];
  /** The label above the cursor. Defaults to how long before `end`, e.g. "6 d 14 h ago". */
  formatLabel?: (date: Date) => string;
  /** While nobody is using it, the cursor sweeps slowly back and forth. */
  autoSweep?: boolean;
  /** The cursor, its glow and the striped band. */
  accentColor?: string;
  /** What screen readers announce for the slider. */
  ariaLabel?: string;
  /** The widest it gets, in pixels; it shrinks to fit a narrow container. */
  width?: number;
  /** The striped track's height, in pixels; the cursor grows with it. */
  height?: number;
  /** The size of the label above the cursor, in pixels. */
  fontSize?: number;
  className?: string;
};

const DAY = 86_400_000;
const BAND =
  'repeating-linear-gradient(115deg, color-mix(in oklab, var(--ts-accent) 18%, transparent) 0 6px, transparent 6px 12px)';
const GLOW = '0 0 0 4px color-mix(in oklab, var(--ts-accent) 16%, transparent)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

const msOf = (d: Date | number | undefined) => (d === undefined ? undefined : typeof d === 'number' ? d : d.getTime());
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function ago(ms: number) {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 1) return 'now';
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  if (d) return `${d} d ${h} h ago`;
  if (h) return `${h} h ${m} min ago`;
  return `${m} min ago`;
}

/** A timeline you scrub with the pointer or the keys, reading the exact moment under the cursor. */
export function TimeScrubber({
  start = 0,
  end = 2_592_000_000,
  value,
  defaultValue,
  onValueChange,
  markers = 30,
  formatLabel,
  autoSweep = false,
  accentColor = '#7c3aed',
  ariaLabel = 'Time',
  width = 640,
  height = 36,
  fontSize = 14,
  className,
}: TimeScrubberProps) {
  const root = useRef<HTMLDivElement>(null);
  const s = msOf(start) ?? 0;
  const e = Math.max(msOf(end) ?? s + 30 * DAY, s + 1);
  const span = e - s;
  const [own, setOwn] = useState(() => msOf(defaultValue) ?? s + span * 0.78);
  const current = clamp(msOf(value) ?? own, s, e);
  const share = (current - s) / span;
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [held, setHeld] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);

  const commit = (ms: number) => {
    const next = Math.round(clamp(ms, s, e));
    if (next === Math.round(current)) return;
    if (value === undefined) setOwn(next);
    onValueChange?.(new Date(next));
  };
  const latest = useRef({ commit, share, s, span });
  useEffect(() => {
    latest.current = { commit, share, s, span };
  });

  useEffect(() => {
    const el = root.current;
    if (!el || !autoSweep) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [autoSweep]);

  // The sweep picks up from wherever the cursor was left, so it never jumps.
  const sweeping = autoSweep && inView && !held && !focused && !reduced;
  useEffect(() => {
    if (!sweeping) return;
    const phase = Math.asin(clamp((latest.current.share - 0.53) / 0.41, -1, 1));
    let frame = 0;
    let t0 = 0;
    const step = (now: number) => {
      t0 ||= now;
      const { commit, s, span } = latest.current;
      commit(s + span * (0.53 + 0.41 * Math.sin(phase + (now - t0) / 2200)));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [sweeping]);

  const place = (event: PointerEvent<HTMLDivElement>) => {
    const r = event.currentTarget.getBoundingClientRect();
    commit(s + span * clamp((event.clientX - r.left) / (r.width || 1), 0, 1));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: span / 100,
      ArrowUp: span / 100,
      ArrowLeft: -span / 100,
      ArrowDown: -span / 100,
      PageUp: span / 10,
      PageDown: -span / 10,
    };
    let next: number | null = null;
    if (event.key in moves) next = current + moves[event.key];
    else if (event.key === 'Home') next = s;
    else if (event.key === 'End') next = e;
    if (next === null) return;
    event.preventDefault();
    commit(next);
  };

  const ticks =
    typeof markers === 'number'
      ? Array.from({ length: Math.max(0, Math.floor(markers)) }, (_, i) => (i + 0.5) / markers)
      : markers.map((d) => (d.getTime() - s) / span).filter((p) => p >= 0 && p <= 1);
  const label = formatLabel ? formatLabel(new Date(current)) : ago(e - current);
  const flip = share > 0.6;

  return (
    <div
      ref={root}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={s}
      aria-valuemax={e}
      aria-valuenow={Math.round(current)}
      aria-valuetext={label}
      aria-orientation="horizontal"
      data-slot="time-scrubber"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        place(event);
      }}
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse' || event.currentTarget.hasPointerCapture(event.pointerId)) place(event);
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onKeyDown={onKeyDown}
      className={cn(
        'relative h-[calc(2.2em+var(--ts-height)+28px)] w-full max-w-[var(--ts-width)] cursor-crosshair text-[length:var(--ts-size)] touch-pan-y rounded-[10px] outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background',
        className,
      )}
      style={
        {
          '--ts-accent': accentColor,
          '--ts-width': `${width}px`,
          '--ts-height': `${height}px`,
          '--ts-size': `${fontSize}px`,
        } as CSSProperties
      }
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-[calc(2.2em+8px)] h-[var(--ts-height)] rounded-md border border-border"
        style={{ backgroundImage: BAND }}
      />
      <div aria-hidden className="absolute inset-x-0 top-[calc(2.2em+var(--ts-height)+18px)] h-1.5">
        {ticks.map((p, i) => (
          <span
            key={i}
            className="absolute top-0 size-[5px] -translate-x-1/2 rounded-full bg-muted-foreground/60"
            style={{ left: `${p * 100}%` }}
          />
        ))}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute top-[2.2em] h-[calc(var(--ts-height)+16px)] w-0.5 -translate-x-1/2 rounded-full"
        style={{ left: `${share * 100}%`, background: 'var(--ts-accent)', boxShadow: GLOW }}
      >
        <span
          className={cn(
            'absolute bottom-full mb-[0.25em] inline-flex h-[1.9em] items-center rounded-[0.4em] bg-foreground px-[0.6em] font-mono font-medium whitespace-nowrap text-background',
            flip ? 'right-0' : 'left-0',
          )}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
