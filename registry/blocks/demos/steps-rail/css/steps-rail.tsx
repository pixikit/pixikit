'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import './steps-rail.css';

export type StepsRailArt = 'form' | 'picker' | 'checkout' | 'console';

export type StepsRailStep = {
  title: string;
  description: string;
  /** A built-in drawing by name, or your own content. */
  art?: StepsRailArt | ReactNode;
};

export type StepsRailProps = {
  /** The steps in order. A string is `Title: description` and takes the built-in drawings in turn. */
  steps?: (string | StepsRailStep)[];
  /** The height of each step's drawing, in px. */
  artHeight?: number;
  /** The time between one step lighting and the next, in ms. */
  stepDelay?: number;
  /** The nodes, the rail and the drawings' buttons. */
  accentColor?: string;
  /** Play once on screen, or each time the pointer comes over the rail. */
  playOn?: 'view' | 'hover';
  title?: string;
  description?: string;
  className?: string;
};

const ART_ORDER: StepsRailArt[] = ['form', 'picker', 'checkout', 'console'];

const toStep = (step: string | StepsRailStep, i: number): StepsRailStep => {
  if (typeof step !== 'string') return step;
  const cut = step.indexOf(':');
  return {
    title: (cut < 0 ? step : step.slice(0, cut)).trim(),
    description: cut < 0 ? '' : step.slice(cut + 1).trim(),
    art: ART_ORDER[i % ART_ORDER.length],
  };
};

function FormArt() {
  return (
    <div className="pk-demos-steps-rail__screen">
      <span className="pk-demos-steps-rail__brand">
        <span className="pk-demos-steps-rail__brand-mark" />
        Your app
      </span>
      <b className="pk-demos-steps-rail__heading">Sign in</b>
      <span className="pk-demos-steps-rail__group">
        <span className="pk-demos-steps-rail__label">Name</span>
        <span className="pk-demos-steps-rail__field">Sam Rivera</span>
      </span>
      <span className="pk-demos-steps-rail__group">
        <span className="pk-demos-steps-rail__label">Password</span>
        <span className="pk-demos-steps-rail__field pk-demos-steps-rail__field--secret">••••••••</span>
      </span>
      <span className="pk-demos-steps-rail__button">Continue</span>
    </div>
  );
}

function PickerArt() {
  return (
    <div className="pk-demos-steps-rail__screen">
      <b className="pk-demos-steps-rail__heading">Choose a plan</b>
      <span className="pk-demos-steps-rail__group">
        <span className="pk-demos-steps-rail__label">Workspace</span>
        <span className="pk-demos-steps-rail__field">northwind</span>
      </span>
      <span className="pk-demos-steps-rail__label pk-demos-steps-rail__label--tight">Plan</span>
      <span className="pk-demos-steps-rail__segments">
        <span className="pk-demos-steps-rail__segment">Basic</span>
        <span className="pk-demos-steps-rail__segment pk-demos-steps-rail__segment--on">Pro</span>
        <span className="pk-demos-steps-rail__segment">Team</span>
      </span>
      <span className="pk-demos-steps-rail__label pk-demos-steps-rail__label--tight">Region</span>
      <span className="pk-demos-steps-rail__chips">
        <span className="pk-demos-steps-rail__chip pk-demos-steps-rail__chip--on">Europe</span>
        <span className="pk-demos-steps-rail__chip">Americas</span>
      </span>
    </div>
  );
}

function CheckoutArt() {
  return (
    <div className="pk-demos-steps-rail__screen">
      <span className="pk-demos-steps-rail__row">
        <b className="pk-demos-steps-rail__heading">Pro plan</b>
        <span className="pk-demos-steps-rail__tag">Trial</span>
      </span>
      <span className="pk-demos-steps-rail__due">
        <b className="pk-demos-steps-rail__amount">$0.00</b>
        due today
      </span>
      <span className="pk-demos-steps-rail__group">
        <span className="pk-demos-steps-rail__label">Card</span>
        <span className="pk-demos-steps-rail__field pk-demos-steps-rail__field--secret">
          <svg viewBox="0 0 16 16" className="pk-demos-steps-rail__icon" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
            <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
            <path d="M1.5 6.5h13" />
          </svg>
          •••• •••• •••• ••••
        </span>
      </span>
      <span className="pk-demos-steps-rail__button">Start trial</span>
    </div>
  );
}

