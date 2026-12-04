'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import './card-rail.css';

/** One feature card: an optional icon, a title, a line of text and an optional mini screen. */
export type CardRailCard = { title: string; description: string; icon?: ReactNode; screen?: string[] };

export type CardRailProps = {
  /** The heading beside the arrows. Leave empty for none. */
  title?: string;
  /** The line under the heading. Leave empty for none. */
  description?: string;
  /** The cards, left to right. `screen` lines show in a small dark screen at the bottom. */
  cards?: CardRailCard[];
  /** Each card's width in pixels; narrower on small screens. */
  cardWidth?: number;
  /** The icons and the scanline that sweeps a screen on hover. */
  accentColor?: string;
  /** What screen readers call the previous button. */
  prevLabel?: string;
  /** What screen readers call the next button. */
  nextLabel?: string;
  className?: string;
};

const GAP = 16;

const glyph = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {path}
  </svg>
);

const DEFAULT_CARDS: CardRailCard[] = [
  {
    title: 'Scan',
    description: 'Reads every file in your project in about a minute.',
    icon: glyph(<path d="M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3M4 12h16" />),
    screen: ['$ scan ./app', 'reading 312 files', '✓ 4 need a look'],
  },
  {
    title: 'Rank',
    description: 'Puts the one that matters most at the top.',
    icon: glyph(<path d="M5 20V10M12 20V4M19 20v-7" />),
    screen: ['1 fix now', '3 fix soon', '8 can wait'],
  },
  {
    title: 'Fix',
    description: 'Opens the change for you, with the reason written down.',
    icon: glyph(<path d="M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm12-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm0 0c0 6-12 3-12 6" />),
    screen: ['change #42 opened', 'checks passing', 'ready to merge'],
  },
  {
    title: 'Watch',
    description: 'Checks again every day and tells you what changed.',
    icon: glyph(<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />),
    screen: ['daily check 06:00', 'no new issues', 'next run in 24 h'],
  },
  {
    title: 'Report',
    description: 'A one-page summary you can send to anyone.',
    icon: glyph(<path d="M7 3h7l5 5v13H7V3Zm7 0v5h5M10 13h6M10 17h6" />),
    screen: ['report.pdf', '2 pages', 'shared with 3 people'],
  },
];

const chevron = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="pk-features-card-rail__chevron">
    <path d={d} />
  </svg>
);

/** A row of feature cards that snaps as it scrolls, each with a mini screen a scanline sweeps on hover. */
export function CardRail({
  title = 'One tool, every step',
  description = 'Scroll through what it does, from the first look to the last report.',
  cards = DEFAULT_CARDS,
  cardWidth = 280,
  accentColor = '#7c3aed',
  prevLabel = 'Previous',
  nextLabel = 'Next',
  className,
}: CardRailProps) {
  const rail = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const start = el.scrollLeft <= 1;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    setEnds((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', measure);
      ro.disconnect();
    };
  }, [measure, cards.length]);

  const go = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = (card?.offsetWidth ?? cardWidth) + GAP;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * step, behavior: smooth ? 'smooth' : 'auto' });
  };

  return (
    <section
      data-slot="card-rail"
      className={['pk-features-card-rail', className].filter(Boolean).join(' ')}
      style={{ '--cr-accent': accentColor } as CSSProperties}
    >
      <div className="pk-features-card-rail__inner">
        <div className="pk-features-card-rail__top">
          {(title || description) && (
            <div className="pk-features-card-rail__head">
              {title && <h2 className="pk-features-card-rail__title">{title}</h2>}
              {description && (
                <p className="pk-features-card-rail__description">{description}</p>
              )}
            </div>
          )}
          <div className="pk-features-card-rail__arrows">
            <button type="button" aria-label={prevLabel || 'Previous'} disabled={ends.start} onClick={() => go(-1)} className="pk-features-card-rail__button">
              {chevron('M10 3.5 5.5 8l4.5 4.5')}
            </button>
            <button type="button" aria-label={nextLabel || 'Next'} disabled={ends.end} onClick={() => go(1)} className="pk-features-card-rail__button">
              {chevron('M6 3.5 10.5 8 6 12.5')}
            </button>
          </div>
        </div>
        <div
          ref={rail}
          role="region"
          aria-label={title || 'Features'}
          tabIndex={0}
          className="pk-features-card-rail__rail"
        >
          {cards.map((card, i) => (
            <article
              key={`${card.title}-${i}`}
              className="pk-features-card-rail__card"
              style={{ width: `min(${cardWidth}px, 85%)` }}
            >
              {card.icon && (
                <span
                  aria-hidden
                  className="pk-features-card-rail__icon"
                  style={{ color: 'var(--cr-accent)' }}
                >
                  {card.icon}
                </span>
              )}
              <h3 className="pk-features-card-rail__card-title">{card.title}</h3>
              <p className="pk-features-card-rail__card-description">{card.description}</p>
              {card.screen && card.screen.length > 0 && (
                <div className="pk-features-card-rail__screen">
                  {card.screen.map((line, n) => (
                    <div key={`${line}-${n}`} className="pk-features-card-rail__screen-line">
                      {line}
                    </div>
                  ))}
                  <span
                    aria-hidden
                    className="pk-features-card-rail__scan"
                    style={{
                      background: 'linear-gradient(transparent, color-mix(in srgb, var(--cr-accent) 40%, transparent))',
                      borderColor: 'var(--cr-accent)',
                    }}
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
