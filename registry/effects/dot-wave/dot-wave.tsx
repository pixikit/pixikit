'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export type DotWaveProps = {
  /** How many dots across; 0 is automatic: as many as fit the width. */
  columns?: number;
  /** How many dots down; 0 is automatic: as many as fit the height. */
  rows?: number;
  /** The widest the field grows when columns is 0, in pixels; it never overflows a narrower container. */
  width?: number;
  /** The field's height when rows is 0, in pixels. */
  height?: number;
  /** Each dot's size in pixels. */
  dotSize?: number;
  /** The space between dots in pixels. */
  gap?: number;
  /** The dots' colour; any CSS colour, `currentColor` and variables included. */
  color?: string;
  /** How far a dot rises and falls, in pixels. */
  amplitude?: number;
  /** Seconds for a dot to rise or fall once. */
  duration?: number;
  /** The way the wave travels. */
  direction?: 'right' | 'left' | 'down' | 'up';
  className?: string;
};

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A field of dots with a wave travelling through it; fills its container as a section background. */
export function DotWave({
  columns = 0,
  rows = 0,
  width = 640,
  height = 300,
  dotSize = 6,
  gap = 10,
  color = '#7c3aed',
  amplitude = 8,
  duration = 1.8,
  direction = 'right',
  className,
}: DotWaveProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const pitch = dotSize + gap;
  const padX = Math.ceil(dotSize * 0.15);
  const padY = Math.ceil(amplitude + dotSize * 0.15);
  const boxWidth = columns > 0 ? columns * pitch - gap + padX * 2 : width;
  const boxHeight = rows > 0 ? rows * pitch - gap + padY * 2 : height;

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!el || !cv || !ctx) return;
    let frame = 0;
    let visible = false;
    let size = { w: 0, h: 0, cols: 0, rows: 0, x0: 0, y0: 0, fill: color };
    const still = reducedMotion();

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fitCols = Math.max(1, Math.floor((w - padX * 2 + gap) / pitch));
      const fitRows = Math.max(1, Math.floor((h - padY * 2 + gap) / pitch));
      const cols = columns > 0 ? Math.min(Math.round(columns), fitCols) : fitCols;
      const count = rows > 0 ? Math.min(Math.round(rows), fitRows) : fitRows;
      size = {
        w,
        h,
        cols,
        rows: count,
        x0: (w - (cols * pitch - gap)) / 2 + dotSize / 2,
        y0: (h - (count * pitch - gap)) / 2 + dotSize / 2,
        fill: getComputedStyle(cv).color,
      };
    };

    const draw = (t: number) => {
      const { w, h, cols, rows: count, x0, y0, fill } = size;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = fill;
      const omega = Math.PI / Math.max(duration, 0.05);
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < cols; c++) {
          const across = direction === 'right' || direction === 'left';
          const along = { right: c, left: cols - 1 - c, down: r, up: count - 1 - r }[direction];
          const phase = (t / 1000) * omega - along * 0.22 - (across ? r : c) * 0.12;
          const s = Math.sin(phase);
          ctx.globalAlpha = 0.55 + 0.45 * s;
          ctx.beginPath();
          const radius = (dotSize / 2) * (0.9 + 0.4 * s);
          ctx.arc(x0 + c * pitch, y0 + r * pitch - amplitude * s, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (still) draw(0);
      else if (visible) frame = requestAnimationFrame(loop);
    };

    measure();
    draw(0);
    const ro = new ResizeObserver(() => {
      measure();
      draw(still ? 0 : performance.now());
    });
    ro.observe(el);
    const io =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) size.fill = getComputedStyle(cv).color;
            run();
          });
    if (io) io.observe(el);
    else {
      visible = true;
      run();
    }

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io?.disconnect();
    };
  }, [columns, rows, dotSize, gap, pitch, padX, padY, color, amplitude, duration, direction]);

  return (
    <div
      ref={box}
      aria-hidden
      data-slot="dot-wave"
      className={cn(
        'pointer-events-none relative h-[var(--pk-dot-wave-height)] w-[min(100%,var(--pk-dot-wave-width))]',
        className,
      )}
      style={{ '--pk-dot-wave-width': `${boxWidth}px`, '--pk-dot-wave-height': `${boxHeight}px` } as CSSProperties}
    >
      <canvas ref={canvas} className="absolute inset-0 size-full" style={{ color }} />
    </div>
  );
}
