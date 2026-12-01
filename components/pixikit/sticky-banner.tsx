'use client';

import { useLayoutEffect, useRef, type ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Stacks every banner on the page under the one before it and tells the rest
 * of the page how much room they take, as `--sticky-top` on the root element.
 * The app shell, the auth layout and the toaster start below that line.
 */
function sync() {
  let top = 0;
  for (const banner of document.querySelectorAll<HTMLElement>('[data-sticky-banner]')) {
    banner.style.top = `${top}px`;
    top += banner.offsetHeight;
  }
  document.documentElement.style.setProperty('--sticky-top', `${top}px`);
}

/**
 * A strip that stays at the top of the window on every page: a demo notice,
 * an impersonation warning, a maintenance message. Any number can show at
 * once; they stack in document order.
 */
export function StickyBanner({ className, ...props }: ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(element);
    return () => {
      observer.disconnect();
      // The element leaves the page after this runs.
      requestAnimationFrame(sync);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-slot="sticky-banner"
      data-sticky-banner=""
      className={cn('sticky top-0 z-50 w-full', className)}
      {...props}
    />
  );
}
