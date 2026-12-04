'use client';

import { useCallback, useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type SparkleBurstOptions = {
  /** The colours the stars and dust are picked from. */
  colors?: string[];
  /** How many stars fly out of one burst. */
  count?: number;
  /** How far the stars fly, in pixels. */
  distance?: number;
  /** How long a star flies, in ms; each one varies around it. */
  duration?: number;
  /** No bursts while on. */
  disabled?: boolean;
};

export type SparkleBurstProps = {
  /** The colours the stars and dust are picked from. */
  colors?: string[];
  /** How many stars fly out of one burst. */
  count?: number;
  /** How far the stars fly, in pixels. */
  distance?: number;
  /** How long a star flies, in ms; each one varies around it. */
  duration?: number;
  /** No bursts while on. */
  disabled?: boolean;
  /** The default button's text, shown when there are no children. */
  label?: string;
  /** The default button's widest size in pixels; it never overflows a narrower container. */
  width?: number;
  /** The default button's height in pixels; its text scales with it. */
  height?: number;
  /** What is clicked: a button, a card, anything. A default button shows without it. */
  children?: ReactNode;
  className?: string;
};

const COLORS = ['#7c3aed', '#a78bfa', '#2563eb', '#6366f1'];
const STAR = 'polygon(50% 0%, 56% 44%, 100% 50%, 56% 56%, 50% 100%, 44% 56%, 0% 50%, 44% 44%)';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function spawn(layer: HTMLElement, style: Partial<CSSStyleDeclaration>) {
  const el = document.createElement('i');
  Object.assign(el.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    display: 'block',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
    ...style,
  });
  layer.appendChild(el);
  return el;
}

function fly(el: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
  const animation = el.animate(keyframes, { fill: 'backwards', ...options });
  animation.onfinish = () => el.remove();
  animation.oncancel = () => el.remove();
}

/**
 * Fires sparkle bursts from code. Render `layer` inside a positioned box; `burst(x, y)` takes
 * pixels from that box's top-left corner and defaults to its centre.
 */
