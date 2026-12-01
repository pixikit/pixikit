import { cn } from '@/lib/utils';
import type { MotionSetting } from '@/components/effects/motion';

export type AuroraProps = {
  /** How strong the colour is, 0 to 1. Keep it low behind text. */
  intensity?: number;
  animate?: MotionSetting;
  className?: string;
};

const CSS = `@keyframes fx-aurora-a{50%{transform:translate(12%,8%) scale(1.15)}}
@keyframes fx-aurora-b{50%{transform:translate(-14%,-6%) scale(.9)}}
@keyframes fx-aurora-c{50%{transform:translate(6%,-12%) scale(1.1)}}
.fx-aurora-blob{position:absolute;border-radius:9999px;filter:blur(64px)}
.fx-aurora-a{animation:fx-aurora-a 18s ease-in-out infinite}
.fx-aurora-b{animation:fx-aurora-b 22s ease-in-out infinite}
.fx-aurora-c{animation:fx-aurora-c 26s ease-in-out infinite}
[data-motion=subtle] .fx-aurora-blob{animation-duration:48s}
[data-motion=off] .fx-aurora-blob{animation:none}
@media (prefers-reduced-motion:reduce){.fx-aurora-blob{animation:none}}`;

/**
 * A slow, quiet field of the brand's colours behind a hero or a call to
 * action. Place it inside a `relative` section; it sits behind the content
 * and takes no clicks.
 */
export function Aurora({ intensity = 0.5, animate, className }: AuroraProps) {
  return (
    <div
      aria-hidden
      data-slot="aurora"
      data-motion={animate === false ? 'off' : animate === true ? undefined : animate}
      style={{ opacity: Math.min(1, Math.max(0, intensity)) }}
      className={cn('pointer-events-none absolute inset-0 -z-10 overflow-hidden', className)}
    >
      <style href="fx-aurora" precedence="default">
        {CSS}
      </style>
      <span className="fx-aurora-blob fx-aurora-a -top-1/4 -left-1/6 size-[55%] bg-brand/40" />
      <span className="fx-aurora-blob fx-aurora-b top-1/6 -right-1/6 size-[50%] bg-chart-2/35" />
      <span className="fx-aurora-blob fx-aurora-c -bottom-1/3 left-1/4 size-[45%] bg-chart-3/30" />
    </div>
  );
}
