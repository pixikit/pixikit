'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

export type FlipTilesProps = {
  /** What the tiles show: logos, icons or short labels. Those not on a tile wait their turn. */
  items?: ReactNode[];
  /** Tiles per row. */
  columns?: number;
  /** Rows of tiles; there are columns times rows tiles, and those without an item stay empty. */
  rows?: number;
  /** How often a random tile turns over, in milliseconds. */
  interval?: number;
  /** How long one turn takes, in milliseconds. */
  flipDuration?: number;
  /** Each tile's width and height in pixels, the most it gets; the tiles shrink to fit a narrow container. */
  tileSize?: number;
  /** The space between tiles, in pixels. */
  gap?: number;
  /** A faint line grid behind the tiles, its lines running through the gaps. */
  showGrid?: boolean;
  /** The font of the labels, as a CSS font-family; `inherit` follows the page. */
  fontFamily?: string;
  className?: string;
};

const EASE = 'cubic-bezier(0.12, 0, 0.2, 1)';
const QUERY = '(prefers-reduced-motion: reduce)';
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia(QUERY).matches;

// `id` is new on every deal, so a turn from an older deal can tell it no longer applies.
type Deck = { id: object; size: string; front: (number | null)[]; back: (number | null)[] };

const deal = (size: string, count: number, itemCount: number): Deck => ({
  id: {},
  size,
  front: Array.from({ length: count }, (_, i) => (i < itemCount ? i : null)),
  back: Array.from({ length: count }, () => null),
});

const swap = <T,>(list: T[], at: number, value: T) => list.map((v, i) => (i === at ? value : v));

/** Tiles on a grid that turn over like a coin, now and then and on a click, to show another item. */
export function FlipTiles({
  items = ['TS', 'UI', '3D', 'CSS', 'API', 'MCP', 'A11y', 'SSR', 'JS', 'UX', '2D', 'SVG', 'CLI', 'SDK', 'RTL', 'RSC'],
  columns = 4,
  rows = 2,
  interval = 2500,
  flipDuration = 700,
  tileSize = 96,
  gap = 14,
  showGrid = false,
  fontFamily = 'inherit',
  className,
}: FlipTilesProps) {
  const count = Math.max(0, columns * rows);
  const itemCount = items.length;
  const size = `${count}:${itemCount}`;
  const [deck, setDeck] = useState(() => deal(size, count, itemCount));
  let shown = deck;
  if (deck.size !== size) {
    shown = deal(size, count, itemCount);
    setDeck(shown);
  }
  // The latest deck, for timers and handlers.
  const tiles = useRef(deck);
  const [visible, setVisible] = useState(true);
  const [tile, setTile] = useState(tileSize);
  const root = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLSpanElement | null)[]>([]);
  const running = useRef(new Set<Animation>());
  const settled = useRef<Animation[]>([]);

  useIsoLayoutEffect(() => {
    if (tiles.current.id !== deck.id) tiles.current = deck;
  }, [deck]);

  // A finished turn is undone in the same frame its new front face is drawn.
  useIsoLayoutEffect(() => {
    for (const animation of settled.current) animation.cancel();
    settled.current = [];
  });

  useEffect(() => {
    const active = running.current;
    return () => {
      for (const animation of active) animation.cancel();
      active.clear();
    };
  }, []);

  const flip = useCallback(
    (slot: number) => {
      const commit = (next: Deck) => {
        tiles.current = next;
        setDeck(next);
      };
      const state = tiles.current;
      if (state.front[slot] == null || state.back[slot] != null) return;
      const shown = new Set([...state.front, ...state.back]);
      const free = Array.from({ length: itemCount }, (_, i) => i).filter((i) => !shown.has(i));
      if (free.length === 0) return;
      const next = free[Math.floor(Math.random() * free.length)]!;
      const card = cards.current[slot];
      if (reducedMotion() || !card || typeof card.animate !== 'function') {
        commit({ ...state, front: swap(state.front, slot, next) });
        return;
      }
      commit({ ...state, back: swap(state.back, slot, next) });
      const animation = card.animate(
        [
          { transform: 'rotateY(0deg)', easing: EASE },
          { transform: 'rotateY(360deg)', offset: 0.3, easing: EASE },
          { transform: 'rotateY(520deg)', offset: 0.65, easing: EASE },
          { transform: 'rotateY(540deg)' },
        ],
        { duration: flipDuration, fill: 'forwards' },
      );
      running.current.add(animation);
      animation.onfinish = () => {
        running.current.delete(animation);
        const now = tiles.current;
        if (now.id !== state.id) return;
        settled.current.push(animation);
        commit({ ...now, front: swap(now.front, slot, next), back: swap(now.back, slot, null) });
      };
    },
    [itemCount, flipDuration],
  );

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The tile size the grid actually has, for the line grid and the labels.
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const cols = Math.max(1, columns);
      setTile(Math.max(0, (el.clientWidth - gap * (cols - 1)) / cols) || tileSize);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [columns, gap, tileSize]);

  useEffect(() => {
    if (!visible) return;
    const timer = setInterval(() => {
      if (document.hidden || reducedMotion()) return;
      const filled = tiles.current.front.flatMap((item, slot) => (item == null ? [] : [slot]));
      if (filled.length > 0) flip(filled[Math.floor(Math.random() * filled.length)]!);
    }, interval);
    return () => clearInterval(timer);
  }, [visible, interval, flip]);

  const { front, back } = shown;
  const pitch = tile + gap;
  const cols = Math.max(1, columns);
  const style = {
    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
    gap,
    '--pk-flip-tiles-width': `${cols * tileSize + (cols - 1) * gap}px`,
    '--pk-flip-tiles-font': `${Math.max(10, Math.round(tile * 0.22))}px`,
    ...(fontFamily && fontFamily !== 'inherit' ? { fontFamily } : {}),
  } as CSSProperties;
  const face =
    'absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl border border-border bg-card font-medium text-foreground [backface-visibility:hidden]';

  return (
    <div
      ref={root}
      data-slot="flip-tiles"
      className={cn(
        'relative grid w-full max-w-[var(--pk-flip-tiles-width)] text-[length:var(--pk-flip-tiles-font)]',
        className,
      )}
      style={style}
    >
      {showGrid && (
        <span
          aria-hidden
          className="pointer-events-none absolute [mask-image:radial-gradient(ellipse_closest-side,#000_45%,transparent)]"
          style={{
            inset: -pitch,
            backgroundImage:
              'linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
            backgroundSize: `${pitch}px ${pitch}px`,
            backgroundPosition: `${-gap / 2 - 0.5}px ${-gap / 2 - 0.5}px`,
          }}
        />
      )}
      {front.map((item, slot) => {
        const turning = back[slot];
        return item == null ? (
          <span
            key={slot}
            aria-hidden
            className="relative aspect-square w-full rounded-xl border border-border bg-muted opacity-40"
          />
        ) : (
          <button
            key={slot}
            type="button"
            onClick={() => flip(slot)}
            className="relative aspect-square w-full cursor-pointer rounded-xl [perspective:600px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <span
              ref={(el) => {
                cards.current[slot] = el;
              }}
              className="relative block size-full [transform-style:preserve-3d]"
            >
              <span className={face}>{items[item]}</span>
              <span aria-hidden className={cn(face, '[transform:rotateY(180deg)]')}>
                {turning != null && items[turning]}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
