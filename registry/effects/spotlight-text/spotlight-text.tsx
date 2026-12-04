'use client';

import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';

export type SpotlightTextProps = {
  /** The words drawn in outline. */
  text?: string;
  /** How far the spotlight reaches from the pointer, in pixels. */
  radius?: number;
  /** The outline of the letters. */
  strokeColor?: string;
  /** The ink the spotlight reveals. `currentColor` follows the text colour. */
  fillColor?: string;
  /** The letters' size: a number in pixels or any CSS length. It shrinks to fit a narrower container. */
  fontSize?: number | string;
  /** Any CSS font-family; `inherit` keeps the page font. */
  fontFamily?: string;
  /** The letters' weight, 100 to 900. */
  fontWeight?: number;
  /** The letters rise into place as the text scrolls into view. */
  riseOnScroll?: boolean;
  className?: string;
};

/** Outlined text that fills with ink under a spotlight that follows the pointer. */
export function SpotlightText({
  text: textProp = 'Spotlight',
  radius = 160,
  strokeColor = 'var(--muted-foreground)',
  fillColor = 'currentColor',
  fontSize = 160,
  fontFamily = 'inherit',
  fontWeight = 700,
  riseOnScroll = false,
  className,
}: SpotlightTextProps) {
  const text = textProp || 'Spotlight';
  const root = useRef<HTMLDivElement>(null);
  const rise = useRef<HTMLSpanElement>(null);
  const outline = useRef<HTMLSpanElement>(null);
  const ink = useRef<HTMLSpanElement>(null);

  // The spot rides CSS variables, so following the pointer never re-renders.
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = ink.current?.getBoundingClientRect();
    if (!box || !root.current) return;
    root.current.style.setProperty('--spot-x', `${event.clientX - box.left}px`);
    root.current.style.setProperty('--spot-y', `${event.clientY - box.top}px`);
  };
  const lit = (on: boolean) => root.current?.style.setProperty('--spot-on', on ? '1' : '0');

  // Shrinks the letters when the line is wider than the container.
  useEffect(() => {
    const box = root.current;
    const line = outline.current;
    if (!box || !line) return;
    let live = true;
    const fit = () => {
      box.style.setProperty('--pk-spotlight-text-fit', '1');
      const natural = line.scrollWidth;
      const room = box.clientWidth;
      const k = natural > room && natural > 0 ? room / natural : 1;
      box.style.setProperty('--pk-spotlight-text-fit', k.toFixed(4));
    };
    fit();
    document.fonts?.ready.then(() => live && fit());
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [text, fontSize, fontFamily, fontWeight]);

  useEffect(() => {
    const box = root.current;
    const el = rise.current;
    if (!riseOnScroll || !box || !el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    // From the moment the top edge enters the viewport until it is a quarter of the viewport up.
    const update = () => {
      frame = 0;
      const top = box.getBoundingClientRect().top;
      const vh = window.innerHeight || 1;
      const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.25)));
      el.style.transform = `translateY(${((1 - p) * 30).toFixed(2)}%)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const listen = (on: boolean) => {
      if (on) {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
      } else {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      listen(entry.isIntersecting);
      if (entry.isIntersecting) onScroll();
    });
    update();
    io.observe(box);
    return () => {
      io.disconnect();
      listen(false);
      cancelAnimationFrame(frame);
      el.style.transform = '';
    };
  }, [riseOnScroll]);

  const mask = `radial-gradient(circle ${radius}px at var(--spot-x, 50%) var(--spot-y, 50%), #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 75%)`;

  return (
    <div
      ref={root}
      data-slot="spotlight-text"
      onPointerMove={move}
      onPointerEnter={() => lit(true)}
      onPointerLeave={() => lit(false)}
      className={cn(
        'relative w-full overflow-hidden select-none text-[length:calc(var(--pk-spotlight-text-size)*var(--pk-spotlight-text-fit,1))]',
        className,
      )}
      style={
        {
          '--pk-spotlight-text-size': typeof fontSize === 'number' ? `${fontSize}px` : fontSize || '160px',
          fontFamily: fontFamily && fontFamily !== 'inherit' ? fontFamily : undefined,
        } as CSSProperties
      }
    >
      <span
        ref={rise}
        className="relative block whitespace-nowrap text-center leading-[1.1] tracking-[-0.03em] will-change-transform"
        style={{ fontWeight }}
      >
        <span ref={outline} className="block" style={{ color: 'transparent', WebkitTextStroke: `1px ${strokeColor}` }}>
          {text}
        </span>
        <span
          ref={ink}
          aria-hidden
          className="absolute inset-0 block transition-opacity duration-300 ease-out [@media(hover:none)]:hidden"
          style={
            {
              color: fillColor,
              WebkitTextStroke: `1px ${fillColor}`,
              opacity: 'var(--spot-on, 0)',
              WebkitMaskImage: mask,
              maskImage: mask,
            } as CSSProperties
          }
        >
          {text}
        </span>
      </span>
    </div>
  );
}
