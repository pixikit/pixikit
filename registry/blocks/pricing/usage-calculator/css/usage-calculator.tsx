'use client';

import { useId, useMemo, useState, type CSSProperties } from 'react';
import './usage-calculator.css';

/** One price band: every unit up to `upTo` (null for no limit) costs `unitPrice`. */
export type UsageCalculatorTier = { upTo: number | null; unitPrice: number };

/** One thing the buyer sets with a slider, priced in graduated bands. */
export type UsageCalculatorMeter = {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
  tiers: UsageCalculatorTier[];
};

/** The words the block shows besides the meters. */
export type UsageCalculatorLabels = { total: string; base: string; free: string; each: string };

export type UsageCalculatorProps = {
  /** The heading above the calculator. Leave empty for none. */
  title?: string;
  /** The line under the heading. Leave empty for none. */
  description?: string;
  /** The sliders, each with its own graduated price bands. */
  meters?: UsageCalculatorMeter[];
  /** An ISO currency code, e.g. `USD` or `EUR`. */
  currency?: string;
  /** How numbers and prices are written, e.g. `en-US` or `de-DE`. */
  locale?: string;
  /** The period the total is for, shown after it. */
  period?: string;
  /** A flat amount added to every total. */
  baseFee?: number;
  /** A line under the total. */
  note?: string;
  /** The button under the total. */
  cta?: { label: string; href: string };
  /** The words for the total, the base fee, a free band and a unit price. */
  labels?: UsageCalculatorLabels;
  /** The active band on each slider and the thumbs. */
  accentColor?: string;
  className?: string;
};

const DEFAULT_METERS: UsageCalculatorMeter[] = [
  {
    id: 'seats',
    label: 'Team members',
    min: 1,
    max: 50,
    step: 1,
    defaultValue: 8,
    tiers: [
      { upTo: 3, unitPrice: 0 },
      { upTo: 20, unitPrice: 8 },
      { upTo: null, unitPrice: 6 },
    ],
  },
  {
    id: 'storage',
    label: 'Storage',
    min: 0,
    max: 500,
    step: 10,
    defaultValue: 60,
    unit: 'GB',
    tiers: [
      { upTo: 20, unitPrice: 0 },
      { upTo: null, unitPrice: 0.1 },
    ],
  },
  {
    id: 'runs',
    label: 'Automation runs',
    min: 0,
    max: 50000,
    step: 1000,
    defaultValue: 12000,
    tiers: [
      { upTo: 5000, unitPrice: 0 },
      { upTo: 25000, unitPrice: 0.002 },
      { upTo: null, unitPrice: 0.001 },
    ],
  },
];

const DEFAULT_LABELS: UsageCalculatorLabels = { total: 'Estimated total', base: 'Base fee', free: 'Free', each: 'each' };

