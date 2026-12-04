'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';
import './product-tour.css';

export type ProductTourTone = 'danger' | 'warning' | 'success' | 'neutral';

export type ProductTourScreen =
  | { type: 'terminal'; lines: string[] }
  | { type: 'list'; rows: { text: string; badge?: string; tone?: ProductTourTone }[] }
  | { type: 'bars'; rows: { label: string; value: number }[]; footer?: string }
  | { type: 'custom'; content: ReactNode };

export type ProductTourStep = {
  label: string;
  description?: string;
  /** How long the step stays while the tour plays, in ms. */
  duration?: number;
  screen: ProductTourScreen;
};

export type ProductTourProps = {
  /** The steps: a tab each. A string is `Label: description`, its screen taken from `screens`. */
  steps?: (string | ProductTourStep)[];
  /** One screen per string step, lines split by `;`. Lines ending `NN%` make bars, lines ending `[Badge]` a list, else terminal lines. */
  screens?: string[];
  /** How long each step stays while the tour plays, in ms; a step's own duration wins. */
  stepDuration?: number;
  /** The least height of the window's screen, in px. */
  screenHeight?: number;
  /** Play the steps one after another once the section is on screen. */
  autoPlay?: boolean;
  /** Start again from the first step after the last one. */
  loop?: boolean;
  /** The words in the window's title bar. */
  windowTitle?: string;
  /** The progress bar, the active tab and the bars. */
  accentColor?: string;
  title?: string;
  description?: string;
  className?: string;
};

const TONE_CYCLE: ProductTourTone[] = ['danger', 'warning', 'neutral', 'success'];

/** Reads a screen written as text: `;` splits lines. */
function parseScreen(text = ''): ProductTourScreen {
  const lines = text.split(';').map((line) => line.trim()).filter(Boolean);
  const bars = lines.map((line) => /^(.*\S)\s+(\d{1,3})%$/.exec(line));
  if (bars.some(Boolean)) {
    const footer = lines.filter((_, i) => !bars[i]).join(' ');
    return {
      type: 'bars',
      rows: bars.flatMap((m) => (m ? [{ label: m[1], value: Number(m[2]) }] : [])),
      ...(footer ? { footer } : {}),
    };
  }
  const badges = lines.map((line) => /^(.*?)\s*\[([^\]]+)\]$/.exec(line));
  if (badges.some(Boolean)) {
    return {
      type: 'list',
      rows: lines.map((line, i) => {
        const m = badges[i];
        return m ? { text: m[1], badge: m[2], tone: TONE_CYCLE[i % TONE_CYCLE.length] } : { text: line };
      }),
    };
  }
  return { type: 'terminal', lines };
}

function toStep(step: string | ProductTourStep, i: number, screens: string[]): ProductTourStep {
  if (typeof step !== 'string') return step;
  const cut = step.indexOf(':');
  const label = (cut > 0 ? step.slice(0, cut) : step).trim();
  const description = cut > 0 ? step.slice(cut + 1).trim() : '';
  return { label, ...(description ? { description } : {}), screen: parseScreen(screens[i]) };
}


const REDUCED = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCED);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const delay = (i: number, base = 0): CSSProperties => ({ animationDelay: `${base + i * 0.3}s` });

const badgeClass = (tone: ProductTourTone = 'neutral') =>
  `pk-demos-product-tour__badge pk-demos-product-tour__badge--${tone}`;

