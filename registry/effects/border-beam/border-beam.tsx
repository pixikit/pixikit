import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BorderBeamProps = {
  /** The beam's colours, from its tail to its head. */
  colors?: string[];
  /** Seconds the beam takes for one lap. */
  duration?: number;
  /** The border's width in pixels. */
  borderWidth?: number;
  /** The corner radius in pixels. */
  radius?: number;
  /** How long the beam is, in % of one lap. */
  beamSize?: number;
  /** Stop the beam where it is. */
  paused?: boolean;
  /** The widest it grows, in pixels; it never overflows a narrower container. Left out, it fits its content. */
  width?: number;
  /** Its minimum height in pixels; taller content grows it. Left out, it fits its content. */
  height?: number;
  /** The heading of the built-in example, shown when there are no children. */
  title?: string;
  /** The line under the heading of the built-in example. */
  text?: string;
  className?: string;
  children?: ReactNode;
};

const KEYFRAMES =
  "@property --pk-border-beam-angle{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes pk-border-beam-spin{to{--pk-border-beam-angle:360deg}}";

/** A conic gradient, clear except for the beam that ends just before its start angle. */
function beamOf(colors: string[], beamSize: number) {
  const size = Math.min(100, Math.max(1, beamSize));
  const tail = 100 - size;
  const stops = colors.map((c, i) => `${c} ${(tail + (size * (i + 1)) / (colors.length + 1)).toFixed(2)}%`);
  return `conic-gradient(from var(--pk-border-beam-angle), transparent ${tail}%, ${stops.join(', ')}, transparent 100%)`;
}

/** Keeps only the padding of the beam layer: a ring the width of the border. */
const RING: CSSProperties = {
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  mask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  maskComposite: 'exclude',
};

/** A wrapper whose border has a light running around it. */
export function BorderBeam({
  colors = ['#a78bfa', '#7c3aed', '#2563eb'],
  duration = 3,
  borderWidth = 1.5,
  radius = 12,
  beamSize = 20,
  paused = false,
  width,
  height,
  title = 'Ship faster with less code',
  text = 'A light runs around the border to draw the eye.',
  className,
  children,
}: BorderBeamProps) {
  const example = children === undefined;
  const w = width ?? (example ? 480 : undefined);
  const h = height ?? (example ? 220 : undefined);
  return (
    <div
      data-slot="border-beam"
      className={cn(
        'relative border-solid border-border bg-card text-card-foreground',
        w !== undefined && 'w-[min(100%,var(--pk-border-beam-width))]',
        h !== undefined && 'grid min-h-[var(--pk-border-beam-height)]',
        className,
      )}
      style={
        {
          borderWidth,
          borderRadius: radius,
          '--pk-border-beam-duration': `${duration}s`,
          '--pk-border-beam-width': `${w}px`,
          '--pk-border-beam-height': `${h}px`,
        } as CSSProperties
      }
    >
      <style>{KEYFRAMES}</style>
      <span
        aria-hidden
        className="pointer-events-none absolute rounded-[inherit] animate-[pk-border-beam-spin_var(--pk-border-beam-duration)_linear_infinite] motion-reduce:animate-none"
        style={{
          inset: -borderWidth,
          padding: borderWidth,
          background: beamOf(colors, beamSize),
          animationPlayState: paused ? 'paused' : undefined,
          ...RING,
        }}
      />
      {example ? (
        <div className="grid content-center gap-2 p-8">
          <p className="text-xl font-semibold tracking-tight">{title || 'Ship faster with less code'}</p>
          {text ? <p className="text-sm text-muted-foreground">{text}</p> : null}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
