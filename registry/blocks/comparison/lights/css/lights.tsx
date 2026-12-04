import type { CSSProperties, ReactNode } from 'react';
import './lights.css';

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
    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="pk-comparison-lights__glyph">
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
    <td role="cell" className="pk-comparison-lights__cell">
      <span className="pk-comparison-lights__side-name">{side}</span>
      <span
        className={`pk-comparison-lights__light pk-comparison-lights__light--${state}`}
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
      className={ours ? 'pk-comparison-lights__side pk-comparison-lights__side--ours' : 'pk-comparison-lights__side'}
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
        className={ours ? 'pk-comparison-lights__mark pk-comparison-lights__mark--ours' : 'pk-comparison-lights__mark'}
      >
        {side.mark ?? initials(side.name)}
      </span>
      <span className="pk-comparison-lights__name">{side.name}</span>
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
      className={['pk-comparison-lights', className].filter(Boolean).join(' ')}
      style={{ '--cl-accent': accentColor } as CSSProperties}
    >
      <div className="pk-comparison-lights__inner">
        {(title || description) && (
          <div className="pk-comparison-lights__head">
            {title && <h2 className="pk-comparison-lights__title">{title}</h2>}
            {description && (
              <p className="pk-comparison-lights__description">{description}</p>
            )}
          </div>
        )}
        <div className="pk-comparison-lights__body">
          <div className="pk-comparison-lights__versus">
            <Side side={ours} ours />
            <span className="pk-comparison-lights__vs">{vsLabel}</span>
            <Side side={theirs} />
          </div>
          <table role="table" className="pk-comparison-lights__table">
            <thead role="rowgroup" className="pk-comparison-lights__thead">
              <tr role="row" className="pk-comparison-lights__head-row">
                <td role="cell" className="pk-comparison-lights__corner" />
                <th role="columnheader" scope="col" className="pk-comparison-lights__col pk-comparison-lights__col--ours">
                  {ours.name}
                </th>
                <th role="columnheader" scope="col" className="pk-comparison-lights__col">
                  {theirs.name}
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((row, i) => (
                <tr
                  role="row"
                  key={`${row.label}-${i}`}
                  className="pk-comparison-lights__row"
                >
                  <th role="rowheader" scope="row" className="pk-comparison-lights__label">
                    <span className="pk-comparison-lights__label-text">{row.label}</span>
                    {row.note && <span className="pk-comparison-lights__note">{row.note}</span>}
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
