'use client';

import { Monitor, Moon, Palette, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/pixikit/theme-provider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Mode } from '@/lib/pixikit/themes';
import { cn } from '@/lib/utils';

const MODES: { value: Mode; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

/** A menu for light or dark, and the theme where makev1.config.ts allows picking one. */
export function ThemeSwitcher() {
  const {
    theme,
    mode,
    resolvedMode,
    themes,
    allowModeChange,
    allowThemeChange,
    setTheme,
    setMode,
  } = useTheme();
  const pickTheme = allowThemeChange && themes.length > 1;
  if (!allowModeChange && !pickTheme) return null;
  const Current = resolvedMode === 'dark' ? Moon : Sun;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button data-slot="theme-switcher" variant="ghost" size="icon-sm" aria-label="Appearance">
          <Current />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {allowModeChange && (
          <>
            <DropdownMenuLabel>Mode</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={mode} onValueChange={(value) => setMode(value as Mode)}>
              {MODES.map(({ value, label, icon: Icon }) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  <Icon /> {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </>
        )}
        {pickTheme && (
          <>
            {allowModeChange && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="flex items-center gap-2">
              <Palette className="size-4" aria-hidden /> Theme
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
              {themes.map((t) => (
                <DropdownMenuRadioItem key={t.id} value={t.id}>
                  <span className="flex gap-0.5" aria-hidden>
                    {t.swatches[resolvedMode].slice(1, 4).map((color, i) => (
                      <span
                        key={i}
                        className="size-3 rounded-full border"
                        style={{ background: color }}
                      />
                    ))}
                  </span>
                  {t.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Light, dark and system as one toggle group, for a sidebar footer.
 * Renders nothing when makev1.config.ts fixes the mode.
 */
export function ModeToggle({ className }: { className?: string }) {
  const { mode, allowModeChange, setMode } = useTheme();
  if (!allowModeChange) return null;
  return (
    <div data-slot="mode-toggle" className={cn('flex', className)}>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        aria-label="Appearance"
        className="w-full"
        value={mode}
        // Radix sends '' when the pressed item is pressed again; a mode is always set.
        onValueChange={(value) => value && setMode(value as Mode)}
      >
        {MODES.map(({ value, label, icon: Icon }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            aria-label={label}
            title={label}
            className="flex-1"
          >
            <Icon aria-hidden />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
