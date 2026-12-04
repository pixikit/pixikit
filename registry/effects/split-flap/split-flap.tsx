'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';

export type SplitFlapProps = {
  /** The words the board cycles through; one word stays put. */
  words?: string[];
  /** The characters a tile flips through, in order, to reach its letter. Others show directly. */
  charset?: string;
  /** Milliseconds for one flip of a tile: the top flap falls, then the bottom one. */
  flipDuration?: number;
  /** Milliseconds between one tile starting and the next. */
  stagger?: number;
  /** Milliseconds a word stays before the next one flips in. */
  hold?: number;
  /** Keep cycling. Off, the board stops on the last word. */
  loop?: boolean;
  /** The tiles' colour. */
  tileColor?: string;
  /** The letters' colour. */
  textColor?: string;
  /** A tile's height in pixels; the board shrinks to fit a narrower container. */
  size?: number;
  /** Any CSS font-family; `inherit` keeps the page font. */
  fontFamily?: string;
  /** The letters' weight, 100 to 900. */
  fontWeight?: number;
  className?: string;
};

type Tile = { ch: string; prev: string; flips: number };

const WORDS = ['DEPART', 'ARRIVE', 'BOARD', 'ON TIME'];

const KEYFRAMES =
  '@keyframes pk-split-flap-top{from{transform:rotateX(0)}to{transform:rotateX(-90deg)}}@keyframes pk-split-flap-bottom{from{transform:rotateX(90deg)}to{transform:rotateX(0)}}@keyframes pk-split-flap-shade{from{opacity:0}to{opacity:.45}}';

const RTL = /[֐-ࣿיִ-﷿ﹰ-ﻼ]/;

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Every word as tiles, centred on a board as wide as the longest. */
function boardOf(list: string[], charset: string) {
  const fit = (ch: string) =>
    charset.includes(ch) ? ch : charset.includes(ch.toUpperCase()) ? ch.toUpperCase() : ch;
  const words = list.map((word) => [...word].map(fit));
  const width = Math.max(1, ...words.map((w) => w.length));
  return words.map((w) => {
    const left = Math.floor((width - w.length) / 2);
    return Array.from({ length: width }, (_, i) => w[i - left] ?? ' ');
  });
}

/** The characters a tile shows on its way to a letter; one outside the charset shows at once. */
function pathOf(from: string, to: string, charset: string) {
  if (from === to) return [];
  const b = charset.indexOf(to);
  if (b < 0) return [to];
  const out: string[] = [];
  for (let i = charset.indexOf(from); i !== b; ) {
    i = (i + 1) % charset.length;
    out.push(charset[i]);
  }
  return out;
}

/** One half of a tile: the top or the bottom of a letter, still or falling about the hinge. */
function Half({ ch, part, flap, color }: { ch: string; part: 'top' | 'bottom'; flap?: boolean; color: string }) {
  const top = part === 'top';
  return (
    <span
      className={cn(
        'absolute inset-x-0 h-1/2 overflow-hidden [backface-visibility:hidden] motion-reduce:animate-none',
        top ? 'top-0 origin-bottom rounded-t-[inherit]' : 'bottom-0 origin-top rounded-b-[inherit]',
        flap && top && 'z-[2] animate-[pk-split-flap-top_var(--pk-split-flap-half)_ease-in_both]',
        flap && !top && 'z-[1] animate-[pk-split-flap-bottom_var(--pk-split-flap-half)_ease-out_var(--pk-split-flap-half)_both]',
      )}
      style={{ background: color }}
    >
      <span className={cn('absolute inset-x-0 grid h-[200%] place-items-center leading-none', top ? 'top-0' : '-top-full')}>
        {ch}
      </span>
      {flap && (
        <span
          className={cn(
            'absolute inset-0 bg-black opacity-0 motion-reduce:hidden',
            top
              ? 'animate-[pk-split-flap-shade_var(--pk-split-flap-half)_ease-in_both]'
              : 'animate-[pk-split-flap-shade_var(--pk-split-flap-half)_ease-out_var(--pk-split-flap-half)_reverse_both]',
          )}
        />
      )}
    </span>
  );
}

