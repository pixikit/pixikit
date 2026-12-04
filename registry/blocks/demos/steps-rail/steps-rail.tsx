'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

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

const KEYFRAMES = `@keyframes pk-demos-steps-rail-node{50%{transform:scale(1.18)}to{transform:none;background:var(--pk-accent);border-color:var(--pk-accent);color:#fff;box-shadow:0 0 16px -2px color-mix(in oklab,var(--pk-accent) 70%,transparent)}}
@keyframes pk-demos-steps-rail-rail{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes pk-demos-steps-rail-rail-v{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes pk-demos-steps-rail-card{to{transform:none}}
@keyframes pk-demos-steps-rail-fade{to{opacity:1}}
@keyframes pk-demos-steps-rail-live{50%{opacity:.35}}`;

const screen =
  'flex w-full max-w-[240px] flex-col gap-1.5 rounded-[10px] border border-border bg-card p-2.5 text-left text-[11px] leading-tight text-foreground';
const label = 'text-[9px] text-muted-foreground';
const field =
  'flex h-5 items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-[5px] border border-border bg-background px-[7px] font-mono text-[10px]';
const button =
  'mt-0.5 rounded-[5px] bg-[var(--pk-accent)] py-1 text-center text-[10.5px] font-semibold text-white';
const run = { animationPlayState: 'var(--pk-run, running)' } as CSSProperties;

function FormArt() {
  return (
    <div className={screen}>
      <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <span className="size-3 rounded-[4px] bg-[var(--pk-accent)]" />
        Your app
      </span>
      <b className="text-[12.5px] font-semibold tracking-tight">Sign in</b>
      <span className="flex flex-col gap-[3px]">
        <span className={label}>Name</span>
        <span className={field}>Sam Rivera</span>
      </span>
      <span className="flex flex-col gap-[3px]">
        <span className={label}>Password</span>
        <span className={cn(field, 'tracking-[1px] text-muted-foreground')}>••••••••</span>
      </span>
      <span className={button}>Continue</span>
    </div>
  );
}

function PickerArt() {
  const segment = 'flex-1 rounded-[4px] py-[3px] text-center text-[9.5px] whitespace-nowrap';
  const on = 'bg-[color-mix(in_oklab,var(--pk-accent)_14%,var(--background))] font-semibold text-[var(--pk-accent)] shadow-[inset_0_0_0_1px_var(--pk-accent)]';
  return (
    <div className={screen}>
      <b className="text-[12.5px] font-semibold tracking-tight">Choose a plan</b>
      <span className="flex flex-col gap-[3px]">
        <span className={label}>Workspace</span>
        <span className={field}>northwind</span>
      </span>
      <span className={cn(label, '-mb-[3px]')}>Plan</span>
      <span className="flex gap-0.5 rounded-md border border-border bg-background p-0.5 text-muted-foreground">
        <span className={segment}>Basic</span>
        <span className={cn(segment, on)}>Pro</span>
        <span className={segment}>Team</span>
      </span>
      <span className={cn(label, '-mb-[3px]')}>Region</span>
      <span className="flex gap-[5px] text-muted-foreground">
        <span className="rounded-md border border-[var(--pk-accent)] px-[11px] py-[3px] text-[9.5px] font-semibold text-[var(--pk-accent)]">
          Europe
        </span>
        <span className="rounded-md border border-border px-[11px] py-[3px] text-[9.5px]">Americas</span>
      </span>
    </div>
  );
}

function CheckoutArt() {
  return (
    <div className={screen}>
      <span className="flex items-center justify-between gap-1.5">
        <b className="text-[12.5px] font-semibold tracking-tight">Pro plan</b>
        <span className="whitespace-nowrap rounded-md bg-[color-mix(in_oklab,var(--pk-accent)_14%,var(--card))] px-[7px] py-0.5 text-[9px] font-semibold text-[var(--pk-accent)]">
          Trial
        </span>
      </span>
      <span className="text-[10px] text-muted-foreground">
        <b className="mr-[3px] text-lg font-semibold tracking-tight text-foreground">$0.00</b>
        due today
      </span>
      <span className="flex flex-col gap-[3px]">
        <span className={label}>Card</span>
        <span className={cn(field, 'tracking-[1px] text-muted-foreground')}>
          <svg viewBox="0 0 16 16" className="size-[11px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
            <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
            <path d="M1.5 6.5h13" />
          </svg>
          •••• •••• •••• ••••
        </span>
      </span>
      <span className={button}>Start trial</span>
    </div>
  );
}

