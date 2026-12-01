'use client';

import { cn } from '@/lib/utils';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useFinePointer, useMotionLevel, type MotionSetting } from '@/components/effects/motion';

export type SpotlightProps = {
  children: ReactNode;
  /** The light's size in pixels. */
  size?: number;
  animate?: MotionSetting;
  className?: string;
};

/**
 * A soft light that follows the pointer across a card, so a grid of
 * features answers the mouse. Nothing happens on touch screens or with
 * motion off. Give it the card's corner radius.
 */
export function Spotlight({ children, size = 320, animate, className }: SpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const level = useMotionLevel(animate);
  const fine = useFinePointer();
  const on = fine && level !== 'off';

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    element.style.setProperty('--fx-spot-x', `${event.clientX - box.left}px`);
    element.style.setProperty('--fx-spot-y', `${event.clientY - box.top}px`);
  };

  return (
    <div
      ref={ref}
      data-slot="spotlight"
      onPointerMove={on ? follow : undefined}
      className={cn('group/spotlight relative isolate overflow-hidden', className)}
    >
      {children}
      {on && (
        <span
          aria-hidden
          style={{
            background: `radial-gradient(${size}px circle at var(--fx-spot-x, 50%) var(--fx-spot-y, 50%), color-mix(in oklab, var(--brand) ${level === 'subtle' ? 8 : 14}%, transparent), transparent 70%)`,
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
        />
      )}
    </div>
  );
}
