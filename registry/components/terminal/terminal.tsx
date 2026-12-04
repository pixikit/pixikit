'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';

/** One line: a command is typed after the prompt, the others appear whole. */
export type TerminalLine = { text: string; type: 'command' | 'output' | 'success' | 'muted' };

export type TerminalTheme =
  | 'auto'
  | 'light'
  | 'dark'
  | 'amber'
  | 'green'
  | 'solarized'
  | 'dracula'
  | 'gruvbox'
  | 'nord';

export type TerminalProps = {
  /** The words in the title bar, usually a folder. */
  title?: string;
  /** The lines in order. A string starting with `$ ` is a typed command, `✓ ` a success line, `# ` a muted line, anything else output. */
  lines?: (string | TerminalLine)[];
  /** How long each typed character takes, in milliseconds. */
  typingSpeed?: number;
  /** The pause before each next line, in milliseconds. */
  lineDelay?: number;
  /** Start over after the last line. */
  loop?: boolean;
  /** How long the finished window stays before it starts over, in milliseconds. */
  loopDelay?: number;
  /** Wait until the window is on screen before typing. */
  startOnView?: boolean;
  /** The colours: `auto` follows the page's light or dark surface, the rest are fixed palettes. */
  theme?: TerminalTheme;
  /** The sign before each command. */
  prompt?: string;
  /** Overrides the theme's prompt and caret colour; empty keeps the theme's own. */
  accent?: string;
  /** The window's largest width in pixels; it shrinks with a narrower container. */
  width?: number;
  /** The text size in pixels; the bar, padding and caret scale with it. */
  fontSize?: number;
  className?: string;
};

type Palette = { bg: string; bar: string; border: string; dot: string; text: string; command: string; muted: string; prompt: string; success: string; cursor: string; glow?: string };

// One palette per theme, applied as CSS variables.
const THEMES: Record<TerminalTheme, Palette> = {
  auto: { bg: 'var(--card)', bar: 'color-mix(in oklab, var(--muted) 60%, var(--card))', border: 'var(--border)', dot: 'var(--border)', text: 'var(--foreground)', command: 'var(--foreground)', muted: 'var(--muted-foreground)', prompt: '#7c3aed', success: '#16a34a', cursor: '#7c3aed' },
  light: { bg: '#ffffff', bar: '#f5f5f5', border: '#e5e5e5', dot: '#d4d4d4', text: '#404040', command: '#0a0a0a', muted: '#737373', prompt: '#7c3aed', success: '#16a34a', cursor: '#7c3aed' },
  dark: { bg: '#0a0a0a', bar: '#111111', border: '#262626', dot: '#404040', text: '#d4d4d4', command: '#fafafa', muted: '#737373', prompt: '#a78bfa', success: '#4ade80', cursor: '#a78bfa' },
  amber: { bg: '#0d0800', bar: '#160e00', border: '#3a2700', dot: '#5c3e00', text: '#ffb000', command: '#ffc53d', muted: '#a87400', prompt: '#ffd166', success: '#ffd166', cursor: '#ffb000', glow: '0 0 6px rgb(255 176 0 / 0.45)' },
  green: { bg: '#020b04', bar: '#04140a', border: '#0e3a1b', dot: '#145225', text: '#33ff66', command: '#7dff9f', muted: '#1f9e45', prompt: '#a3ffbd', success: '#a3ffbd', cursor: '#33ff66', glow: '0 0 6px rgb(51 255 102 / 0.4)' },
  solarized: { bg: '#002b36', bar: '#073642', border: '#0b4351', dot: '#586e75', text: '#839496', command: '#93a1a1', muted: '#586e75', prompt: '#268bd2', success: '#859900', cursor: '#b58900' },
  dracula: { bg: '#282a36', bar: '#21222c', border: '#44475a', dot: '#44475a', text: '#f8f8f2', command: '#f8f8f2', muted: '#6272a4', prompt: '#ff79c6', success: '#50fa7b', cursor: '#bd93f9' },
  gruvbox: { bg: '#282828', bar: '#1d2021', border: '#3c3836', dot: '#504945', text: '#ebdbb2', command: '#fbf1c7', muted: '#928374', prompt: '#fe8019', success: '#b8bb26', cursor: '#fabd2f' },
  nord: { bg: '#2e3440', bar: '#3b4252', border: '#434c5e', dot: '#4c566a', text: '#d8dee9', command: '#eceff4', muted: '#7b88a1', prompt: '#88c0d0', success: '#a3be8c', cursor: '#81a1c1' },
};

const KINDS: [string, TerminalLine['type']][] = [
  ['$ ', 'command'],
  ['✓ ', 'success'],
  ['# ', 'muted'],
];

