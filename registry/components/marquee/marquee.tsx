'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type MarqueeProps = {
  /** What scrolls past: logos, chips, cards. It repeats as often as the strip needs to stay full. Left out, `items` show as chips. */
  children?: ReactNode;
  /** The words shown as chips when there are no children. */
  items?: string[];
  /** The way the strip moves. */
  direction?: 'left' | 'right' | 'up' | 'down';
  /** How fast the strip moves, in pixels per second. */
  speed?: number;
  /** The space between items, in pixels. */
  gap?: number;
  /** Stop while the pointer is over the strip or something in it has keyboard focus. */
  pauseOnHover?: boolean;
  /** Fade the strip out at both ends. */
  fade?: boolean;
  /** Drag the strip to scroll it; it glides on after a flick, then drifts again. */
  draggable?: boolean;
  /** The text size of the chips made from `items`, in pixels; the chips grow with it. Children are left as they are. */
  fontSize?: number;
  /** The strip's height in pixels when it moves up or down. */
  height?: number;
  className?: string;
};

const QUERY = '(prefers-reduced-motion: reduce)';
/** Pointer travel that turns a press into a drag. */
const DRAG = 6;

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

/** An endless strip that drifts, pauses on hover, fades at the edges and can be dragged. */
export function Marquee({
  children,
  items = ['Aurora', 'Split Flap', 'Border Beam', 'Dot Wave', 'Orbit', 'Gradient Text'],
  direction = 'left',
  speed = 40,
  gap = 12,
  pauseOnHover = true,
  fade = true,
  draggable = false,
  fontSize = 18,
  height = 320,
  className,
}: MarqueeProps) {
  const content =
    children ??
    items.map((item, i) => (
      <span key={i} className="inline-flex h-[2.5em] items-center rounded-[0.65em] border border-border bg-card px-[0.95em] text-[length:var(--pk-marquee-chip)] font-medium whitespace-nowrap text-foreground">
        {item}
      </span>
    ));
  const style = {
    '--pk-marquee-chip': `${fontSize}px`,
    '--pk-marquee-height': `${height}px`,
  } as CSSProperties;
  const reduce = useReducedMotion();
  const vertical = direction === 'up' || direction === 'down';
  const [copies, setCopies] = useState(2);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const offset = useRef(0);

  useEffect(() => {
    const root = viewport.current;
    const strip = track.current;
    const group = first.current;
    if (reduce || !root || !strip || !group) return;
    const sign = direction === 'left' || direction === 'up' ? -1 : 1;
    const along = (e: PointerEvent) => (vertical ? e.clientY : e.clientX);
    let length = 0;
    let velocity = 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let hovered = false;
    let focused = false;
    let dragging = false;
    let moved = 0;
    let lastAt = 0;
    let lastTime = 0;

    const place = () => {
      if (length > 0) {
        offset.current %= length;
        if (offset.current > 0) offset.current -= length;
      }
      const at = offset.current.toFixed(2);
      strip.style.transform = vertical ? `translate3d(0,${at}px,0)` : `translate3d(${at}px,0,0)`;
    };
    const measure = () => {
      length = vertical ? group.offsetHeight : group.offsetWidth;
      const view = vertical ? root.clientHeight : root.clientWidth;
      setCopies(length > 0 ? Math.min(40, Math.max(2, Math.ceil(view / length) + 1)) : 2);
      place();
    };
    const loop = (now: number) => {
      const dt = last ? Math.min(50, now - last) / 1000 : 0;
      last = now;
      if (!dragging) {
        const drift = pauseOnHover && (hovered || focused) ? 0 : sign * speed;
        offset.current += (drift + velocity) * dt;
        velocity *= Math.exp(-5 * dt);
        if (Math.abs(velocity) < 1) velocity = 0;
        place();
      }
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (frame || !visible) return;
      last = 0;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const move = (e: PointerEvent) => {
      const at = along(e);
      const delta = at - lastAt;
      const dt = Math.max(1, e.timeStamp - lastTime) / 1000;
      lastAt = at;
      lastTime = e.timeStamp;
      moved += Math.abs(delta);
      if (moved > DRAG) root.setAttribute('data-dragging', '');
      velocity = Math.max(-3000, Math.min(3000, delta / dt));
      offset.current += delta;
      place();
    };
    const up = (e?: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      root.removeAttribute('data-dragging');
      // A drag that came to rest before the release does not glide.
      if (e && e.timeStamp - lastTime > 80) velocity = 0;
      dragging = false;
    };
    const down = (e: PointerEvent) => {
      if (!draggable || e.button !== 0) return;
      dragging = true;
      moved = 0;
      velocity = 0;
      lastAt = along(e);
      lastTime = e.timeStamp;
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    };
    // A drag never clicks the item under it.
    const click = (e: MouseEvent) => {
      if (moved > DRAG) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    };
    const dragStart = (e: DragEvent) => {
      if (draggable) e.preventDefault();
    };
    const enter = () => (hovered = true);
    const leave = () => (hovered = false);
    const focusIn = () => (focused = root.querySelector(':focus-visible') !== null);
    const focusOut = () => (focused = false);

    const resize = new ResizeObserver(measure);
    resize.observe(root);
    resize.observe(group);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(root);

    root.addEventListener('pointerdown', down);
    root.addEventListener('pointerenter', enter);
    root.addEventListener('pointerleave', leave);
    root.addEventListener('focusin', focusIn);
    root.addEventListener('focusout', focusOut);
    root.addEventListener('click', click, true);
    root.addEventListener('dragstart', dragStart);
    measure();
    return () => {
      stop();
      io.disconnect();
      resize.disconnect();
      up();
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointerenter', enter);
      root.removeEventListener('pointerleave', leave);
      root.removeEventListener('focusin', focusIn);
      root.removeEventListener('focusout', focusOut);
      root.removeEventListener('click', click, true);
      root.removeEventListener('dragstart', dragStart);
      strip.style.transform = '';
    };
  }, [reduce, direction, vertical, speed, pauseOnHover, draggable]);

  if (reduce) {
    return (
      <div
        data-slot="marquee"
        className={cn('flex flex-wrap items-center justify-center', className)}
        style={{ ...style, gap }}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      ref={viewport}
      data-slot="marquee"
      style={style}
      className={cn(
        'relative overflow-hidden',
        // Its width comes from the parent only, so the copies never widen it.
        vertical ? 'h-[var(--pk-marquee-height)]' : 'w-full max-w-full [contain:inline-size] [contain-intrinsic-inline-size:100vw]',
        fade &&
          (vertical
            ? '[mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)]'
            : '[mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]'),
        draggable &&
          cn('cursor-grab select-none data-[dragging]:cursor-grabbing', vertical ? 'touch-pan-x' : 'touch-pan-y'),
        className,
      )}
    >
      <div ref={track} className={cn('flex', vertical ? 'flex-col' : 'w-max')}>
        {Array.from({ length: copies }, (_, copy) => (
          <div
            key={copy}
            ref={copy === 0 ? first : undefined}
            aria-hidden={copy > 0 || undefined}
            inert={copy > 0 || undefined}
            className={cn('flex shrink-0 items-center', vertical && 'flex-col')}
            style={vertical ? { gap, paddingBottom: gap } : { gap, paddingRight: gap }}
          >
            {content}
          </div>
        ))}
      </div>
    </div>
  );
}
