import { cn } from '@/lib/utils';
import { Children, type CSSProperties, type ReactNode } from 'react';
import type { MotionSetting } from '@/components/effects/motion';

export type MarqueeProps = {
  /** The items; enough of them to be wider than the screen. */
  children: ReactNode;
  /** Seconds for one pass; higher is slower. `subtle` runs at half speed. */
  duration?: number;
  /** Move left to right. */
  reverse?: boolean;
  /** Fade the strip out at both ends. */
  fade?: boolean;
  animate?: MotionSetting;
  className?: string;
};

const CSS = `@keyframes fx-marquee{to{transform:translateX(-50%)}}
.fx-marquee-track{animation:fx-marquee var(--fx-marquee-duration) linear infinite}
.fx-marquee:hover .fx-marquee-track,.fx-marquee:focus-within .fx-marquee-track{animation-play-state:paused}
[data-motion=subtle] .fx-marquee-track{animation-duration:calc(var(--fx-marquee-duration)*2)}
[data-motion=off] .fx-marquee-track{animation:none;flex-wrap:wrap;justify-content:center;width:auto}
[data-motion=off] .fx-marquee-copy{display:none}
@media (prefers-reduced-motion:reduce){.fx-marquee-track{animation:none;flex-wrap:wrap;justify-content:center;width:auto}.fx-marquee-copy{display:none}}`;

/**
 * Any row of items drifting past in an endless strip: logos, testimonials,
 * integrations. Pauses under the pointer or keyboard focus; still and
 * wrapped when motion is off.
 */
export function Marquee({
  children,
  duration = 40,
  reverse,
  fade = true,
  animate,
  className,
}: MarqueeProps) {
  const items = Children.toArray(children);
  return (
    <div
      data-slot="marquee"
      data-motion={animate === false ? 'off' : animate === true ? undefined : animate}
      className={cn(
        'fx-marquee overflow-hidden',
        fade &&
          '[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]',
        className,
      )}
    >
      <style href="fx-marquee" precedence="default">
        {CSS}
      </style>
      <ul
        style={
          {
            '--fx-marquee-duration': `${duration}s`,
            animationDirection: reverse ? 'reverse' : undefined,
          } as CSSProperties
        }
        className="fx-marquee-track flex w-max items-center"
      >
        {items.map((item, index) => (
          <li key={index} className="shrink-0">
            {item}
          </li>
        ))}
        {items.map((item, index) => (
          <li key={`copy-${index}`} aria-hidden className="fx-marquee-copy shrink-0">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
