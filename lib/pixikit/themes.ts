import { THEME_LIST } from '@/lib/pixikit/theme-list';

/**
 * The themes in the registry: one entry per token file in
 * packages/design/tokens. MakeV1 ships one. Make it yours by editing that
 * file, or add a second file to offer a second theme; the build writes the
 * CSS under [data-theme='<id>'] and this list.
 */
export type ThemeInfo = {
  id: string;
  name: string;
  description: string;
  /** The corner radius, as the token file has it: `0.625rem`. */
  radius: string;
  /** For pickers: page, card, primary, brand, in light then dark. */
  swatches: {
    light: readonly [string, string, string, string];
    dark: readonly [string, string, string, string];
  };
};

export const THEMES = THEME_LIST satisfies readonly ThemeInfo[];

/** A theme's corner radius in pixels, for a slider or a preview. */
export function radiusPixels(theme: Pick<ThemeInfo, 'radius'>) {
  const value = parseFloat(theme.radius);
  return Math.round(theme.radius.endsWith('rem') ? value * 16 : value);
}

/** Brand colors offered beside the theme's own; any other `#rrggbb` works too. */
export const BRAND_PRESETS = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#171717'];

/** Corner radii offered as a quick choice, in pixels; `undefined` is the theme's own. */
export const RADIUS_PRESETS = [
  { label: 'Square', value: 0 },
  { label: 'Soft', value: 6 },
  { label: 'Default', value: undefined },
  { label: 'Round', value: 16 },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export type Mode = 'light' | 'dark' | 'system';

/** What a person can change on top of a theme. Unset means the theme's own value. */
export type Customization = {
  /** `#rrggbb`: primary actions, focus rings, the active item and highlights. */
  brand?: string;
  /** Corner radius in pixels. */
  radius?: number;
};

export type Appearance = { theme: string; mode: Mode; custom: Customization };

/** Every variable a customization can set, so a change can clear the last one. */
export const CUSTOM_VARIABLES = [
  '--primary',
  '--primary-foreground',
  '--brand',
  '--brand-foreground',
  '--ring',
  '--sidebar-primary',
  '--sidebar-primary-foreground',
  '--sidebar-accent',
  '--sidebar-accent-foreground',
  '--sidebar-indicator',
  '--sidebar-ring',
  '--chart-1',
  '--radius',
];

function luminance(hex: string) {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Text that reads on `hex`: white or near-black, whichever contrasts more. */
export function readableOn(hex: string) {
  return contrastRatio(hex, '#ffffff') >= contrastRatio(hex, '#0a0a0a') ? '#ffffff' : '#0a0a0a';
}

/**
 * The CSS variables a customization sets in light or dark. Invalid values are
 * ignored. One brand color becomes a whole set:
 *
 * - fills (buttons, the sidebar's bar, the first chart color) are the color
 *   itself in light, and a lighter shade of it in dark;
 * - text, links and focus rings get a shade that passes WCAG AA on the page,
 *   so a pale yellow or a near-black brand stays readable in both modes;
 * - the sidebar's active item is a tint of it.
 *
 * Self-contained on purpose: ThemeScript inlines its source to run before paint.
 */
export function customizationVariables(
  custom: Customization,
  dark = false,
): Record<string, string> {
  const vars: Record<string, string> = {};
  const brand = custom.brand;
  if (typeof brand === 'string' && /^#[0-9a-f]{6}$/i.test(brand)) {
    type Rgb = number[];
    const rgb = (value: string): Rgb => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
    const hex = (c: Rgb) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    const lum = (c: Rgb) =>
      c
        .map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
    const ratio = (a: Rgb, b: Rgb) => {
      const [x, y] = [lum(a) + 0.05, lum(b) + 0.05];
      return x > y ? x / y : y / x;
    };
    const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => Math.round(v + (b[i]! - v) * t));
    /** `color` moved toward `end` until it stands `target` to one off `surface`. */
    const until = (color: Rgb, end: Rgb, surface: Rgb, target: number) => {
      let out = color;
      for (let t = 0.04; ratio(out, surface) < target && t <= 1; t += 0.04) {
        out = mix(color, end, t);
      }
      return out;
    };
    const white = [255, 255, 255];
    const black = [10, 10, 10];
    const on = (c: Rgb) => (ratio(c, white) >= ratio(c, black) ? '#ffffff' : '#0a0a0a');
    const base = rgb(brand);
    // The surfaces brand-colored text sits on: the muted grey in light, a
    // raised panel in dark. Any theme close to MakeV1's neutrals reads the same.
    const ink = dark
      ? until(base, white, [24, 33, 49], 5)
      : until(base, [0, 0, 0], [236, 239, 243], 4.5);
    const fill = dark ? ink : base;
    const tint = dark ? ink : mix(ink, white, 0.9);
    vars['--primary'] = hex(fill);
    vars['--primary-foreground'] = on(fill);
    vars['--brand'] = hex(ink);
    vars['--brand-foreground'] = on(ink);
    vars['--ring'] = hex(ink);
    vars['--sidebar-primary'] = hex(fill);
    vars['--sidebar-primary-foreground'] = on(fill);
    vars['--sidebar-accent'] = dark ? `rgb(${ink.join(' ')} / 0.12)` : hex(tint);
    vars['--sidebar-accent-foreground'] = hex(
      dark ? mix(ink, white, 0.3) : until(ink, [0, 0, 0], tint, 5.5),
    );
    vars['--sidebar-indicator'] = hex(fill);
    vars['--sidebar-ring'] = hex(ink);
    vars['--chart-1'] = hex(fill);
  }
  if (typeof custom.radius === 'number' && custom.radius >= 0 && custom.radius <= 24) {
    vars['--radius'] = `${custom.radius}px`;
  }
  return vars;
}

const declarations = (vars: Record<string, string>) =>
  Object.entries(vars).map(([name, value]) => `  ${name}: ${value};`);

/** A customization as CSS, for a stylesheet loaded after the theme. Empty when nothing is set. */
export function customizationCss(custom: Customization) {
  const light = customizationVariables(custom, false);
  const dark = customizationVariables({ brand: custom.brand }, true);
  if (Object.keys(light).length === 0) return '';
  const blocks = [`:root {\n${declarations(light).join('\n')}\n}`];
  if (Object.keys(dark).length) blocks.push(`.dark {\n${declarations(dark).join('\n')}\n}`);
  return blocks.join('\n\n');
}

/**
 * A customization as the values to change in a theme's token file, in the
 * file's own shape: merge it in by hand or with `pnpm --filter the registry
 * tokens:merge`. Empty when nothing is set.
 */
export function customizationTokens(custom: Customization) {
  const group = (dark: boolean) =>
    Object.fromEntries(
      Object.entries(customizationVariables({ brand: custom.brand }, dark)).map(([name, value]) => [
        name.slice(2),
        { $value: value },
      ]),
    );
  const out: Record<string, unknown> = {};
  if (customizationVariables({ radius: custom.radius })['--radius']) {
    out.radius = { $value: `${custom.radius! / 16}rem` };
  }
  if (Object.keys(group(false)).length) {
    out.light = { color: group(false) };
    out.dark = { color: group(true) };
  }
  return out;
}

const MODES: readonly string[] = ['light', 'dark', 'system'];

/**
 * An appearance carried in a link, e.g. `?mode=dark&brand=7c3aed&radius=6`:
 * how the marketing site opens the demo in a look, and how sign-in hands the
 * look to the admin portal. `brand` is six hex digits (a leading `#` is fine)
 * and `radius` is pixels; `theme` for either means the theme's own value.
 * Parameters left out keep what the person had. Honored only where
 * ThemeProvider is given `readLink`, and only for what the config lets people
 * change.
 *
 * Self-contained on purpose: ThemeScript inlines its source to run before paint.
 */
export function appearanceFromLink(search: string, current: Appearance): Appearance {
  const params = new URLSearchParams(search);
  const next = { ...current, custom: { ...current.custom } };
  const theme = params.get('theme');
  const mode = params.get('mode');
  const brand = params.get('brand');
  const radius = params.get('radius');
  if (theme) next.theme = theme;
  if (mode === 'light' || mode === 'dark' || mode === 'system') next.mode = mode;
  if (brand === 'theme') delete next.custom.brand;
  else if (brand && /^#?[0-9a-f]{6}$/i.test(brand)) {
    next.custom.brand = `#${brand.replace('#', '').toLowerCase()}`;
  }
  if (radius === 'theme') delete next.custom.radius;
  else if (radius && /^\d{1,2}$/.test(radius) && Number(radius) <= 24) {
    next.custom.radius = Number(radius);
  }
  return next;
}

/** The query string `appearanceFromLink` reads: always the mode, the brand and the radius. */
export function appearanceQuery(appearance: {
  mode: Mode;
  custom?: Customization;
  /** Only when the product offers more than one theme. */
  theme?: string;
}) {
  const vars = customizationVariables(appearance.custom ?? {});
  const params = new URLSearchParams();
  if (appearance.theme) params.set('theme', appearance.theme);
  params.set('mode', MODES.includes(appearance.mode) ? appearance.mode : 'system');
  params.set(
    'brand',
    vars['--primary'] ? appearance.custom!.brand!.slice(1).toLowerCase() : 'theme',
  );
  params.set('radius', vars['--radius'] ? String(appearance.custom!.radius) : 'theme');
  return params.toString();
}