/** What `value` units cost when each band has its own price. */
function graduated(value: number, tiers: UsageCalculatorTier[]) {
  let cost = 0;
  let from = 0;
  for (const tier of tiers) {
    const to = tier.upTo ?? Number.POSITIVE_INFINITY;
    if (value > from) cost += (Math.min(value, to) - from) * tier.unitPrice;
    if (value <= to) break;
    from = to;
  }
  return cost;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** A number whose digits roll to their new value. */
function Roll({ text }: { text: string }) {
  const chars = text.split('');
  return (
    <span aria-hidden className="pk-pricing-usage-calculator__roll">
      {chars.map((char, i) => {
        const key = chars.length - i;
        if (!/[0-9]/.test(char)) {
          return (
            <span key={`c${key}`} className="pk-pricing-usage-calculator__char">
              {char}
            </span>
          );
        }
        return (
          <span key={`d${key}`} className="pk-pricing-usage-calculator__digit">
            <span className="pk-pricing-usage-calculator__digit-size">0</span>
            <span
              className="pk-pricing-usage-calculator__reel"
              style={{ transform: `translateY(${-Number(char)}em)` }}
            >
              {'0123456789'.split('').map((d) => (
                <span key={d} className="pk-pricing-usage-calculator__reel-digit">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** A range input over a track split into the meter's price bands. */
function BandSlider({
  meter,
  value,
  onChange,
  money,
  number,
  labels,
}: {
  meter: UsageCalculatorMeter;
  value: number;
  onChange: (value: number) => void;
  money: (v: number) => string;
  number: (v: number) => string;
  labels: UsageCalculatorLabels;
}) {
  const id = useId();
  const span = Math.max(meter.max - meter.min, 1e-9);
  const pct = ((value - meter.min) / span) * 100;
  const bands = useMemo(() => {
    let from = meter.min;
    const out: { tier: UsageCalculatorTier; from: number; to: number; start: number }[] = [];
    let start = 0;
    for (const tier of meter.tiers) {
      const to = Math.min(tier.upTo ?? meter.max, meter.max);
      if (to > from) out.push({ tier, from, to, start });
      if (tier.upTo !== null) start = tier.upTo;
      from = Math.max(from, to);
      if (from >= meter.max) break;
    }
    return out;
  }, [meter]);
  const active = bands.findIndex((b) => value <= b.to);
  const unit = meter.unit ? ` ${meter.unit}` : '';

  return (
    <div>
      <div className="pk-pricing-usage-calculator__meter-head">
        <label htmlFor={id} className="pk-pricing-usage-calculator__meter-label">
          {meter.label}
        </label>
        <output htmlFor={id} className="pk-pricing-usage-calculator__meter-value">
          {number(value)}
          {unit}
        </output>
      </div>
      <div className="pk-pricing-usage-calculator__slider">
        <div className="pk-pricing-usage-calculator__bands">
          {bands.map((band, i) => {
            const filled = clamp(((value - band.from) / Math.max(band.to - band.from, 1e-9)) * 100, 0, 100);
            return (
              <div
                key={`${band.from}-${band.to}`}
                className="pk-pricing-usage-calculator__band"
                style={{ flexGrow: band.to - band.from, flexBasis: 0 }}
              >
                <div
                  className={i === active ? 'pk-pricing-usage-calculator__fill' : 'pk-pricing-usage-calculator__fill pk-pricing-usage-calculator__fill--done'}
                  style={{ width: `${filled}%`, background: i === active ? 'var(--uc-accent)' : undefined }}
                />
              </div>
            );
          })}
        </div>
        <input
          id={id}
          type="range"
          min={meter.min}
          max={meter.max}
          step={meter.step}
          value={value}
          aria-valuetext={`${number(value)}${unit}`}
          onChange={(event) => onChange(Number(event.target.value))}
          className="pk-pricing-usage-calculator__range"
        />
        <span
          aria-hidden
          className="pk-pricing-usage-calculator__thumb"
          style={{ left: `${pct}%`, borderColor: 'var(--uc-accent)' }}
        />
      </div>
      <ol className="pk-pricing-usage-calculator__legend">
        {bands.map((band, i) => {
          const range =
            i === 0 && band.tier.upTo !== null
              ? `≤ ${number(band.tier.upTo)}`
              : band.tier.upTo === null
                ? `${number(band.start)}+`
                : `${number(band.start)}–${number(band.tier.upTo)}`;
          const price = band.tier.unitPrice === 0 ? labels.free : `${money(band.tier.unitPrice)} ${labels.each}`;
          return (
            <li key={`${band.from}-${band.to}`} className={i === active ? 'pk-pricing-usage-calculator__tier pk-pricing-usage-calculator__tier--active' : 'pk-pricing-usage-calculator__tier'}>
              {range} · {price}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Sliders on one side, a live total on the other, for anything priced by usage. */
export function UsageCalculator({
  title = 'Pay for what you use',
  description = 'Move the sliders to match your team. The total updates as you go.',
  meters = DEFAULT_METERS,
  currency = 'USD',
  locale = 'en-US',
  period = 'month',
  baseFee = 9,
  note = 'Prices before tax.',
  cta = { label: 'Get started', href: '#' },
  labels = DEFAULT_LABELS,
  accentColor = '#7c3aed',
  className,
}: UsageCalculatorProps) {
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(meters.map((m) => [m.id, clamp(m.defaultValue, m.min, m.max)])),
  );
  const cents = baseFee % 1 !== 0 || meters.some((m) => m.tiers.some((t) => (t.unitPrice * m.step) % 1 !== 0));
  const format = useMemo(() => {
    const whole = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: cents ? 2 : 0,
      maximumFractionDigits: cents ? 2 : 0,
    });
    const unitPrice = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 4 });
    const plain = new Intl.NumberFormat(locale);
    return { total: (v: number) => whole.format(v), price: (v: number) => unitPrice.format(v), number: (v: number) => plain.format(v) };
  }, [locale, currency, cents]);

  const lines = meters.map((m) => {
    const value = clamp(values[m.id] ?? m.defaultValue, m.min, m.max);
    return { meter: m, value, cost: graduated(value, m.tiers) };
  });
  const total = baseFee + lines.reduce((sum, l) => sum + l.cost, 0);
  const totalText = format.total(total);

  return (
    <section
      data-slot="usage-calculator"
      className={['pk-pricing-usage-calculator', className].filter(Boolean).join(' ')}
      style={{ '--uc-accent': accentColor } as CSSProperties}
    >
      <div className="pk-pricing-usage-calculator__inner">
        {(title || description) && (
          <div className="pk-pricing-usage-calculator__head">
            {title && <h2 className="pk-pricing-usage-calculator__title">{title}</h2>}
            {description && (
              <p className="pk-pricing-usage-calculator__description">{description}</p>
            )}
          </div>
        )}
        <div className="pk-pricing-usage-calculator__container">
          <div className="pk-pricing-usage-calculator__grid">
            <div className="pk-pricing-usage-calculator__meters">
              {lines.map(({ meter, value }) => (
                <BandSlider
                  key={meter.id}
                  meter={meter}
                  value={value}
                  onChange={(v) => setValues((prev) => ({ ...prev, [meter.id]: v }))}
                  money={format.price}
                  number={format.number}
                  labels={labels}
                />
              ))}
            </div>
            <div className="pk-pricing-usage-calculator__summary">
              <p className="pk-pricing-usage-calculator__total-label">{labels.total}</p>
              <p className="pk-pricing-usage-calculator__total">
                <span className="pk-pricing-usage-calculator__amount">
                  <Roll text={totalText} />
                  <span className="pk-pricing-usage-calculator__sr" aria-live="polite">
                    {totalText}
                  </span>
                </span>
                {period && <span className="pk-pricing-usage-calculator__period">/{period}</span>}
              </p>
              <dl className="pk-pricing-usage-calculator__lines">
                {baseFee > 0 && (
                  <div className="pk-pricing-usage-calculator__line">
                    <dt className="pk-pricing-usage-calculator__line-label">{labels.base}</dt>
                    <dd className="pk-pricing-usage-calculator__line-value">{format.total(baseFee)}</dd>
                  </div>
                )}
                {lines.map(({ meter, cost }) => (
                  <div key={meter.id} className="pk-pricing-usage-calculator__line">
                    <dt className="pk-pricing-usage-calculator__line-label">{meter.label}</dt>
                    <dd className="pk-pricing-usage-calculator__line-value">{format.total(cost)}</dd>
                  </div>
                ))}
              </dl>
              {note && <p className="pk-pricing-usage-calculator__note">{note}</p>}
              {cta && (
                <a
                  href={cta.href}
                  className="pk-pricing-usage-calculator__cta"
                >
                  {cta.label}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
