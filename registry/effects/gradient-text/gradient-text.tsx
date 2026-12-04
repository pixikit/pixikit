import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type GradientTextProps = {
  /** The words drawn; children win when given. */
  text?: string;
  /** The gradient's colours. In the shine variant they make the streak. */
  colors?: string[];
  /** Seconds for one loop. */
  duration?: number;
  /** A gradient that pans through the text, or one streak of light across text in its own colour. */
  variant?: 'pan' | 'shine';
  /** The gradient's direction in degrees; 90 runs left to right. */
  angle?: number;
  /** The element the text renders as. */
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'strong' | 'em' | 'div';
  /** The text size in pixels; it shrinks on narrow screens. */
  fontSize?: number;
  /** Any CSS font-family; `inherit` keeps the page font. */
  fontFamily?: string;
  /** The text weight, 100 to 900. */
  fontWeight?: number;
  className?: string;
  children?: ReactNode;
};

// The pan shifts the stops of a repeating gradient by one full period, so the loop has no seam at any angle.
const KEYFRAMES =
  "@property --pk-gradient-text-shift{syntax:'<percentage>';inherits:false;initial-value:0%}@keyframes pk-gradient-text-pan{to{--pk-gradient-text-shift:300%}}@keyframes pk-gradient-text-shine{0%{background-position:100% 0}50%,100%{background-position:0 0}}";

function imageOf(colors: string[], variant: 'pan' | 'shine', angle: number) {
  const n = colors.length;
  if (variant === 'pan') {
    const stops = [...colors, colors[0]].map((c, i) => `${c} calc(var(--pk-gradient-text-shift) + ${(300 * i) / n}%)`);
    return `repeating-linear-gradient(${angle}deg, ${stops.join(', ')})`;
  }
  const stops = colors.map((c, i) => `${c} ${n === 1 ? 50 : 42 + (16 * i) / (n - 1)}%`);
  return `linear-gradient(${angle}deg, currentColor 34%, ${stops.join(', ')}, currentColor 66%)`;
}

/** Text filled with a gradient that pans through it, or with a single streak of light. */
export function GradientText({
  text = 'Ship it today',
  colors = ['#2563eb', '#7c3aed', '#e8590c'],
  duration = 6,
  variant = 'pan',
  angle = 100,
  as: Tag = 'span',
  fontSize = 64,
  fontFamily = 'inherit',
  fontWeight = 600,
  className,
  children,
}: GradientTextProps) {
  const palette = colors.length ? colors : ['currentColor'];
  return (
    <>
      <style>{KEYFRAMES}</style>
      <Tag
        data-slot="gradient-text"
        className={cn(
          'break-words bg-clip-text leading-tight tracking-tight motion-reduce:animate-none',
          'text-[length:min(var(--pk-gradient-text-size),13vw)]',
          variant === 'pan'
            ? 'animate-[pk-gradient-text-pan_var(--pk-gradient-text-duration)_linear_infinite]'
            : 'animate-[pk-gradient-text-shine_var(--pk-gradient-text-duration)_ease-in-out_infinite]',
          className,
        )}
        style={
          {
            backgroundImage: imageOf(palette, variant, angle),
            backgroundSize: variant === 'shine' ? '250% 100%' : undefined,
            backgroundPosition: variant === 'shine' ? '100% 0' : undefined,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            '--pk-gradient-text-duration': `${duration}s`,
            '--pk-gradient-text-size': `${fontSize}px`,
            fontFamily: fontFamily && fontFamily !== 'inherit' ? fontFamily : undefined,
            fontWeight,
          } as CSSProperties
        }
      >
        {children ?? (text || 'Ship it today')}
      </Tag>
    </>
  );
}
