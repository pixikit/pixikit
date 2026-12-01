'use client';

import { cn } from '@/lib/utils';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useInView, useMotionLevel, type MotionSetting } from '@/components/effects/motion';

export type OdometerProps = {
  /** The final value as written: "1,284,000", "$48.2K". Its digits roll into place. */
  value: string | number;
  animate?: MotionSetting;
  className?: string;
};

const DIGITS = '0123456789';

/**
 * A number whose digits roll up into place on wheels, like a counter, the
 * first time it comes into view. Other characters stay still. The page holds
 * the real value from the start.
 */
export function Odometer({ value, animate, className }: OdometerProps) {
  const text = String(value);
  const ref = useRef<HTMLSpanElement>(null);
  const level = useMotionLevel(animate);
  const seen = useInView(ref);
  // Until it is seen, the wheels rest at zero; without motion they never move.
  const [rolled, setRolled] = useState(true);

  useEffect(() => {
    if (level === 'off') setRolled(true);
    else setRolled(seen);
  }, [seen, level]);

  const duration = level === 'subtle' ? 600 : 1400;
  let digitIndex = 0;
  return (
    <span ref={ref} data-slot="odometer" className={cn('inline-flex tabular-nums', className)}>
      <span className="sr-only">{text}</span>
      {[...text].map((char, index) => {
        if (!DIGITS.includes(char)) {
          return (
            <span key={index} aria-hidden>
              {char}
            </span>
          );
        }
        const order = digitIndex++;
        return (
          <span
            key={index}
            aria-hidden
            className="relative inline-block h-[1lh] overflow-hidden [mask-image:linear-gradient(transparent,black_20%,black_80%,transparent)]"
          >
            <span
              className="flex flex-col transition-transform ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none"
              style={
                {
                  transform: `translateY(${rolled ? -Number(char) * 10 : 0}%)`,
                  transitionDuration: `${duration + order * 120}ms`,
                } as CSSProperties
              }
            >
              {[...DIGITS].map((digit) => (
                <span key={digit} className="h-[1lh]">
                  {digit}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