function ConsoleArt() {
  return (
    <div className="pk-demos-steps-rail__screen pk-demos-steps-rail__screen--console">
      <span className="pk-demos-steps-rail__url">
        <svg viewBox="0 0 16 16" className="pk-demos-steps-rail__lock" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <rect x="3" y="7" width="10" height="7" rx="1.5" />
          <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
        </svg>
        <span className="pk-demos-steps-rail__url-text">app.example.com/console</span>
      </span>
      <span className="pk-demos-steps-rail__console">
        <span className="pk-demos-steps-rail__side">
          <span className="pk-demos-steps-rail__workspace">
            <span className="pk-demos-steps-rail__workspace-mark" />
            main
          </span>
          <span className="pk-demos-steps-rail__nav pk-demos-steps-rail__nav--on">Overview</span>
          <span className="pk-demos-steps-rail__nav">Users</span>
          <span className="pk-demos-steps-rail__nav">Roles</span>
          <span className="pk-demos-steps-rail__nav">Settings</span>
        </span>
        <span className="pk-demos-steps-rail__main">
          <span className="pk-demos-steps-rail__live">
            <span className="pk-demos-steps-rail__live-dot" />
            Live
          </span>
          <span className="pk-demos-steps-rail__line" />
          <span className="pk-demos-steps-rail__line" />
          <span className="pk-demos-steps-rail__line pk-demos-steps-rail__line--short" />
        </span>
      </span>
    </div>
  );
}

const ARTS: Record<StepsRailArt, () => ReactNode> = {
  form: FormArt,
  picker: PickerArt,
  checkout: CheckoutArt,
  console: ConsoleArt,
};

const isArt = (art: unknown): art is StepsRailArt => typeof art === 'string' && art in ARTS;

export function StepsRail({
  steps: input = [
    'Sign in: One account for every tool.',
    'Choose: Pick a plan and a region.',
    'Pay: Check out in one short step.',
    'Go live: Your console is ready to use.',
  ],
  artHeight = 190,
  stepDelay = 900,
  accentColor = '#7c3aed',
  playOn = 'view',
  title = 'From sign-up to live in four steps',
  description = 'Each step lights up as the one before it finishes.',
  className,
}: StepsRailProps) {
  const rail = useRef<HTMLOListElement>(null);
  const busyUntil = useRef(0);
  const [play, setPlay] = useState(0);
  const [inView, setInView] = useState(true);
  const steps = input.filter((step) => typeof step !== 'string' || step.trim()).map(toStep);
  const cols = steps.length <= 5 ? Math.max(1, steps.length) : 4;
  const total = Math.max(0, steps.length - 1) * stepDelay + 900;

  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = rail.current;
    if (!el) return;
    const viaView = playOn === 'view' || !window.matchMedia('(hover: hover)').matches;
    let played = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && viaView && !played && !isReduced) {
          played = true;
          busyUntil.current = Date.now() + total;
          setPlay((p) => p + 1);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [playOn, total]);

  const replay = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || Date.now() < busyUntil.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    busyUntil.current = Date.now() + total;
    setPlay((p) => p + 1);
  };

  const on = play > 0;

  return (
    <section className={cn('pk-demos-steps-rail', className)}>
      <div
        className="pk-demos-steps-rail__inner"
        style={{ '--pk-accent': accentColor, '--pk-run': inView ? 'running' : 'paused' } as CSSProperties}
      >
        {(title || description) && (
          <div className="pk-demos-steps-rail__header">
            {title && <h2 className="pk-demos-steps-rail__title">{title}</h2>}
            {description && <p className="pk-demos-steps-rail__description">{description}</p>}
          </div>
        )}
        <ol
          ref={rail}
          onPointerEnter={replay}
          className="pk-demos-steps-rail__list"
          style={{ '--pk-cols': cols, '--pk-art-h': `${artHeight}px` } as CSSProperties}
        >
          {steps.map((step, i) => {
            const last = i === steps.length - 1;
            const rowEnd = (i + 1) % cols === 0;
            const hasArt = step.art != null && step.art !== false && step.art !== '';
            const lit = (ms: number): CSSProperties => ({ animationDelay: `${i * stepDelay + ms}ms` });
            return (
              <li
                key={`${i}-${play}`}
                className={cn(
                  'pk-demos-steps-rail__item',
                  on && 'pk-demos-steps-rail__item--on',
                  rowEnd && 'pk-demos-steps-rail__item--row-end',
                )}
              >
                {!last && (
                  <>
                    <span aria-hidden className="pk-demos-steps-rail__track" />
                    <span aria-hidden className="pk-demos-steps-rail__fill" style={lit(300)} />
                  </>
                )}
                <span className="pk-demos-steps-rail__node" style={lit(100)}>
                  {i + 1}
                </span>
                <div
                  className={cn('pk-demos-steps-rail__card', hasArt && 'pk-demos-steps-rail__card--art')}
                  style={lit(100)}
                >
                  {hasArt && (
                    <div aria-hidden className="pk-demos-steps-rail__art" style={lit(100)}>
                      {isArt(step.art) ? ARTS[step.art]() : step.art}
                    </div>
                  )}
                  <div className="pk-demos-steps-rail__words" style={lit(100)}>
                    <h3 className="pk-demos-steps-rail__step-title">{step.title}</h3>
                    {step.description && <p className="pk-demos-steps-rail__step-text">{step.description}</p>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
