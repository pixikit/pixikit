'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import './scanline.css';

export type ScanlineProps = {
  /** The band's colour. */
  color?: string;
  /** Seconds for one sweep. */
  duration?: number;
  /** Seconds the band rests between two sweeps. */
  delay?: number;
  /** The band's size, in % of the wrapper's height (or width when it sweeps sideways). */
  bandSize?: number;
  /** How strong the band is, from 0 to 1. */
  opacity?: number;
  /** How soft the band's glow is, in pixels of blur. */
  blur?: number;
  /** Sweep all the time, or only while the pointer is over it or something inside has focus. */
  trigger?: 'always' | 'hover';
  /** The way the band sweeps. */
  direction?: 'down' | 'up' | 'left' | 'right';
  /** An even pace, or slow at both ends. */
  easing?: 'linear' | 'ease-in-out';
  /** The widest it grows, in pixels; it never overflows a narrower container. Left out, it sizes to its content. */
  width?: number;
  /** Its minimum height in pixels. Left out, it is as tall as its content. */
  height?: number;
  /** The terminal lines shown when there are no children: `$ ` starts a command, `✓ ` a check. */
  lines?: string[];
  className?: string;
  children?: ReactNode;
};

const LINES = ['$ npm run build', '✓ compiled', '✓ pages ready', 'done in 1.2s'];

/** The way the band's glow fades back from its bright leading edge. */
const FADES = { down: 'to bottom', up: 'to top', right: 'to right', left: 'to left' } as const;

/** The default content: a small terminal, one line per entry. */
function Terminal({ lines }: { lines: string[] }) {
  return (
    <div className="pk-scanline__terminal">
      {lines.map((line, i) =>
        line.startsWith('$ ') ? (
          <div key={i}>
            <span className="pk-scanline__prompt">$</span> {line.slice(2)}
          </div>
        ) : line.startsWith('✓ ') ? (
          <div key={i}>
            <span className="pk-scanline__check">✓</span> {line.slice(2)}
          </div>
        ) : (
          <div key={i} className="pk-scanline__note">
            {line}
          </div>
        ),
      )}
    </div>
  );
}

/** A wrapper that sweeps a glowing band of light across its children, like a scan. */
export function Scanline({
  color = '#7c3aed',
  duration = 1.8,
  delay = 0.8,
  bandSize = 40,
  opacity = 0.9,
  blur = 12,
  trigger = 'always',
  direction = 'down',
  easing = 'ease-in-out',
  width,
  height,
  lines = ['$ npm run build', '✓ compiled', '✓ pages ready', 'done in 1.2s'],
  className,
  children,
}: ScanlineProps) {
  const [sweep, setSweep] = useState(0);
  const [ended, setEnded] = useState(false);
  const example = children === undefined || children === null;
  const w = width ?? (example ? 520 : undefined);
  const h = height ?? (example ? 260 : undefined);
  const size = Math.min(100, Math.max(1, bandSize));
  const sideways = direction === 'left' || direction === 'right';
  const rest = Math.max(0, delay);
  const given = lines.filter((line) => line.trim());

  // Each sweep runs once, then the band starts again after the delay.
  useEffect(() => {
    if (!ended) return;
    const id = setTimeout(() => {
      setEnded(false);
      setSweep((n) => n + 1);
    }, rest * 1000);
    return () => clearTimeout(id);
  }, [ended, rest]);

  return (
    <div
      data-slot="scanline"
      className={[
        'pk-scanline',
        `pk-scanline--${trigger}`,
        w !== undefined && 'pk-scanline--width',
        h !== undefined && 'pk-scanline--height',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        {
          '--pk-scanline-width': w !== undefined ? `${w}px` : undefined,
          '--pk-scanline-height': h !== undefined ? `${h}px` : undefined,
        } as CSSProperties
      }
    >
      {example ? <Terminal lines={given.length ? given : LINES} /> : children}
      <span
        key={sweep}
        aria-hidden
        onAnimationEnd={rest > 0 ? () => setEnded(true) : undefined}
        className={sideways ? 'pk-scanline__band pk-scanline__band--x' : 'pk-scanline__band pk-scanline__band--y'}
        style={
          {
            [sideways ? 'width' : 'height']: `${size}%`,
            animationDirection: direction === 'up' || direction === 'left' ? 'reverse' : 'normal',
            '--pk-scanline-duration': `${Math.max(duration, 0.1)}s`,
            '--pk-scanline-easing': easing,
            '--pk-scanline-count': rest > 0 ? '1' : 'infinite',
            '--pk-scanline-travel': `${(100 / size) * 100}%`,
          } as CSSProperties
        }
      >
        <span
          className="pk-scanline__glow"
          style={{
            opacity,
            filter: blur > 0 ? `blur(${blur}px)` : undefined,
            background: `linear-gradient(${FADES[direction]}, transparent, color-mix(in oklab, ${color} 60%, transparent))`,
          }}
        />
        <span
          className={`pk-scanline__edge pk-scanline__edge--${direction}`}
          style={{ opacity, background: color, boxShadow: `0 0 ${Math.max(4, blur)}px ${color}` }}
        />
      </span>
    </div>
  );
}
