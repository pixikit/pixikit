'use client';

import {
  Children,
  useEffect,
  useRef,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import './magnetic-grid.css';

export type MagneticGridProps = {
  /** How many items sit in a row. */
  columns?: number;
  /** The space between items, in pixels. */
  gap?: number;
  /** How far from the pointer an item still reacts, in pixels. */
  reach?: number;
  /** How far the item under the pointer rises, in pixels. */
  lift?: number;
  /** How much the item under the pointer grows: 1 is not at all. */
  scale?: number;
  /** The ring and glow around the items near the pointer. */
  ringColor?: string;
  /** The words drawn as tiles when there are no children. */
  items?: string[];
  /** The height of each word tile, in pixels. */
  itemHeight?: number;
  /** The widest the grid grows, in pixels; it never overflows a narrower container. Left out, it sizes to its container and children. */
  width?: number;
  className?: string;
  /** The grid's items, cards or logos. Word tiles from `items` show without them. */
  children?: ReactNode;
};

/** A grid whose items lift, grow and light up the nearer they are to the pointer. */
export function MagneticGrid({
  columns = 4,
  gap = 12,
  reach = 160,
  lift = 8,
  scale = 1.06,
  ringColor = '#7c3aed',
  items = ['Forms', 'Charts', 'Tables', 'Auth', 'Search', 'Upload', 'Maps', 'Chat', 'Docs', 'Billing', 'Inbox', 'Teams'],
  itemHeight = 80,
  width,
  className,
  children,
}: MagneticGridProps) {
  const grid = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const cells = () => Array.from(grid.current?.children ?? []) as HTMLElement[];

  const set = (cell: HTMLElement, k: number, px = 0, py = 0) => {
    cell.style.setProperty('--l', k.toFixed(3));
    cell.style.setProperty('--px', `${px.toFixed(1)}px`);
    cell.style.setProperty('--py', `${py.toFixed(1)}px`);
    cell.style.zIndex = k > 0 ? String(1 + Math.round(k * 10)) : '';
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      for (const cell of cells()) {
        // Offsets ignore transforms, so a lifted item is measured where it rests.
        const dx = x - (cell.offsetLeft + cell.offsetWidth / 2);
        const dy = y - (cell.offsetTop + cell.offsetHeight / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.max(0, 1 - d / Math.max(reach, 1));
        const pull = k * lift * 0.4;
        set(cell, k, (dx / d) * pull, (dy / d) * pull);
      }
    });
  };

  const leave = () => {
    cancelAnimationFrame(frame.current);
    for (const cell of cells()) set(cell, 0);
  };

  // A keyboard user gets the same lift on the item that holds focus.
  const focus = (event: FocusEvent<HTMLDivElement>) => {
    for (const cell of cells()) set(cell, cell.contains(event.target) ? 1 : 0);
  };

  const kids = Children.toArray(children);
  const words = items.filter((word) => word.trim());
  const content = kids.length
    ? kids
    : words.length
      ? words.map((word, i) => (
          <span key={i} className="pk-magnetic-grid__word">
            {word}
          </span>
        ))
      : Array.from({ length: Math.max(1, columns) * 3 }, (_, i) => <span key={i} className="pk-magnetic-grid__tile" />);

  // The built-in example (no children) takes a good width of its own.
  const gridWidth = width ?? (kids.length ? undefined : 640);

  return (
    <div
      ref={grid}
      data-slot="magnetic-grid"
      onPointerMove={move}
      onPointerLeave={leave}
      onFocus={focus}
      onBlur={leave}
      className={['pk-magnetic-grid', gridWidth !== undefined && 'pk-magnetic-grid--sized', className].filter(Boolean).join(' ')}
      style={
        {
          gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`,
          gap,
          '--pk-magnetic-grid-width': gridWidth === undefined ? undefined : `${gridWidth}px`,
          '--pk-magnetic-grid-tile': `${itemHeight}px`,
        } as CSSProperties
      }
    >
      {content.map((item, i) => (
        <div
          key={i}
          className="pk-magnetic-grid__cell"
          style={
            {
              transform: `translate3d(var(--px, 0px), calc(var(--py, 0px) - var(--l, 0) * ${lift}px), 0) scale(calc(1 + var(--l, 0) * ${scale - 1}))`,
            } as CSSProperties
          }
        >
          {item}
          <span
            aria-hidden
            className="pk-magnetic-grid__ring"
            style={{
              opacity: 'var(--l, 0)',
              boxShadow: `0 0 0 1.5px ${ringColor}, 0 10px 30px -10px color-mix(in oklab, ${ringColor} 50%, transparent)`,
            }}
          />
        </div>
      ))}
    </div>
  );
}
