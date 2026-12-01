import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';
import type { MotionSetting } from '@/components/effects/motion';

export type ShineProps = {
  /** The button or link to light up. */
  children: ReactNode;
  /** Also sweep on its own every few seconds, not only on hover. */
  repeat?: boolean;
  animate?: MotionSetting;
  className?: string;
};

const CSS = `@keyframes fx-shine{from{transform:translateX(-120%)}to{transform:translateX(120%)}}
.fx-shine-light{position:absolute;inset:0;pointer-events:none;transform:translateX(-120%);background:linear-gradient(110deg,transparent 30%,color-mix(in oklab,var(--background) 40%,transparent) 50%,transparent 70%)}
.fx-shine:hover .fx-shine-light,.fx-shine:focus-within .fx-shine-light{animation:fx-shine .9s ease-out}
.fx-shine[data-repeat] .fx-shine-light{animation:fx-shine 4s ease-out 1.5s infinite}
[data-motion=subtle] .fx-shine[data-repeat] .fx-shine-light{animation:none}
[data-motion=off] .fx-shine-light{display:none}
@media (prefers-reduced-motion:reduce){.fx-shine-light{display:none}}`;

/**
 * A sweep of light across the main call to action, on hover and focus, or
 * every few seconds with `repeat`. Give it the button's corner radius.
 */
export function Shine({ children, repeat, animate, className }: ShineProps) {
  return (
    <span
      data-slot="shine"
      data-motion={animate === false ? 'off' : animate === true ? undefined : animate}
      data-repeat={repeat || undefined}
      className={cn('fx-shine relative inline-flex overflow-hidden rounded-md', className)}
    >
      <style href="fx-shine" precedence="default">
        {CSS}
      </style>
      {children}
      <span aria-hidden className="fx-shine-light" />
    </span>
  );
}
