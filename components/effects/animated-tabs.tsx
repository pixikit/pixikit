'use client';

import { cn } from '@/lib/utils';
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useMotionLevel, type MotionSetting } from '@/components/effects/motion';

export type AnimatedTab = {
  /** Unique among the tabs. */
  id: string;
  label: ReactNode;
  content: ReactNode;
};

export type AnimatedTabsProps = {
  tabs: readonly AnimatedTab[];
  /** The tab list's accessible name. */
  label: string;
  /** The tab open at first; defaults to the first. */
  defaultTab?: string;
  animate?: MotionSetting;
  className?: string;
  listClassName?: string;
};

/**
 * Tabs whose highlight slides to the chosen tab while the panel fades in.
 * Every panel is in the page, hidden until chosen, so search engines read
 * all of them. Arrow keys, Home and End move between tabs.
 */
export function AnimatedTabs({
  tabs,
  label,
  defaultTab,
  animate,
  className,
  listClassName,
}: AnimatedTabsProps) {
  const base = useId();
  const level = useMotionLevel(animate);
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const button = active ? buttons.current.get(active) : undefined;
      if (button) setIndicator({ left: button.offsetLeft, width: button.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [active]);

  const move = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1;
    if (next < 0) return;
    event.preventDefault();
    const id = tabs[next]!.id;
    setActive(id);
    buttons.current.get(id)?.focus();
  };

  return (
    <div data-slot="animated-tabs" className={cn('grid gap-6', className)}>
      <div
        role="tablist"
        aria-label={label}
        className={cn(
          'relative mx-auto flex w-fit max-w-full overflow-x-auto rounded-xl bg-muted p-1',
          listClassName,
        )}
      >
        {indicator && (
          <span
            aria-hidden
            style={{ left: indicator.left, width: indicator.width } as CSSProperties}
            className={cn(
              'absolute inset-y-1 rounded-lg bg-background shadow-sm',
              level !== 'off' && 'transition-[left,width] duration-300 ease-out',
            )}
          />
        )}
        {tabs.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                if (node) buttons.current.set(tab.id, node);
                else buttons.current.delete(tab.id);
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${base}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => move(event, index)}
              className={cn(
                'relative z-10 inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4',
                selected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                // Until it is measured, the chosen tab draws its own background.
                selected && !indicator && 'bg-background shadow-sm',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-panel-${tab.id}`}
          aria-labelledby={`${base}-tab-${tab.id}`}
          hidden={tab.id !== active}
          className={cn(
            level === 'full' && 'animate-in fade-in-0 slide-in-from-bottom-2 duration-500',
            level === 'subtle' && 'animate-in fade-in-0 duration-300',
          )}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
