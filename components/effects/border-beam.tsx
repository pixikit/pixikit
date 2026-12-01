import { cn } from '@/lib/utils';
import type { CSSProperties, ReactNode } from 'react';
import type { MotionSetting } from '@/components/effects/motion';

export type BorderBeamProps = {
  /** The card. Without it the beam lies over its parent, which needs `relative` and a radius. */
  children?: ReactNode;
  /** Seconds for one lap; `subtle` takes twice as long. */
  duration?: number;
  /** The beam's thickness in pixels. */
  width?: number;
  animate?: MotionSetting;
  className?: string;
};

const CSS = `@property --fx-beam-angle{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes fx-beam{to{--fx-beam-angle:360deg}}
.fx-beam{position:absolute;inset:0;border-radius:inherit;pointer-events:none;padding:var(--fx-beam-width);background:conic-gradient(from var(--fx-beam-angle),transparent 0 65%,color-mix(in oklab,var(--brand) 40%,transparent) 80%,var(--brand) 90%,color-mix(in oklab,var(--brand) 35%,var(--background)) 96%,transparent);-webkit-mask:linear-gradient(black 0 0) content-box exclude,linear-gradient(black 0 0);mask:linear-gradient(black 0 0) content-box exclude,linear-gradient(black 0 0);animation:fx-beam var(--fx-beam-duration) linear infinite}
[data-motion=subtle] .fx-beam{animation-duration:calc(var(--fx-beam-duration)*2)}
[data-motion=off] .fx-beam{display:none}
@media (prefers-reduced-motion:reduce){.fx-beam{display:none}}`;

/**
 * A light that travels around the edge of a card: for the plan to pick or
 * the one thing on the page to look at. Give it the card's corner radius.
 */
export function BorderBeam({
  children,
  duration = 6,
  width = 1.5,
  animate,
  className,
}: BorderBeamProps) {
  return (
    <div
      data-slot="border-beam"
      data-motion={animate === false ? 'off' : animate === true ? undefined : animate}
      className={cn(
        children ? 'relative' : 'pointer-events-none absolute inset-0 rounded-[inherit]',
        className,
      )}
    >
      <style href="fx-border-beam" precedence="default">
        {CSS}
      </style>
      {children}
      <span
        aria-hidden
        className="fx-beam"
        style={
          {
            '--fx-beam-duration': `${duration}s`,
            '--fx-beam-width': `${width}px`,
          } as CSSProperties
        }
      />
    </div>
  );
}
