import type { CSSProperties } from 'react';
import { customizationVariables, THEMES, type Customization } from '@/lib/pixikit/themes';
import { cn } from '@/lib/utils';

/**
 * A small dashboard drawn in one mode, for pickers and the playground. It
 * sets the theme, the mode and any brand color and radius on its own element,
 * so light and dark can sit side by side.
 */
export function ThemePreview({
  theme,
  mode,
  custom,
  className,
}: {
  /** A theme id; the first theme when unset. */
  theme?: string;
  mode: 'light' | 'dark';
  /** A brand color and radius to draw it in. */
  custom?: Customization;
  className?: string;
}) {
  return (
    <div
      data-slot="theme-preview"
      data-theme={theme ?? THEMES[0].id}
      style={custom && (customizationVariables(custom, mode === 'dark') as CSSProperties)}
      className={cn(
        mode,
        'pointer-events-none flex h-44 overflow-hidden rounded-lg border bg-background text-[10px] select-none',
        className,
      )}
      aria-hidden
    >
      <div className="flex w-16 shrink-0 flex-col gap-1 border-r border-sidebar-border bg-sidebar p-2">
        <div className="mb-1 h-2 w-10 rounded-sm bg-foreground/80" />
        <div className="relative h-3 rounded-sm bg-sidebar-accent before:absolute before:inset-y-0.5 before:-left-2 before:w-0.5 before:rounded-full before:bg-sidebar-indicator" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-3 w-11 rounded-sm bg-muted" />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-2.5">
        <div className="flex items-center justify-between">
          <div className="h-2.5 w-16 rounded-sm bg-foreground font-display" />
          <div className="rounded-md bg-primary px-2 py-1 font-medium text-primary-foreground">
            New
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {/* Written out in full so Tailwind finds the classes. */}
          {['bg-chart-1', 'bg-chart-2', 'bg-chart-3'].map((chart) => (
            <div key={chart} className="grid gap-1 rounded-md border bg-card p-1.5 shadow-card">
              <div className="h-1.5 w-8 rounded-sm bg-muted-foreground/50" />
              <div className="h-2.5 w-6 rounded-sm bg-card-foreground" />
              <div className={cn('h-1 rounded-full', chart)} />
            </div>
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-1 rounded-md border bg-card p-1.5 shadow-card">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-1.5 border-b pb-1 last:border-0">
              <div className="size-2 rounded-full bg-brand" />
              <div className="h-1.5 flex-1 rounded-sm bg-muted" />
              <div className="h-1.5 w-5 rounded-sm bg-success/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
