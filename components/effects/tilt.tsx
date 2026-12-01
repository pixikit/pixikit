'use client';

import { cn } from '@/lib/utils';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useFinePointer, useMotionLevel, type MotionSetting } from '@/components/effects/motion';

export type TiltProps = {
  children: ReactNode;
  /** The most it leans, in degrees; `subtle` leans half as far. */
  max?: number;
  animate?: MotionSetting;
  className?: string;
};

/**
 * A card that leans toward the pointer, for a product shot or a device
 * frame that should feel like an object. Flat on touch screens and with
 * motion off.
 */
export function Tilt({ children, max = 8, animate, className }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const level = useMotionLevel(animate);
  const fine = useFinePointer();
  const on = fine && level !== 'off';
  const reach = level === 'subtle' ? max / 2 : max;

  const lean = (event: PointerEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    element.style.transform = `perspective(1000px) rotateX(${(-y * reach).toFixed(2)}deg) rotateY(${(x * reach).toFixed(2)}deg)`;
  };
  const settle = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <div
      ref={ref}
      data-slot="tilt"
      onPointerMove={on ? lean : undefined}
      onPointerLeave={on ? settle : undefined}
      className={cn(
        'transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d]',
        className,
      )}
    >
      {children}
    </div>
  );
}
