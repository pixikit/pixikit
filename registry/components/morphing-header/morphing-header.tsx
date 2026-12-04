'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { cn } from '@/lib/utils';

export type MorphingHeaderProps = {
  /** How far to scroll, in pixels, before the bar becomes a pill. */
  threshold?: number;
  /** Holds the bar as a pill (true) or a full-width bar (false) whatever the scroll; leave unset to follow the scroll. */
  morphed?: boolean;
  /** The pill's largest width in pixels; it never grows past its container. */
  maxWidth?: number;
  /** The bar's height in pixels; the pill is 8px shorter. */
  height?: number;
  /** The text size in pixels. */
  fontSize?: number;
  /** The pill's corner radius in pixels. */
  radius?: number;
  /** How much the pill blurs what scrolls under it, in pixels. */
  blur?: number;
  /** The gap above the pill, in pixels. */
  offset?: number;
  /** What scrolls: a ref, or a selector matched first among the header's ancestors. Defaults to the window. */
  scrollTarget?: RefObject<HTMLElement | null> | string;
  /** The name at the start of the built-in content; empty hides it. */
  brand?: string;
  /** The link labels of the built-in content. */
  links?: string[];
  /** The button label of the built-in content; empty hides it. */
  cta?: string;
  className?: string;
  /** The bar's content: logo, links, actions. Replaces the built-in brand, links and button. */
  children?: ReactNode;
};

const slug = (text: string) => `#${text.trim().toLowerCase().replace(/\s+/g, '-')}`;

/** A sticky header: a full-width transparent bar at the top that becomes a floating pill once the page scrolls. */
export function MorphingHeader({
  threshold = 24,
  morphed,
  maxWidth = 560,
  height = 60,
  fontSize = 15,
  radius = 14,
  blur = 12,
  offset = 10,
  scrollTarget,
  brand = 'Lumen',
  links = ['Docs', 'Pricing', 'Blog'],
  cta = 'Get started',
  className,
  children,
}: MorphingHeaderProps) {
  const ref = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const floating = morphed ?? scrolled;

  useEffect(() => {
    const header = ref.current;
    if (!header || morphed !== undefined) return;
    const target =
      typeof scrollTarget === 'string'
        ? (header.closest<HTMLElement>(scrollTarget) ?? document.querySelector<HTMLElement>(scrollTarget))
        : (scrollTarget?.current ?? null);
    const read = () => setScrolled((target ? target.scrollTop : window.scrollY) > threshold);
    read();
    const source: HTMLElement | Window = target ?? window;
    source.addEventListener('scroll', read, { passive: true });
    return () => source.removeEventListener('scroll', read);
  }, [scrollTarget, threshold, morphed]);

  const labels = links.map((link) => link.trim()).filter(Boolean);
  const content = children ?? (
    <>
      {brand.trim() && <span className="shrink-0 font-semibold whitespace-nowrap">{brand}</span>}
      <nav className="ms-auto hidden h-[1.5em] min-w-0 leading-[1.5em] flex-1 flex-wrap justify-end gap-x-[1.4em] overflow-hidden text-muted-foreground @md:flex">
        {labels.map((label, i) => (
          <a key={i} href={slug(label)} className="whitespace-nowrap transition-colors hover:text-foreground">
            {label}
          </a>
        ))}
      </nav>
      {cta.trim() && (
        <a
          href={slug(cta)}
          className="ms-auto inline-flex h-[2.2em] shrink-0 items-center rounded-lg bg-foreground px-[0.9em] font-medium whitespace-nowrap text-background @md:ms-0"
        >
          {cta}
        </a>
      )}
    </>
  );

  return (
    <header
      ref={ref}
      data-slot="morphing-header"
      data-floating={floating ? '' : undefined}
      className={cn('@container sticky top-0 z-40 w-full px-2 text-[length:var(--mh-font)]', className)}
      style={
        {
          '--mh-max': `${maxWidth}px`,
          '--mh-height': `${height}px`,
          '--mh-font': `${fontSize}px`,
        } as CSSProperties
      }
    >
      <div
        className={cn(
          'mx-auto flex items-center gap-[1.5em] border px-[1.1em] transition-[max-width,height,margin,border-radius,background-color,border-color,backdrop-filter] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none',
          floating
            ? 'h-[calc(var(--mh-height)_-_8px)] max-w-[var(--mh-max)] border-border bg-background/85'
            : 'h-[var(--mh-height)] max-w-full border-transparent bg-transparent',
        )}
        style={{
          marginTop: floating ? offset : 0,
          borderRadius: floating ? radius : 0,
          backdropFilter: `blur(${floating ? blur : 0}px)`,
          WebkitBackdropFilter: `blur(${floating ? blur : 0}px)`,
        }}
      >
        {content}
      </div>
    </header>
  );
}
