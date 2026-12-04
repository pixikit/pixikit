import type { CSSProperties, ReactNode } from 'react';
import './marching-border.css';

export type MarchingBorderProps = {
  /** A dash's length in pixels. */
  dash?: number;
  /** The space between dashes in pixels. */
  gap?: number;
  /** How fast the dashes march, in pixels per second. */
  speed?: number;
  /** The dashes' colour. */
  color?: string;
  /** The corner radius in pixels. */
  radius?: number;
  /** The dashes' thickness in pixels. */
  strokeWidth?: number;
  /** Corner marks, drawn in when it first shows. */
  corners?: boolean;
  /** How long each arm of a corner mark is, in pixels. */
  cornerSize?: number;
  /** The corner marks' colour. */
  cornerColor?: string;
  /** Stop the dashes where they are. */
  paused?: boolean;
  /** The widest it grows, in pixels; it never overflows a narrower container. Left out, it sizes to its content. */
  width?: number;
  /** Its minimum height in pixels. Left out, it is as tall as its content. */
  height?: number;
  /** The text shown when there are no children. */
  label?: string;
  className?: string;
  children?: ReactNode;
};

/** Which sides draw each corner mark and the corner it grows from. */
const CORNERS = [
  { top: 0, left: 0, sides: ['Top', 'Left'], origin: 'top left' },
  { top: 0, right: 0, sides: ['Top', 'Right'], origin: 'top right' },
  { bottom: 0, left: 0, sides: ['Bottom', 'Left'], origin: 'bottom left' },
  { bottom: 0, right: 0, sides: ['Bottom', 'Right'], origin: 'bottom right' },
] as const;

function cornerStyle(corner: (typeof CORNERS)[number], size: number, thickness: number, color: string) {
  const offset = -Math.round(size * 0.4);
  const style: Record<string, string | number> = {
    width: size,
    height: size,
    borderColor: color,
    borderStyle: 'solid',
    borderWidth: 0,
    transformOrigin: corner.origin,
  };
  for (const side of ['top', 'right', 'bottom', 'left'] as const) if (side in corner) style[side] = offset;
  for (const side of corner.sides) style[`border${side}Width`] = thickness;
  return style as CSSProperties;
}

/** A wrapper with a moving dashed border and corner marks. */
export function MarchingBorder({
  dash = 6,
  gap = 6,
  speed = 20,
  color = 'var(--muted-foreground)',
  radius = 12,
  strokeWidth = 1.5,
  corners = true,
  cornerSize = 12,
  cornerColor = 'var(--foreground)',
  paused = false,
  width,
  height,
  label = 'Drop a file here',
  className,
  children,
}: MarchingBorderProps) {
  const step = Math.max(dash + gap, 1);
  const thickness = Math.max(2, strokeWidth);
  const example = children === undefined || children === null;
  const w = width ?? (example ? 480 : undefined);
  const h = height ?? (example ? 260 : undefined);
  return (
    <div
      data-slot="marching-border"
      className={[
        'pk-marching-border',
        paused && 'pk-marching-border--paused',
        w !== undefined && 'pk-marching-border--width',
        h !== undefined && 'pk-marching-border--height',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        {
          borderRadius: radius,
          '--pk-marching-border-step': `${-step}px`,
          '--pk-marching-border-time': `${step / Math.max(speed, 0.1)}s`,
          '--pk-marching-border-width': w !== undefined ? `${w}px` : undefined,
          '--pk-marching-border-height': h !== undefined ? `${h}px` : undefined,
        } as CSSProperties
      }
    >
      <svg aria-hidden className="pk-marching-border__svg">
        <rect
          x={strokeWidth / 2}
          y={strokeWidth / 2}
          rx={Math.max(0, radius - strokeWidth / 2)}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={`${dash} ${gap}`}
          className="pk-marching-border__dashes"
          style={{ width: `calc(100% - ${strokeWidth}px)`, height: `calc(100% - ${strokeWidth}px)`, stroke: color }}
        />
      </svg>
      {corners &&
        CORNERS.map((corner) => (
          <span
            key={corner.origin}
            aria-hidden
            className="pk-marching-border__corner"
            style={cornerStyle(corner, cornerSize, thickness, cornerColor)}
          />
        ))}
      {example ? <span className="pk-marching-border__label">{label.trim() ? label : 'Drop a file here'}</span> : children}
    </div>
  );
}
