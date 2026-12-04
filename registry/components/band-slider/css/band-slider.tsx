'use client';

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import './band-slider.css';

export type SliderBand = {
  /** The band's last value. The last band always runs to `max`. */
  upTo: number;
  /** Shown under the band; defaults to its range. */
  label?: string;
};

export type BandSliderProps = {
  /** The value, for a controlled slider. */
  value?: number;
  /** The starting value when uncontrolled, kept between min and max. */
  defaultValue?: number;
  /** Called with each new value. */
  onValueChange?: (value: number) => void;
  /** The lowest value. */
  min?: number;
  /** The highest value. */
  max?: number;
  /** The distance between values. */
  step?: number;
  /** The bands, in order. Each gets an equal share of the track and is linear inside it. */
  bands?: SliderBand[];
  /** A row under the track naming each band, the active one filled. */
  showLabels?: boolean;
  /** The active band's fill, the thumb and the active label. */
  accentColor?: string;
  /** What screen readers announce for the slider. */
  ariaLabel?: string;
  /** The widest it gets, in pixels; it shrinks to fit a narrow container. */
  width?: number;
  /** The track's thickness in pixels; the thumb grows with it. */
  trackHeight?: number;
  /** The size of the band labels, in pixels. */
  fontSize?: number;
  className?: string;
};

type Range = { lo: number; hi: number; label?: string };

const BANDS: SliderBand[] = [{ upTo: 5 }, { upTo: 20 }, { upTo: 50 }];
const SHARE = 1000;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const decimals = (step: number) => (String(step).split('.')[1] ?? '').length;

function rangesOf(bands: SliderBand[], min: number, max: number): Range[] {
  const out: Range[] = [];
  let lo = min;
  bands.forEach((band, i) => {
    const hi = i === bands.length - 1 ? max : clamp(band.upTo, lo, max);
    if (hi > lo) out.push({ lo, hi, label: band.label });
    lo = Math.max(lo, hi);
  });
  return out.length ? out : [{ lo: min, hi: Math.max(min, max) }];
}

/** A range slider whose track is split into bands, each an equal share; the active band is filled. */
export function BandSlider({
  value,
  defaultValue = 12,
  onValueChange,
  min = 1,
  max = 50,
  step = 1,
  bands = BANDS,
  showLabels = true,
  accentColor = '#7c3aed',
  ariaLabel = 'Value',
  width = 520,
  trackHeight = 10,
  fontSize = 14,
  className,
}: BandSliderProps) {
  const [own, setOwn] = useState(defaultValue);
  const [glide, setGlide] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const dragging = useRef(false);
  const [lastDefault, setLastDefault] = useState(defaultValue);
  if (defaultValue !== lastDefault) {
    setLastDefault(defaultValue);
    setOwn(defaultValue);
  }
  const ranges = rangesOf(bands, min, max);
  const count = ranges.length;
  const size = step > 0 ? step : 1;
  const snap = (n: number) =>
    Number(clamp(min + Math.round((n - min) / size) * size, min, max).toFixed(decimals(size)));
  const current = snap(value ?? own);
  const active = Math.max(0, ranges.findIndex((r) => current <= r.hi));
  const band = ranges[active];
  const position = (active + (current - band.lo) / (band.hi - band.lo || 1)) * SHARE;
  const fill = (position / (count * SHARE)) * 100;

  const commit = (n: number) => {
    const next = snap(n);
    if (next === current) return;
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };

  const valueFor = (p: number) => {
    const i = clamp(Math.floor(p / SHARE), 0, count - 1);
    const r = ranges[i];
    return r.lo + clamp(p / SHARE - i, 0, 1) * (r.hi - r.lo);
  };

  // The pointer is handled here so a press anywhere on the track glides the thumb there.
  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const r = event.currentTarget.getBoundingClientRect();
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const k = clamp((event.clientX - r.left) / (r.width || 1), 0, 1);
    commit(valueFor((rtl ? 1 - k : k) * count * SHARE));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    input.current?.focus({ preventScroll: true });
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that is not active cannot be captured.
    }
    dragging.current = true;
    setGlide(true);
    fromPointer(event);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    setGlide(false);
    fromPointer(event);
  };

  const onPointerUp = () => {
    dragging.current = false;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const page = Math.max(size, Math.round((band.hi - band.lo) / 10 / size) * size);
    const moves: Record<string, number> = {
      ArrowUp: size,
      ArrowDown: -size,
      ArrowRight: rtl ? -size : size,
      ArrowLeft: rtl ? size : -size,
      PageUp: page,
      PageDown: -page,
    };
    let next: number | null = null;
    if (event.key in moves) next = current + moves[event.key];
    else if (event.key === 'Home') next = min;
    else if (event.key === 'End') next = max;
    if (next === null) return;
    event.preventDefault();
    setGlide(false);
    commit(next);
  };

  const labelOf = (r: Range, i: number) =>
    r.label ?? `${i === 0 ? r.lo : Number((r.lo + size).toFixed(decimals(size)))}–${r.hi}`;

  const style = {
    '--bs-accent': accentColor,
    '--bs-width': `${width}px`,
    '--bs-track': `${trackHeight}px`,
    '--bs-thumb': `${trackHeight + 18}px`,
    '--bs-size': `${fontSize}px`,
  } as CSSProperties;

  return (
    <div
      data-slot="band-slider"
      className={['pk-band-slider', className].filter(Boolean).join(' ')}
      style={style}
    >
      <div
        className="pk-band-slider__control"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="pk-band-slider__track">
          {ranges.map((r, i) => (
            <div key={i} className="pk-band-slider__band">
              <div
                className={[
                  'pk-band-slider__fill',
                  i === active && 'pk-band-slider__fill--active',
                  glide && 'pk-band-slider__fill--glide',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ width: `${clamp((fill - (i * 100) / count) * count, 0, 100)}%` }}
              />
            </div>
          ))}
        </div>
        <input
          ref={input}
          type="range"
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={current}
          aria-valuetext={band.label ? `${current}, ${band.label}` : String(current)}
          min={0}
          max={count * SHARE}
          step={1}
          value={Math.round(position)}
          onChange={(event) => commit(valueFor(Number(event.target.value)))}
          onKeyDown={onKeyDown}
          className="pk-band-slider__input"
        />
        <div
          aria-hidden
          className={glide ? 'pk-band-slider__thumb pk-band-slider__thumb--glide' : 'pk-band-slider__thumb'}
          style={{ insetInlineStart: `${fill}%` }}
        />
      </div>
      {showLabels && (
        <ol
          aria-hidden
          className="pk-band-slider__labels"
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
          {ranges.map((r, i) => (
            <li
              key={i}
              className={i === active ? 'pk-band-slider__label pk-band-slider__label--active' : 'pk-band-slider__label'}
            >
              {labelOf(r, i)}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