export function useSparkleBurst({
  colors = COLORS,
  count = 16,
  distance = 120,
  duration = 1100,
  disabled = false,
}: SparkleBurstOptions = {}) {
  const ref = useRef<HTMLSpanElement>(null);
  const latest = useRef({ colors, count, distance, duration, disabled });
  useEffect(() => {
    latest.current = { colors, count, distance, duration, disabled };
  });

  const burst = useCallback((x?: number, y?: number) => {
    const layer = ref.current;
    const { colors, count, distance, duration, disabled } = latest.current;
    if (!layer || disabled || reducedMotion()) return;
    const cx = x ?? layer.clientWidth / 2;
    const cy = y ?? layer.clientHeight / 2;
    const pick = () => (colors.length ? colors[Math.floor(Math.random() * colors.length)] : COLORS[0]);
    const at = (px: number, py: number) => `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;

    // A soft point of light where the burst starts.
    const glint = distance * 0.7;
    const tint = pick();
    fly(
      spawn(layer, {
        width: `${glint}px`,
        height: `${glint}px`,
        margin: `${-glint / 2}px 0 0 ${-glint / 2}px`,
        borderRadius: '9999px',
        background: `radial-gradient(circle, rgb(255 255 255 / 0.9), color-mix(in oklab, ${tint} 45%, transparent) 30%, color-mix(in oklab, ${tint} 12%, transparent) 55%, transparent 70%)`,
      }),
      [
        { transform: `${at(cx, cy)} scale(0.2)`, opacity: 1 },
        { transform: `${at(cx, cy)} scale(1.2)`, opacity: 0 },
      ],
      { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)' },
    );

    // Stars of mixed sizes on uneven curved paths, spinning as they fall away.
    for (let k = 0; k < count; k++) {
      const angle = (k / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.6;
      const reach = distance * (0.3 + Math.random() * 0.7);
      const bend = (Math.random() - 0.5) * reach * 0.8;
      const size = Math.random() < 0.3 ? 4 + Math.random() * 4 : 8 + Math.random() * 8;
      const ex = cx + Math.cos(angle) * reach;
      const ey = cy + Math.sin(angle) * reach + distance * 0.15;
      const mx = cx + Math.cos(angle) * reach * 0.55 - Math.sin(angle) * bend;
      const my = cy + Math.sin(angle) * reach * 0.55 + Math.cos(angle) * bend;
      const spin = (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 300);
      fly(
        spawn(layer, {
          width: `${size}px`,
          height: `${size}px`,
          margin: `${-size / 2}px 0 0 ${-size / 2}px`,
          color: pick(),
          background: 'radial-gradient(circle, #fff 0 8%, currentColor 30%)',
          clipPath: STAR,
        }),
        [
          { transform: `${at(cx, cy)} scale(0.2) rotate(0deg)`, opacity: 1 },
          { transform: `${at(mx, my)} scale(1) rotate(${spin * 0.6}deg)`, opacity: 1, offset: 0.45 },
          { transform: `${at((mx + ex) / 2, (my + ey) / 2)} scale(0.8) rotate(${spin * 0.8}deg)`, opacity: 0.35, offset: 0.7 },
          { transform: `${at(ex, ey)} scale(0.1) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: duration * (0.7 + Math.random() * 0.6), delay: Math.random() * 120, easing: 'cubic-bezier(.15,.7,.3,1)' },
      );
    }

    // Fine dust that drifts down after the stars.
    for (let k = 0; k < Math.round(count * 0.6); k++) {
      const angle = Math.random() * Math.PI * 2;
      const reach = distance * (0.1 + Math.random() * 0.6);
      fly(
        spawn(layer, { width: '3px', height: '3px', margin: '-1.5px 0 0 -1.5px', borderRadius: '9999px', background: pick() }),
        [
          { transform: at(cx, cy), opacity: 0 },
          { transform: at(cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach), opacity: 1, offset: 0.4 },
          { transform: at(cx + Math.cos(angle) * reach * 1.1, cy + Math.sin(angle) * reach + distance * 0.3), opacity: 0 },
        ],
        { duration: duration * (1.2 + Math.random() * 0.8), delay: 80 + Math.random() * 250, easing: 'ease-out' },
      );
    }
  }, []);

  const layer = <span ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-visible" />;
  return { burst, layer };
}

/** Wraps anything clickable: a click bursts stars out of the point clicked. */
export function SparkleBurst({
  colors = ['#7c3aed', '#a78bfa', '#2563eb', '#6366f1'],
  count = 16,
  distance = 120,
  duration = 1100,
  disabled = false,
  label = 'Join the beta',
  width = 320,
  height = 72,
  children,
  className,
}: SparkleBurstProps) {
  const own = children == null;
  const root = useRef<HTMLDivElement>(null);
  const { burst, layer } = useSparkleBurst({ colors, count, distance, duration, disabled });

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    // A keyboard click has no pointer position: burst from the middle of what was pressed.
    if (event.detail === 0 && event.target instanceof Element) {
      const t = event.target.getBoundingClientRect();
      burst(t.left + t.width / 2 - box.left, t.top + t.height / 2 - box.top);
    } else burst(event.clientX - box.left, event.clientY - box.top);
  };

  return (
    <div
      ref={root}
      data-slot="sparkle-burst"
      onClick={onClick}
      className={cn(
        'relative inline-flex',
        own && 'h-[var(--pk-sparkle-burst-height)] w-[min(100%,var(--pk-sparkle-burst-width))]',
        className,
      )}
      style={own ? ({ '--pk-sparkle-burst-width': `${width}px`, '--pk-sparkle-burst-height': `${height}px` } as CSSProperties) : undefined}
    >
      {own ? (
        <button
          type="button"
          className="inline-flex size-full cursor-pointer items-center justify-center rounded-xl bg-foreground px-[0.9em] text-[length:calc(var(--pk-sparkle-burst-height)*0.28)] font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="truncate">{label || 'Join the beta'}</span>
        </button>
      ) : (
        children
      )}
      {layer}
    </div>
  );
}