function Screen({ screen }: { screen: ProductTourScreen }) {
  if (screen.type === 'custom') return <div className="pk-demos-product-tour__line">{screen.content}</div>;
  if (screen.type === 'terminal') {
    return (
      <div className="pk-demos-product-tour__terminal">
        {screen.lines.map((text, i) => (
          <p key={i} className="pk-demos-product-tour__line pk-demos-product-tour__text" style={delay(i)}>
            {text.startsWith('$ ') ? (
              <>
                <span className="pk-demos-product-tour__prompt">$</span>
                {text.slice(1)}
              </>
            ) : text.startsWith('✓') ? (
              <span className="pk-demos-product-tour__ok">{text}</span>
            ) : (
              <span className="pk-demos-product-tour__dim">{text}</span>
            )}
          </p>
        ))}
      </div>
    );
  }
  if (screen.type === 'list') {
    return (
      <div className="pk-demos-product-tour__list">
        {screen.rows.map((row, i) => (
          <div key={i} className="pk-demos-product-tour__line pk-demos-product-tour__row" style={delay(i)}>
            <span className="pk-demos-product-tour__row-text">{row.text}</span>
            {row.badge && (
              <span
                className={badgeClass(row.tone)}
                style={delay(i, 0.6)}
              >
                {row.badge}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="pk-demos-product-tour__bars">
      {screen.rows.map((row, i) => {
        const value = Math.max(0, Math.min(100, row.value));
        return (
          <div key={i} className="pk-demos-product-tour__line pk-demos-product-tour__bar-row" style={delay(i)}>
            <div className="pk-demos-product-tour__bar-head">
              <span className="pk-demos-product-tour__row-text">{row.label}</span>
              <span className="pk-demos-product-tour__dim">{value}%</span>
            </div>
            <div className="pk-demos-product-tour__track">
              <span
                className="pk-demos-product-tour__fill"
                style={{ width: `${value}%`, ...delay(i, 0.25) }}
              />
            </div>
          </div>
        );
      })}
      {screen.footer && (
        <p
          className="pk-demos-product-tour__line pk-demos-product-tour__footer"
          style={delay(screen.rows.length, 0.3)}
        >
          {screen.footer}
        </p>
      )}
    </div>
  );
}

export function ProductTour({
  steps: stepsInput = [
    'Connect: Point it at your project.',
    'Review: See what needs you first.',
    'Ship: Roll it out and watch it land.',
  ],
  screens = [
    '$ connect ./my-app; reading the project; found 3 services and 2 workers; ✓ ready',
    'checkout-service [Now]; image-worker [Soon]; search-api [Plan]; docs-site [Fine]',
    'checkout 100%; images 72%; search 46%; ✓ every check passing',
  ],
  stepDuration = 4500,
  screenHeight = 260,
  autoPlay = true,
  loop = true,
  windowTitle = 'my-app',
  accentColor = '#7c3aed',
  title = 'See it work, step by step',
  description = 'Each step plays its own screen. Pick one to take over the tour.',
  className,
}: ProductTourProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [finished, setFinished] = useState(false);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => false);
  const left = useRef(0);
  const leftFor = useRef(-1);
  const seen = useRef(false);

  const steps = stepsInput
    .filter((step) => typeof step !== 'string' || step.trim())
    .map((step, i) => toStep(step, i, screens));
  const count = steps.length;
  const index = Math.min(active, Math.max(0, count - 1));
  const step = steps[index];
  const duration = step?.duration ?? stepDuration;
  const touring = autoPlay && !stopped && !finished && !reduced && count > 1;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        // Replay the first screen the first time it is seen.
        if (entry.isIntersecting && !seen.current) {
          seen.current = true;
          setRun((r) => r + 1);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!touring || !inView || paused) return;
    if (leftFor.current !== run) {
      leftFor.current = run;
      left.current = duration;
    }
    const started = Date.now();
    const timer = window.setTimeout(() => {
      if (index === count - 1 && !loop) {
        setFinished(true);
        return;
      }
      setActive((index + 1) % count);
      setRun((r) => r + 1);
    }, left.current);
    return () => {
      window.clearTimeout(timer);
      left.current = Math.max(0, left.current - (Date.now() - started));
    };
  }, [touring, inView, paused, index, run, duration, count, loop]);

  const show = (next: number) => {
    setActive(next);
    setRun((r) => r + 1);
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const moves: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: count - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = (moves[event.key] + count) % count;
    show(next);
    tabs.current[next]?.focus();
  };

  const hold = (event: PointerEvent) => event.pointerType === 'mouse' && setPaused(true);
  const release = (event: PointerEvent) => event.pointerType === 'mouse' && setPaused(false);
  const blur = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
  };

  const accent = { '--pk-accent': accentColor, '--pk-accent-light': `color-mix(in oklab, ${accentColor} 55%, white)` } as CSSProperties;

  return (
    <section className={cn('pk-demos-product-tour', className)}>
      <div className="pk-demos-product-tour__inner" style={accent}>
        {(title || description) && (
          <div className="pk-demos-product-tour__header">
            {title && <h2 className="pk-demos-product-tour__title">{title}</h2>}
            {description && <p className="pk-demos-product-tour__description">{description}</p>}
          </div>
        )}
        <div
          ref={root}
          className="pk-demos-product-tour__body"
          onPointerDown={() => setStopped(true)}
          onKeyDown={() => setStopped(true)}
          onPointerEnter={hold}
          onPointerLeave={release}
          onFocus={() => setPaused(true)}
          onBlur={blur}
        >
          <div role="tablist" aria-orientation="vertical" className="pk-demos-product-tour__tabs">
            {steps.map((item, i) => {
              const selected = i === index;
              return (
                <button
                  key={i}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${i}`}
                  aria-selected={selected}
                  aria-controls={`${id}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => show(i)}
                  onKeyDown={onTabKey}
                  className={cn(
                    'pk-demos-product-tour__tab',
                    selected && 'pk-demos-product-tour__tab--selected',
                  )}
                >
                  <span className="pk-demos-product-tour__tab-label">{item.label}</span>
                  {item.description && (
                    <span className="pk-demos-product-tour__tab-description">{item.description}</span>
                  )}
                  <span
                    key={selected && touring ? `bar-${run}` : 'bar'}
                    aria-hidden
                    className="pk-demos-product-tour__progress"
                    style={
                      selected && touring
                        ? {
                            animation: `pk-demos-product-tour-bar ${duration}ms linear forwards`,
                            animationPlayState: paused || !inView ? 'paused' : 'running',
                          }
                        : undefined
                    }
                  />
                </button>
              );
            })}
          </div>
          <div
            id={`${id}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`}
            className="pk-demos-product-tour__stage"
          >
            <div className="pk-demos-product-tour__window">
              <div className="pk-demos-product-tour__bar" aria-hidden>
                <i className="pk-demos-product-tour__light" />
                <i className="pk-demos-product-tour__light" />
                <i className="pk-demos-product-tour__light" />
                <span className="pk-demos-product-tour__window-title">{windowTitle}</span>
              </div>
              <div
                key={`${index}-${run}`}
                className="pk-demos-product-tour__screen"
                style={{ minHeight: screenHeight }}
              >
                {step && <Screen screen={step.screen} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
