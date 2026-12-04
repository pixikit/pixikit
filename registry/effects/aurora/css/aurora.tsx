import type { CSSProperties, ReactNode } from 'react';
import './aurora.css';

export type AuroraProps = {
  /** One drifting blob per colour. */
  colors?: string[];
  /** How soft the blobs are, in pixels of blur. */
  blur?: number;
  /** How fast the blobs drift; 1 is the normal pace, 2 twice as fast. */
  speed?: number;
  /** How strong the colour is, from 0 to 1. */
  opacity?: number;
  /** The widest it grows, in pixels; it never overflows a narrower container. Left out, it sizes like any block. */
  width?: number;
  /** Its minimum height in pixels, content centred; taller content grows it. Left out, it fits its content. */
  height?: number;
  /** The heading of the built-in example, shown when there are no children. */
  title?: string;
  /** The line under the heading of the built-in example. */
  text?: string;
  className?: string;
  children?: ReactNode;
};

// Where each blob starts and how many seconds it takes to drift, by its place in the list.
const SPOTS: CSSProperties[] = [
  { left: '-5%', top: '-20%' },
  { right: '-5%', top: '15%' },
  { left: '25%', bottom: '-30%' },
  { right: '25%', top: '-35%' },
  { left: '-10%', bottom: '-25%' },
];
const PACE = [6, 4.5, 5.5, 7, 5];

/** Soft, blurred colour that drifts behind its children. */
export function Aurora({
  colors = ['#2563eb', '#7c3aed', '#f0abfc'],
  blur = 40,
  speed = 1,
  opacity = 0.55,
  width,
  height,
  title = 'Build in the open air',
  text = 'Soft colour that drifts behind your content.',
  className,
  children,
}: AuroraProps) {
  const pace = Math.max(speed, 0.05);
  const example = children === undefined;
  const w = width ?? (example ? 640 : undefined);
  const h = height ?? (example ? 320 : undefined);
  return (
    <div
      data-slot="aurora"
      className={[
        'pk-aurora',
        w !== undefined && 'pk-aurora--width',
        h !== undefined && 'pk-aurora--height',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--pk-aurora-width': `${w}px`, '--pk-aurora-height': `${h}px` } as CSSProperties}
    >
      <div aria-hidden className="pk-aurora__sky">
        {colors.map((color, i) => (
          <span
            key={i}
            className={i % 2 === 1 ? 'pk-aurora__blob pk-aurora__blob--reverse' : 'pk-aurora__blob'}
            style={
              {
                ...SPOTS[i % SPOTS.length],
                background: color,
                opacity,
                filter: `blur(${blur}px)`,
                '--pk-aurora-pace': `${PACE[i % PACE.length] / pace}s`,
                '--pk-aurora-delay': `${(-i * 1.7) / pace}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      {example ? (
        <div className="pk-aurora__copy">
          <p className="pk-aurora__title">{title || 'Build in the open air'}</p>
          {text ? <p className="pk-aurora__text">{text}</p> : null}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
