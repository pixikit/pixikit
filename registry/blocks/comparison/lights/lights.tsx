import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** How far a product covers one row. */
export type ComparisonLightsState = 'yes' | 'partly' | 'no' | 'unknown';

/** One side of the comparison: a name and an optional logo or icon. */
export type ComparisonLightsSide = { name: string; mark?: ReactNode };

/** One row: what is compared, each side's answer, and an optional note under the label. */
export type ComparisonLightsRow = {
  label: string;
  ours: ComparisonLightsState;
  theirs: ComparisonLightsState;
  note?: string;
};

/** The words shown in each kind of light. */
export type ComparisonLightsLabels = { yes: string; partly: string; no: string; unknown: string };

export type ComparisonLightsProps = {
  /** The heading above the comparison. Leave empty for none. */
  title?: string;
  /** The line under the heading. Leave empty for none. */
  description?: string;
  /** Your product, highlighted on the left. */
  ours?: ComparisonLightsSide;
  /** The product you compare against. */
  theirs?: ComparisonLightsSide;
  /** The rows, each with both answers. */
  rows?: ComparisonLightsRow[];
  /** The words for yes, partly, no and unknown. */
  labels?: ComparisonLightsLabels;
  /** The word between the two names. */
  vsLabel?: string;
  /** Your side's highlight and the yes lights. */
  accentColor?: string;
  className?: string;
};

const DEFAULT_ROWS: ComparisonLightsRow[] = [
  { label: 'Unlimited projects', ours: 'yes', theirs: 'partly', note: 'Theirs stops at ten on the free plan.' },
  { label: 'Export all your data', ours: 'yes', theirs: 'no' },
  { label: 'Single sign-on', ours: 'yes', theirs: 'unknown', note: 'Not stated on their site.' },
  { label: 'Prices on the website', ours: 'yes', theirs: 'partly' },
];

// The lights switch on row by row when the block first renders.
const KEYFRAMES =
  '@keyframes pk-comparison-lights-on{from{opacity:0;transform:scale(0.6)}60%{opacity:1;transform:scale(1.06)}to{opacity:1;transform:none}}';

const DEFAULT_LABELS: ComparisonLightsLabels = { yes: 'Yes', partly: 'Partly', no: 'No', unknown: 'Unknown' };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');

function Glyph({ state }: { state: ComparisonLightsState }) {
  if (state === 'unknown') return <span aria-hidden>?</span>;
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="size-3.5">
      {state === 'yes' && <path d="m3.5 8.5 3 3 6-7" strokeLinejoin="round" />}
      {state === 'partly' && (
        <>
          <circle cx="8" cy="8" r="5.5" strokeWidth={1.5} />
          <path d="M8 2.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor" stroke="none" />
        </>
      )}
      {state === 'no' && <path d="M4 8h8" />}
    </svg>
  );
}

function Light({ state, label, side, delay }: { state: ComparisonLightsState; label: string; side: string; delay: number }) {
  return (
    <td role="cell" className="min-w-0 p-0">
      <span className="mb-1 block truncate text-xs text-muted-foreground @xl:hidden">{side}</span>
      <span
        className={cn(
          'flex h-7 items-center justify-center gap-1.5 rounded-lg px-2 font-mono text-xs animate-[pk-comparison-lights-on_450ms_ease-out_both] motion-reduce:animate-none',
          state === 'partly' && 'border border-dashed border-muted-foreground/50 text-muted-foreground',
          (state === 'no' || state === 'unknown') && 'bg-muted text-muted-foreground',
        )}
        style={{
          animationDelay: `${delay}ms`,
          ...(state === 'yes' && {
            background: 'color-mix(in srgb, var(--cl-accent) 14%, transparent)',
            color: 'color-mix(in srgb, var(--cl-accent) 78%, var(--foreground))',
          }),
        }}
      >
        <Glyph state={state} />
        {label}
      </span>
    </td>
  );
}

function Side({ side, ours }: { side: ComparisonLightsSide; ours?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex min-w-0 items-center gap-2.5 rounded-xl border bg-card py-2 pl-2 pr-4 text-base font-semibold tracking-tight',
        !ours && 'border-border',
      )}
      style={
        ours
          ? {
              borderColor: 'var(--cl-accent)',
              boxShadow: '0 0 0 3px color-mix(in srgb, var(--cl-accent) 14%, transparent)',
            }
          : undefined
      }
    >
      <span
        aria-hidden
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-lg border font-mono text-[13px] [&>svg]:size-4',
          ours ? 'border-foreground bg-foreground text-background' : 'border-border bg-muted text-foreground',
        )}
      >
        {side.mark ?? initials(side.name)}
      </span>
      <span className="truncate">{side.name}</span>
    </span>
  );
}

/** A head-to-head header and rows of yes, partly, no and unknown lights. */
export function ComparisonLights({
  title = 'How we compare',
  description = 'What each one does, row by row. Where something is not known, we say so.',
  ours = { name: 'Your product' },
  theirs = { name: 'The other one' },
  rows = DEFAULT_ROWS,
  labels = DEFAULT_LABELS,
  vsLabel = 'vs',
  accentColor = '#7c3aed',
  className,
}: ComparisonLightsProps) {
  return (
    <section
      data-slot="comparison-lights"
      className={cn('w-full py-16 text-foreground sm:py-24', className)}
      style={{ '--cl-accent': accentColor } as CSSProperties}
    >
      <style>{KEYFRAMES}</style>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {(title || description) && (
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            {title && <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>}
            {description && (
              <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground">{description}</p>
            )}
          </div>
        )}
        <div className="@container mx-auto max-w-3xl">
          <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
            <Side side={ours} ours />
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{vsLabel}</span>
            <Side side={theirs} />
          </div>
          <table role="table" className="w-full border-collapse text-sm">
            <thead role="rowgroup" className="hidden @xl:table-header-group">
              <tr role="row" className="grid grid-cols-[minmax(0,1fr)_7.5rem_7.5rem] gap-3 pb-2">
                <td role="cell" className="p-0" />
                <th role="columnheader" scope="col" className="truncate p-0 text-center font-mono text-xs font-normal text-foreground">
                  {ours.name}
                </th>
                <th role="columnheader" scope="col" className="truncate p-0 text-center font-mono text-xs font-normal text-muted-foreground">
                  {theirs.name}
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((row, i) => (
                <tr
                  role="row"
                  key={`${row.label}-${i}`}
                  className="grid grid-cols-2 items-end gap-3 border-t border-border py-3 @xl:grid-cols-[minmax(0,1fr)_7.5rem_7.5rem] @xl:items-center"
                >
                  <th role="rowheader" scope="row" className="col-span-2 p-0 text-left font-normal @xl:col-span-1">
                    <span className="block font-medium">{row.label}</span>
                    {row.note && <span className="mt-0.5 block text-xs text-muted-foreground">{row.note}</span>}
                  </th>
                  <Light state={row.ours} label={labels[row.ours]} side={ours.name} delay={200 + i * 120} />
                  <Light state={row.theirs} label={labels[row.theirs]} side={theirs.name} delay={260 + i * 120} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
