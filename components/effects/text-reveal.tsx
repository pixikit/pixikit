import { cn } from '@/lib/utils';
import type { CSSProperties } from 'react';
import type { MotionSetting } from '@/components/effects/motion';

export type TextRevealProps = {
  /** Plain text; each word rises into place in turn. */
  text: string;
  /** Milliseconds before the first word. */
  delay?: number;
  /** Milliseconds between words. */
  stagger?: number;
  animate?: MotionSetting;
  className?: string;
};

// Starts barely visible, never at 0, so the headline still counts as painted.
const CSS = `@keyframes fx-reveal{from{opacity:.01;transform:translateY(var(--fx-reveal-rise,.35em));filter:blur(var(--fx-reveal-blur,6px))}}
.fx-reveal-word{display:inline-block;animation:fx-reveal .7s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--fx-reveal-delay) + var(--fx-i) * var(--fx-reveal-stagger))}
[data-motion=subtle] .fx-reveal-word{--fx-reveal-rise:.12em;--fx-reveal-blur:0px}
[data-motion=off] .fx-reveal-word{animation:none}
@media (prefers-reduced-motion:reduce){.fx-reveal-word{animation:none}}`;

/**
 * A line of text whose words rise into place one after another, for a
 * headline. CSS only: the words are real text in the page from the start.
 */
export function TextReveal({ text, delay = 0, stagger = 60, animate, className }: TextRevealProps) {
  const words = text.split(/(\s+)/);
  let index = 0;
  return (
    <span
      data-slot="text-reveal"
      data-motion={animate === false ? 'off' : animate === true ? undefined : animate}
      style={
        {
          '--fx-reveal-delay': `${delay}ms`,
          '--fx-reveal-stagger': `${stagger}ms`,
        } as CSSProperties
      }
      className={cn(className)}
    >
      <style href="fx-text-reveal" precedence="default">
        {CSS}
      </style>
      {words.map((word, position) =>
        /^\s+$/.test(word) || word === '' ? (
          word
        ) : (
          <span
            key={position}
            className="fx-reveal-word"
            style={{ '--fx-i': index++ } as CSSProperties}
          >
            {word}
          </span>
        ),
      )}
    </span>
  );
}