const toLine = (line: string | TerminalLine): TerminalLine => {
  if (typeof line !== 'string') return line;
  const text = line.trim();
  for (const [sign, type] of KINDS) if (text.startsWith(sign)) return { text: text.slice(sign.length), type };
  return { text, type: 'output' };
};

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/** A window that types a command, then prints its output line by line. */
export function Terminal({
  title = '~/my-app',
  lines: input = [
    '$ npx pixikit add split-flap',
    'Resolving split-flap',
    '✓ components/pixikit/split-flap.tsx',
    '✓ components/pixikit/split-flap.css',
    '# Added 1 component',
  ],
  typingSpeed = 45,
  lineDelay = 350,
  loop = true,
  loopDelay = 3000,
  startOnView = true,
  theme = 'dark',
  prompt = '$',
  accent = '',
  width = 600,
  fontSize = 15,
  className,
}: TerminalProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false);
  const [play, setPlay] = useState({ time: 0, cycle: 0 });
  const speed = Math.max(1, typingSpeed);

  const key = input.map((line) => (typeof line === 'string' ? line : `${line.type}:${line.text}`)).join('\n');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lines = useMemo(() => input.filter((line) => typeof line !== 'string' || line.trim()).map(toLine), [key]);
  const { starts, end } = useMemo(() => {
    const at: number[] = [];
    let t = 0;
    lines.forEach((line, i) => {
      at.push(t);
      if (line.type === 'command') t += line.text.length * speed;
      if (i < lines.length - 1) t += lineDelay;
    });
    return { starts: at, end: t };
  }, [lines, speed, lineDelay]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Restart from the top when the script changes.
  const script = `${speed}:${lineDelay}:${key}`;
  const [lastScript, setLastScript] = useState(script);
  if (script !== lastScript) {
    setLastScript(script);
    setPlay((p) => (p.time === 0 && p.cycle === 0 ? p : { time: 0, cycle: 0 }));
  }

  const started = startOnView ? seen : true;
  // Off screen it holds still; only the first run of an autoplaying window goes on regardless.
  const running = !reduce && started && (inView || (!startOnView && play.cycle === 0));

  useEffect(() => {
    if (!running) return;
    const { time } = play;
    if (time >= end) {
      if (!loop) return;
      const timer = setTimeout(() => setPlay((p) => ({ time: 0, cycle: p.cycle + 1 })), loopDelay);
      return () => clearTimeout(timer);
    }
    let next = end;
    lines.forEach((line, i) => {
      const start = starts[i]!;
      if (start > time) next = Math.min(next, start);
      else if (line.type === 'command') {
        const typed = Math.floor((time - start) / speed) + 1;
        if (typed <= line.text.length) next = Math.min(next, start + typed * speed);
      }
    });
    const timer = setTimeout(() => setPlay((p) => ({ ...p, time: next })), Math.max(0, next - time));
    return () => clearTimeout(timer);
  }, [running, play, end, loop, loopDelay, starts, speed, lines]);

  const time = reduce ? end : play.time;
  const palette = THEMES[theme] ?? THEMES.dark;
  const vars = {
    '--tm-bg': palette.bg,
    '--tm-bar': palette.bar,
    '--tm-border': palette.border,
    '--tm-dot': palette.dot,
    '--tm-text': palette.text,
    '--tm-command': palette.command,
    '--tm-muted': palette.muted,
    '--tm-prompt': accent || palette.prompt,
    '--tm-success': palette.success,
    '--tm-cursor': accent || palette.cursor,
    '--tm-glow': palette.glow ?? 'none',
    '--tm-width': `${width}px`,
    '--tm-size': `${fontSize}px`,
  } as CSSProperties;

  return (
    <div
      ref={root}
      data-slot="terminal"
      data-theme={theme}
      className={cn(
        'w-full max-w-[var(--tm-width)] overflow-hidden rounded-xl border border-[var(--tm-border)] bg-[var(--tm-bg)] font-mono text-[length:var(--tm-size)] leading-[1.8] text-[var(--tm-text)] [text-shadow:var(--tm-glow)]',
        className,
      )}
      style={vars}
    >
      <div
        aria-hidden
        className="flex items-center gap-[0.45em] border-b border-[var(--tm-border)] bg-[var(--tm-bar)] px-[0.9em] py-[0.75em] text-[0.88em] leading-none text-[var(--tm-muted)]"
      >
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-[0.7em] shrink-0 rounded-full bg-[var(--tm-dot)]" />
        ))}
        {title && <span className="ms-[0.6em] truncate">{title}</span>}
      </div>
      <div aria-hidden className="overflow-x-auto px-[1.2em] pt-[0.9em] pb-[1em]">
        {lines.map((line, i) => {
          const start = starts[i]!;
          const shown = time >= start;
          const command = line.type === 'command';
          const typed = command
            ? Math.max(0, Math.min(line.text.length, Math.floor((time - start) / speed)))
            : line.text.length;
          const typing = command && shown && typed < line.text.length && !reduce;
          return (
            <div
              key={i}
              className={cn(
                'whitespace-pre transition-[opacity,transform] duration-300 motion-reduce:transition-none',
                line.type === 'muted' && 'text-[var(--tm-muted)]',
                command && 'text-[var(--tm-command)]',
              )}
              style={{
                opacity: shown ? 1 : 0,
                transform: shown || command ? 'none' : 'translateY(4px)',
              }}
            >
              {command && <span className="text-[var(--tm-prompt)]">{prompt} </span>}
              {line.type === 'success' && <span className="text-[var(--tm-success)]">{'✓ '}</span>}
              {line.text.slice(0, typed)}
              {typing && <span className="inline-block h-[1.15em] w-[0.14em] bg-[var(--tm-cursor)] align-[-0.2em]" />}
              <span className="invisible">{line.text.slice(typed)}</span>
            </div>
          );
        })}
      </div>
      <div className="sr-only">
        {lines.map((line, i) => (
          <p key={i}>{line.type === 'command' ? `${prompt} ${line.text}` : line.text}</p>
        ))}
      </div>
    </div>
  );
}