function ConsoleArt() {
  const item = 'rounded-[4px] px-[5px] py-0.5 text-[9.5px]';
  return (
    <div className={cn(screen, 'gap-0 overflow-hidden p-0')}>
      <span className="flex items-center gap-[5px] border-b border-border bg-[color-mix(in_oklab,var(--muted)_50%,var(--card))] px-2 py-1.5 font-mono text-[8.5px] text-muted-foreground">
        <svg viewBox="0 0 16 16" className="size-2.5 shrink-0 text-[#16a34a]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <rect x="3" y="7" width="10" height="7" rx="1.5" />
          <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
        </svg>
        <span className="min-w-0 truncate">app.example.com/console</span>
      </span>
      <span className="grid min-h-[118px] grid-cols-[78px_minmax(0,1fr)]">
        <span className="flex flex-col gap-0.5 border-r border-border px-1.5 py-2 text-muted-foreground">
          <span className="mb-1 flex items-center gap-[5px] rounded-[5px] border border-border px-[5px] py-[3px] text-[10.5px] font-semibold text-foreground">
            <span className="size-2.5 rounded-[3px] bg-[var(--pk-accent)]" />
            main
          </span>
          <span className={cn(item, 'bg-[color-mix(in_oklab,var(--pk-accent)_14%,var(--card))] text-[var(--pk-accent)]')}>
            Overview
          </span>
          <span className={item}>Users</span>
          <span className={item}>Roles</span>
          <span className={item}>Settings</span>
        </span>
        <span className="flex flex-col gap-[7px] p-2">
          <span className="mb-[3px] inline-flex items-center gap-[5px] self-start rounded-full border border-[#16a34a]/40 bg-[color-mix(in_oklab,#16a34a_10%,var(--card))] py-0.5 pl-1.5 pr-2 text-[9.5px] font-semibold text-[#16a34a]">
            <span
              className="size-1.5 rounded-full bg-[#16a34a] animate-[pk-demos-steps-rail-live_1.6s_ease-in-out_infinite] motion-reduce:animate-none"
              style={run}
            />
            Live
          </span>
          <span className="block h-[7px] rounded-[3px] bg-muted" />
          <span className="block h-[7px] rounded-[3px] bg-muted" />
          <span className="block h-[7px] w-3/5 rounded-[3px] bg-muted" />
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
    <section className={cn('w-full px-4 py-16 text-foreground sm:px-6 sm:py-24', className)}>
      <style href="pk-demos-steps-rail" precedence="default">
        {KEYFRAMES}
      </style>
      <div
        className="mx-auto w-full max-w-6xl @container"
        style={{ '--pk-accent': accentColor, '--pk-run': inView ? 'running' : 'paused' } as CSSProperties}
      >
        {(title || description) && (
          <div className="mx-auto max-w-2xl text-center">
            {title && <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>}
            {description && (
              <p className="mt-4 text-pretty text-base text-muted-foreground sm:text-lg">{description}</p>
            )}
          </div>
        )}
        <ol
          ref={rail}
          onPointerEnter={replay}
          className="m-0 mt-10 grid list-none gap-4 p-0 [--pk-dot:32px] sm:mt-14 @xl:[--pk-dot:36px] @4xl:grid-cols-[repeat(var(--pk-cols),minmax(0,1fr))]"
          style={{ '--pk-cols': cols, '--pk-art-h': `${artHeight}px` } as CSSProperties}
        >
          {steps.map((step, i) => {
            const last = i === steps.length - 1;
            const rowEnd = (i + 1) % cols === 0;
            const hasArt = step.art != null && step.art !== false && step.art !== '';
            const lit = (ms: number): CSSProperties => ({ animationDelay: `${i * stepDelay + ms}ms` });
            const fade = cn('opacity-40 motion-reduce:opacity-100', on && 'animate-[pk-demos-steps-rail-fade_0.5s_both]');
            return (
              <li
                key={`${i}-${play}`}
                className="relative grid min-w-0 grid-cols-[var(--pk-dot)_minmax(0,1fr)] items-start gap-x-3 @xl:gap-x-3.5 @4xl:flex @4xl:flex-col @4xl:gap-3.5"
              >
                {!last && (
                  <>
                    <span
                      aria-hidden
                      className={cn(
                        'absolute left-[calc(var(--pk-dot)/2_-_1px)] top-[calc(var(--pk-dot)/2)] h-[calc(100%_+_1rem)] w-0.5 rounded-full bg-border @4xl:left-1/2 @4xl:top-[calc(var(--pk-dot)/2_-_1px)] @4xl:h-0.5 @4xl:w-[calc(100%_+_1rem)]',
                        rowEnd && '@4xl:hidden',
                      )}
                    />
                    <span
                      aria-hidden
                      className={cn(
                        'absolute left-[calc(var(--pk-dot)/2_-_1px)] top-[calc(var(--pk-dot)/2)] h-[calc(100%_+_1rem)] w-0.5 origin-top rounded-full bg-[var(--pk-accent)] [transform:scaleY(0)] motion-reduce:[transform:none] @4xl:left-1/2 @4xl:top-[calc(var(--pk-dot)/2_-_1px)] @4xl:h-0.5 @4xl:w-[calc(100%_+_1rem)] @4xl:origin-left @4xl:[transform:scaleX(0)] @4xl:motion-reduce:[transform:none]',
                        rowEnd && '@4xl:hidden',
                        on &&
                          'animate-[pk-demos-steps-rail-rail-v_0.7s_ease-in-out_both] @4xl:animate-[pk-demos-steps-rail-rail_0.7s_ease-in-out_both]',
                      )}
                      style={lit(300)}
                    />
                  </>
                )}
                <span
                  className={cn(
                    'relative z-[1] grid size-[var(--pk-dot)] place-items-center self-start rounded-full border-[1.5px] border-border bg-card font-mono text-[13px] font-semibold text-muted-foreground motion-reduce:border-[var(--pk-accent)] motion-reduce:bg-[var(--pk-accent)] motion-reduce:text-white @4xl:self-center',
                    on && 'animate-[pk-demos-steps-rail-node_0.5s_both]',
                  )}
                  style={lit(100)}
                >
                  {i + 1}
                </span>
                <div
                  className={cn(
                    'flex min-w-0 flex-1 flex-col gap-3.5 rounded-2xl border border-border bg-card p-2.5 pb-[18px] [transform:translateY(6px)] motion-reduce:[transform:none] @xl:gap-5 @xl:p-3 @4xl:gap-3.5 @4xl:p-3 @4xl:pb-5',
                    hasArt && '@xl:grid @xl:grid-cols-[minmax(0,260px)_minmax(0,1fr)] @xl:items-center @4xl:flex @4xl:items-stretch',
                    on && 'animate-[pk-demos-steps-rail-card_0.5s_both]',
                  )}
                  style={lit(100)}
                >
                  {hasArt && (
                    <div
                      aria-hidden
                      className={cn(
                        'flex h-[var(--pk-art-h)] items-center justify-center overflow-hidden rounded-[11px] border border-border bg-background p-2.5',
                        fade,
                      )}
                      style={lit(100)}
                    >
                      {isArt(step.art) ? ARTS[step.art]() : step.art}
                    </div>
                  )}
                  <div className={cn('flex flex-col gap-1.5 px-1.5 @xl:px-0 @xl:pr-2 @4xl:px-2', fade)} style={lit(100)}>
                    <h3 className="m-0 text-[17px] font-semibold tracking-tight">{step.title}</h3>
                    {step.description && <p className="m-0 text-sm text-muted-foreground">{step.description}</p>}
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