/** Airport-board tiles that flip through the character set, flap by flap, to spell each word in turn. */
export function SplitFlap({
  words = ['DEPART', 'ARRIVE', 'BOARD', 'ON TIME'],
  charset = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  flipDuration = 90,
  stagger = 60,
  hold = 2200,
  loop = true,
  tileColor = '#171717',
  textColor = '#fafafa',
  size = 84,
  fontFamily = 'inherit',
  fontWeight = 500,
  className,
}: SplitFlapProps) {
  const given = words.filter((w) => w.trim());
  const list = given.length ? given : WORDS;
  const key = list.join('\n');
  const set = charset || ' ';
  const board = useMemo(() => boardOf(key.split('\n'), set), [key, set]);
  const count = board[0].length;

  const root = useRef<HTMLSpanElement>(null);
  const [tiles, setTiles] = useState<Tile[]>(() => board[0].map((ch) => ({ ch, prev: ch, flips: 0 })));
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  const shown = useRef(tiles);
  const at = useRef(0);
  const started = useRef(false);

  useEffect(() => {
    shown.current = tiles;
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const width = board[0].length;
    const blank = Array<string>(width).fill(' ');
    const still = reducedMotion();
    const step = Math.max(flipDuration, 16);

    const show = (chars: string[], animate: boolean) =>
      setTiles((prev) => {
        if (prev.length === chars.length && chars.every((ch, i) => prev[i].ch === ch)) return prev;
        return chars.map((ch, i) => {
          const old = prev[i];
          if (old && old.ch === ch && prev.length === chars.length) return old;
          return animate && old ? { ch, prev: old.ch, flips: old.flips + 1 } : { ch, prev: ch, flips: 0 };
        });
      });

    const flip = (from: string[], to: string[], done: () => void) => {
      const paths = to.map((ch, i) => pathOf(from[i], ch, set));
      const start = performance.now();
      const tick = (now: number) => {
        let finished = true;
        const chars = to.map((_, i) => {
          const k = Math.min(paths[i].length, Math.floor((now - start - i * stagger) / step) + 1);
          if (k < paths[i].length) finished = false;
          return k <= 0 ? from[i] : paths[i][k - 1];
        });
        show(chars, true);
        if (finished) timer = setTimeout(done, step);
        else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const next = (i: number) => {
      if (board.length === 1) return -1;
      if (i + 1 < board.length) return i + 1;
      return loop ? 0 : -1;
    };

    const go = (target: number, fromBlank: boolean) => {
      at.current = target;
      setIndex(target);
      const done = () => {
        const to = next(target);
        if (to >= 0) timer = setTimeout(() => go(to, false), hold);
      };
      if (still) {
        show(board[target], false);
        done();
        return;
      }
      const current = shown.current.map((t) => t.ch);
      const from = fromBlank || current.length !== width ? blank : current;
      if (from !== current) show(from, false);
      flip(from, board[target], done);
    };

    if (at.current >= board.length) at.current = 0;
    // The first time the board shows, its letters flip in from blank tiles.
    const intro = !started.current && !still;
    started.current = true;
    go(at.current, intro);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [inView, board, set, flipDuration, stagger, hold, loop]);

  return (
    <span
      ref={root}
      role="img"
      aria-label={list[index] ?? list[0]}
      data-slot="split-flap"
      className={cn('flex w-full justify-center [container-type:inline-size]', className)}
      style={
        {
          '--pk-split-flap-size': `${size}px`,
          '--pk-split-flap-half': `${Math.max(flipDuration, 16) / 2}ms`,
          fontFamily: fontFamily && fontFamily !== 'inherit' ? fontFamily : undefined,
          fontWeight,
        } as CSSProperties
      }
    >
      <style>{KEYFRAMES}</style>
      <span
        dir={RTL.test(key) ? 'rtl' : 'ltr'}
        className="flex gap-[calc(var(--pk-split-flap-u)*0.1)]"
        style={
          {
            '--pk-split-flap-u': `min(var(--pk-split-flap-size), 100cqi / ${(count * 0.72 + (count - 1) * 0.1).toFixed(2)})`,
          } as CSSProperties
        }
      >
        {tiles.map((tile, i) => (
          <span
            key={i}
            aria-hidden
            className="relative block h-[var(--pk-split-flap-u)] w-[calc(var(--pk-split-flap-u)*0.72)] shrink-0 rounded-[calc(var(--pk-split-flap-u)*0.13)] text-[length:calc(var(--pk-split-flap-u)*0.6)] [perspective:calc(var(--pk-split-flap-u)*5)]"
            style={{ color: textColor }}
          >
            <Half ch={tile.ch} part="top" color={tileColor} />
            <Half ch={tile.prev} part="bottom" color={tileColor} />
            {tile.flips > 0 && <Half key={`t${tile.flips}`} ch={tile.prev} part="top" flap color={tileColor} />}
            {tile.flips > 0 && <Half key={`b${tile.flips}`} ch={tile.ch} part="bottom" flap color={tileColor} />}
            <span className="pointer-events-none absolute inset-x-0 top-1/2 z-[3] h-px -translate-y-1/2 bg-black/40" />
          </span>
        ))}
      </span>
    </span>
  );
}
