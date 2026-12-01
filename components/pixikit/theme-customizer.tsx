'use client';

import { Pipette, RotateCcw } from 'lucide-react';
import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Slider } from '@/components/ui/slider';
import { useOptionalTheme } from '@/components/pixikit/theme-provider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  BRAND_PRESETS,
  RADIUS_PRESETS,
  radiusPixels,
  readableOn,
  THEMES,
  type Customization,
} from '@/lib/pixikit/themes';
import { cn } from '@/lib/utils';

// The hairline keeps a near-black or near-white swatch visible on any surface.
const SWATCH =
  'relative shrink-0 rounded-full border border-foreground/15 outline-none ring-offset-2 ring-offset-background transition-shadow focus-visible:ring-2 focus-visible:ring-ring aria-checked:ring-2 aria-checked:ring-foreground';

/**
 * A row of brand colors: the theme's own, a few presets and any color from
 * the system picker. `value` unset means the theme's own.
 */
export function BrandPicker({
  value,
  onChange,
  size = 'default',
  label = 'Brand color',
  className,
}: {
  value: string | undefined;
  onChange: (brand: string | undefined) => void;
  size?: 'sm' | 'default';
  /** Names the group for assistive technology. */
  label?: string;
  className?: string;
}) {
  const active = useOptionalTheme()?.theme;
  const theme = THEMES.find((t) => t.id === active) ?? THEMES[0];
  const dot = size === 'sm' ? 'size-5' : 'size-7';
  const custom = value !== undefined && !BRAND_PRESETS.includes(value);
  return (
    <div
      data-slot="brand-picker"
      role="radiogroup"
      aria-label={label}
      className={cn('flex flex-wrap items-center', size === 'sm' ? 'gap-2' : 'gap-2.5', className)}
    >
      <button
        type="button"
        role="radio"
        aria-checked={value === undefined}
        aria-label={`${theme.name} color`}
        title={`${theme.name} color`}
        onClick={() => onChange(undefined)}
        className={cn(SWATCH, dot)}
        style={{ background: theme.swatches.light[2] }}
      />
      {BRAND_PRESETS.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={value === color}
          aria-label={color}
          title={color}
          onClick={() => onChange(color)}
          className={cn(SWATCH, dot)}
          style={{ background: color }}
        />
      ))}
      <label
        role="radio"
        aria-checked={custom}
        title="Your own color"
        className={cn(
          SWATCH,
          dot,
          'flex cursor-pointer items-center justify-center border border-dashed border-muted-foreground/60 text-muted-foreground focus-within:ring-2 focus-within:ring-ring hover:text-foreground aria-checked:border-transparent',
        )}
        style={custom ? { background: value, color: readableOn(value) } : undefined}
      >
        <Pipette aria-hidden className={size === 'sm' ? 'size-3' : 'size-3.5'} />
        <input
          type="color"
          aria-label="Your own color"
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          value={value ?? theme.swatches.light[2]}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    </div>
  );
}

/** Corner radius as a quick choice: square, soft, the theme's own, round. */
export function RadiusPicker({
  value,
  onChange,
  label = 'Corners',
  className,
}: {
  value: number | undefined;
  onChange: (radius: number | undefined) => void;
  label?: string;
  className?: string;
}) {
  const preset = RADIUS_PRESETS.find((option) => option.value === value);
  return (
    <ToggleGroup
      data-slot="radius-picker"
      type="single"
      variant="outline"
      size="sm"
      aria-label={label}
      className={className}
      // An in-between radius from the slider or a link matches no preset.
      value={preset ? String(preset.value ?? 'theme') : ''}
      onValueChange={(next) => {
        // Radix sends '' when the pressed item is pressed again; keep the choice.
        if (next) onChange(next === 'theme' ? undefined : Number(next));
      }}
    >
      {RADIUS_PRESETS.map((option) => (
        <ToggleGroupItem
          key={option.label}
          value={String(option.value ?? 'theme')}
          aria-label={`${option.label} corners`}
          title={`${option.label} corners`}
        >
          {/* One corner, drawn at the radius it stands for. */}
          <span
            aria-hidden
            className="size-3.5 border-t-2 border-l-2 border-current"
            style={{
              borderTopLeftRadius:
                option.value === undefined ? '0.4rem' : `${Math.min(option.value, 12)}px`,
            }}
          />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/**
 * Brand color and corner radius on top of the theme. With no props it edits
 * the person's own appearance, where makev1.config.ts allows it; pass `value`
 * and `onChange` to drive something else, like a preview.
 */
export function ThemeCustomizer({
  value,
  onChange,
}: { value?: Customization; onChange?: (custom: Customization) => void } = {}) {
  const theme = useOptionalTheme();
  const radiusId = useId();
  const controlled = onChange !== undefined;
  // Uncontrolled, it edits the person's appearance, which needs a ThemeProvider.
  if (!controlled && !theme?.allowCustomize) return null;
  const info = THEMES.find((t) => t.id === theme?.theme) ?? THEMES[0];
  const custom = controlled ? (value ?? {}) : theme!.custom;
  const setCustom = controlled ? onChange : theme!.setCustom;

  return (
    <FieldGroup data-slot="theme-customizer">
      <Field>
        <FieldLabel>
          Brand color
          {custom.brand && (
            <span className="font-mono text-xs font-normal text-muted-foreground">
              {custom.brand}
            </span>
          )}
        </FieldLabel>
        <BrandPicker value={custom.brand} onChange={(brand) => setCustom({ ...custom, brand })} />
        <FieldDescription>
          Buttons take the color as it is. Text, links and focus rings use a shade of it that stays
          readable in light and dark.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor={radiusId}>
          Corners
          <span className="font-mono text-xs font-normal text-muted-foreground">
            {custom.radius === undefined ? 'theme' : `${custom.radius}px`}
          </span>
        </FieldLabel>
        <div className="flex flex-wrap items-center gap-3">
          <RadiusPicker
            value={custom.radius}
            onChange={(radius) => setCustom({ ...custom, radius })}
          />
          <Slider
            id={radiusId}
            aria-label="Corners"
            min={0}
            max={16}
            step={1}
            value={[custom.radius ?? radiusPixels(info)]}
            onValueChange={([radius]) => setCustom({ ...custom, radius })}
            className="w-40"
          />
        </div>
      </Field>
      {(custom.brand !== undefined || custom.radius !== undefined) && (
        <div>
          <Button variant="ghost" size="sm" onClick={() => setCustom({})}>
            <RotateCcw /> Back to the theme
          </Button>
        </div>
      )}
    </FieldGroup>
  );
}
