'use client';

import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useMotionLevel, type MotionSetting } from '@/components/effects/motion';

export type RotatingWordsProps = {
  /** Two or more; the first shows until the page is interactive and whenever motion is off. */
  words: readonly string[];
  /** Milliseconds each word stays. */
  interval?: number;
  animate?: MotionSetting;
  className?: string;
};

/**
 * One word in a line that changes in place: "Websites for clinics / mines /
 * bakeries". Every word sits in the same cell, so the line keeps the width
 * of the longest and nothing around it shifts. Screen readers hear the list.
 */
export function RotatingWords({ words, interval = 2400, animate, className }: RotatingWordsProps) {
  const level = useMotionLevel(animate);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (level === 'off' || words.length < 2) {
      setCurrent(0);
      return;
    }
    const timer = setInterval(
      () => setCurrent((value) => (value + 1) % words.length),
      level === 'subtle' ? interval * 1.5 : interval,
    );
    return () => clearInterval(timer);
  }, [level, words.length, interval]);

  return (
    <span data-slot="rotating-words" className={cn('relative inline-grid', className)}>
      <span className="sr-only">{words.join(', ')}</span>
      {words.map((word, index) => (
        <span
          key={word}
          aria-hidden
          className={cn(
            'col-start-1 row-start-1 transition-[opacity,transform,filter] duration-500 ease-out motion-reduce:transition-none',
            index === current
              ? 'opacity-100'
              : cn(
                  'opacity-0',
                  level === 'full' &&
                    (index < current ? '-translate-y-2 blur-sm' : 'translate-y-2 blur-sm'),
                ),
          )}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
