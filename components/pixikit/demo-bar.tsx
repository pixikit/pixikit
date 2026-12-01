'use client';

import { Palette, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { StickyBanner } from '@/components/pixikit/sticky-banner';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrandPicker, RadiusPicker } from '@/components/pixikit/theme-customizer';
import { useTheme } from '@/components/pixikit/theme-provider';
import { ModeToggle } from '@/components/pixikit/theme-switcher';
import { cn } from '@/lib/utils';

/** Brand color, corners and mode, applied to the whole product as they change. */
function Look({ stacked = false }: { stacked?: boolean }) {
  const { theme, themes, custom, allowThemeChange, allowCustomize, setTheme, setCustom } =
    useTheme();
  const changed = custom.brand !== undefined || custom.radius !== undefined;
  return (
    <div
      data-slot="demo-look"
      className={cn('flex gap-3', stacked ? 'flex-col' : 'flex-wrap items-center')}
    >
      {/* Only a product that added a second token file has themes to pick from. */}
      {allowThemeChange && themes.length > 1 && (
        <Tabs value={theme} onValueChange={setTheme}>
          <TabsList aria-label="Theme">
            {themes.map((t) => (
              <TabsTrigger key={t.id} value={t.id}>
                {t.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}
      {allowCustomize && (
        <>
          <BrandPicker
            size="sm"
            value={custom.brand}
            onChange={(brand) => setCustom({ ...custom, brand })}
          />
          <RadiusPicker
            value={custom.radius}
            onChange={(radius) => setCustom({ ...custom, radius })}
          />
        </>
      )}
      <div className="flex items-center gap-1">
        <ModeToggle className="w-[6.5rem]" />
        {allowCustomize && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Reset the look"
            title="Reset the look"
            disabled={!changed}
            onClick={() => setCustom({})}
          >
            <RotateCcw />
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * The strip across the top of a public demo: what it is, how often it
 * resets, and "Make it yours": a brand color, a corner radius and light or
 * dark, applied to every page at once. A link can open the demo in a look
 * with `?mode=dark&brand=7c3aed&radius=6` (see `appearanceFromLink`).
 */
export function DemoBar({ resetMinutes }: { resetMinutes: number }) {
  return (
    <StickyBanner
      data-slot="demo-bar"
      role="region"
      aria-label="Live demo"
      className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-b bg-card px-4 py-2 text-sm"
    >
      <p className="text-muted-foreground">
        <span className="font-medium text-foreground">Live demo.</span> Change anything; it all
        resets every {resetMinutes === 60 ? 'hour' : `${resetMinutes} minutes`}.
      </p>
      <div className="hidden items-center gap-3 lg:flex">
        <span className="flex items-center gap-1.5 font-medium">
          <Palette aria-hidden className="size-4 text-brand" /> Make it yours
        </span>
        <Look />
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="lg:hidden">
            <Palette /> Make it yours
          </Button>
        </PopoverTrigger>
        <PopoverContent align="center" className="w-auto max-w-[calc(100vw-2rem)]">
          <Look stacked />
        </PopoverContent>
      </Popover>
    </StickyBanner>
  );
}
