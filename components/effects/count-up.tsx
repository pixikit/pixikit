'use client';

import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import { useInView, useMotionLevel, type MotionSetting } from '@/components/effects/motion';

export type CountUpProps = {
  /** The final value as written: "12,400", "$2.4M", "99.98%". The first number in it counts up. */
  value: string | number;
  /** Milliseconds; `subtle` takes half. */
  duration?: number;
  animate?: MotionSetting;
  className?: string;
};

const NUMBER = /\d[\d,]*(?:\.\d+)?/;

/**
 * A number that counts up the first time it scrolls into view. The page
 * holds the final value, so search engines, screen readers and visitors
 * without motion all read the real number.
 */
export function CountUp({ value, duration = 1600, animate, className }: CountUpProps) {
  const text = String(value);
  const ref = useRef<HTMLSpanElement>(null);
  const level = useMotionLevel(animate);
  const seen = useInView(ref);
  const [shown, setShown] = useState(text);

  const match = NUMBER.exec(text);
  const number = match?.[0];
  const at = match?.index ?? 0;

  useEffect(() => {
    if (!number || level === 'off') {
      setShown(text);
      return;
    }
    const target = Number(number.replace(/,/g, ''));
    const decimals = number.split('.')[1]?.length ?? 0;
    const format = (n: number) =>
      n.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: number.includes(','),
      });
    const write = (n: number) =>
      setShown(text.slice(0, at) + format(n) + text.slice(at + number.length));
    if (!seen) {
      write(0);
      return;
    }
    const total = level === 'subtle' ? duration / 2 : duration;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / total);
      write(target * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, number, at, seen, level, duration]);

  return (
    <span ref={ref} data-slot="count-up" className={cn('tabular-nums', className)}>
      <span aria-hidden>{shown}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
