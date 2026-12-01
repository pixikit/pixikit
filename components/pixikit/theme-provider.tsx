'use client';

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  appearanceFromLink,
  CUSTOM_VARIABLES,
  customizationVariables,
  THEMES,
  type Appearance,
  type Customization,
  type Mode,
} from '@/lib/pixikit/themes';

const DEFAULT_KEY = 'makev1.appearance';

type ThemeContextValue = Appearance & {
  /** The mode in effect: `system` resolved to light or dark. */
  resolvedMode: 'light' | 'dark';
  /** The themes people may pick, from makev1.config.ts. One, unless you add a token file. */
  themes: (typeof THEMES)[number][];
  /** What makev1.config.ts lets people change; pickers hide the rest. */
  allowModeChange: boolean;
  allowThemeChange: boolean;
  allowCustomize: boolean;
  setTheme: (theme: string) => void;
  setMode: (mode: Mode) => void;
  setCustom: (custom: Customization) => void;
  reset: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const context = use(ThemeContext);
  if (!context) throw new Error('useTheme() must be used inside <ThemeProvider>');
  return context;
}

/** For components that also work outside a ThemeProvider, like the docs' playground. */
export function useOptionalTheme() {
  return use(ThemeContext);
}

type Options = {
  storageKey?: string;
  defaultTheme?: string;
  defaultMode?: Mode;
  /** Theme ids people may pick. Default: only `defaultTheme`. */
  themes?: readonly string[];
  allowModeChange?: boolean;
  allowThemeChange?: boolean;
  allowCustomize?: boolean;
  /**
   * Take the look from the address (`?mode=dark&brand=7c3aed&radius=6`, see
   * `appearanceFromLink`) and save it. For a public demo, so a link can open
   * it in a look; still limited to what the options above allow.
   */
  readLink?: boolean;
};

type Rules = {
  allowed: readonly string[];
  mode: boolean;
  theme: boolean;
  custom: boolean;
  link: boolean;
};

/**
 * Applies an appearance to an element: the theme attribute, the mode class
 * and the customization variables. Kept free of closures so ThemeScript can
 * inline it and run it before the page paints.
 */
function apply(
  element: HTMLElement,
  theme: string,
  dark: boolean,
  variables: Record<string, string>,
  names: readonly string[],
) {
  element.dataset.theme = theme;
  element.classList.toggle('dark', dark);
  element.classList.toggle('light', !dark);
  for (const name of names) element.style.removeProperty(name);
  for (const [name, value] of Object.entries(variables)) element.style.setProperty(name, value);
}

/**
 * The appearance in effect: the saved one, then the link's when links are
 * read, each counted only where the config lets people choose. Kept free of
 * closures so ThemeScript can inline it.
 */
function resolve(
  stored: Partial<Appearance> | null,
  linked: Partial<Appearance> | null,
  defaults: Appearance,
  rules: Rules,
): Appearance {
  const out: Appearance = { theme: defaults.theme, mode: defaults.mode, custom: {} };
  for (const from of [stored, linked]) {
    if (!from) continue;
    if (rules.theme && from.theme && rules.allowed.indexOf(from.theme) >= 0) out.theme = from.theme;
    if (rules.mode && (from.mode === 'light' || from.mode === 'dark' || from.mode === 'system')) {
      out.mode = from.mode;
    }
    if (rules.custom && from.custom && typeof from.custom === 'object') out.custom = from.custom;
  }
  return out;
}

const LINK = /[?&](theme|mode|brand|radius)=/;

function read(key: string, defaults: Appearance, rules: Rules): Appearance {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<Appearance> | null;
    const linked = rules.link && LINK.test(location.search);
    const appearance = resolve(
      stored,
      linked ? appearanceFromLink(location.search, resolve(stored, null, defaults, rules)) : null,
      defaults,
      rules,
    );
    // A look that came by link stays for the pages after it.
    if (linked) localStorage.setItem(key, JSON.stringify(appearance));
    return appearance;
  } catch {
    return defaults;
  }
}

/**
 * Put in <head>: applies the saved appearance before first paint, so the
 * page never flashes the wrong mode or brand color. Pair with suppressHydrationWarning on <html>.
 */
export function ThemeScript({
  storageKey = DEFAULT_KEY,
  defaultTheme = 'makev1',
  defaultMode = 'system',
  themes = [defaultTheme],
  allowModeChange = true,
  allowThemeChange = false,
  allowCustomize = false,
  readLink = false,
}: Options) {
  const rules: Rules = {
    allowed: themes,
    mode: allowModeChange,
    theme: allowThemeChange,
    custom: allowCustomize,
    link: readLink,
  };
  const code = `(function(){try{
var d=${JSON.stringify({ theme: defaultTheme, mode: defaultMode, custom: {} })},r=${JSON.stringify(rules)};
var s=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)})||'null');
var f=${resolve.toString()};
var a=f(s,null,d,r);
if(r.link&&${LINK.toString()}.test(location.search))a=f(s,(${appearanceFromLink.toString()})(location.search,a),d,r);
var k=a.mode==='dark'||(a.mode==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
(${apply.toString()})(document.documentElement,a.theme,k,(${customizationVariables.toString()})(a.custom,k),${JSON.stringify(CUSTOM_VARIABLES)});
}catch(e){}})();`;
  // A fixed script built from our own values, not from user input.
  return <script data-slot="theme-script" dangerouslySetInnerHTML={{ __html: code }} />;
}

export function ThemeProvider({
  children,
  storageKey = DEFAULT_KEY,
  defaultTheme = 'makev1',
  defaultMode = 'system',
  themes = [defaultTheme],
  allowModeChange = true,
  allowThemeChange = false,
  allowCustomize = false,
  readLink = false,
}: Options & { children: ReactNode }) {
  const defaults = useMemo<Appearance>(
    () => ({ theme: defaultTheme, mode: defaultMode, custom: {} }),
    [defaultTheme, defaultMode],
  );
  const allowedKey = themes.join(',');
  const rules = useMemo<Rules>(
    () => ({
      allowed: allowedKey.split(','),
      mode: allowModeChange,
      theme: allowThemeChange,
      custom: allowCustomize,
      link: readLink,
    }),
    [allowedKey, allowModeChange, allowThemeChange, allowCustomize, readLink],
  );
  const [appearance, setAppearance] = useState<Appearance>(defaults);
  const [systemDark, setSystemDark] = useState(false);

  // Saved choices and the system mode are only known in the browser.
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemDark(media.matches);
    sync();
    media.addEventListener('change', sync);
    setAppearance(read(storageKey, defaults, rules));
    return () => media.removeEventListener('change', sync);
  }, [storageKey, defaults, rules]);

  const dark = appearance.mode === 'dark' || (appearance.mode === 'system' && systemDark);
  useEffect(() => {
    apply(
      document.documentElement,
      appearance.theme,
      dark,
      customizationVariables(appearance.custom, dark),
      CUSTOM_VARIABLES,
    );
  }, [appearance, dark]);

  const update = useCallback(
    (next: Partial<Appearance>) => {
      setAppearance((current) => {
        const merged = { ...current, ...next };
        try {
          localStorage.setItem(storageKey, JSON.stringify(merged));
        } catch {
          // Private windows can refuse storage; the choice lasts for this page.
        }
        return merged;
      });
    },
    [storageKey],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      ...appearance,
      resolvedMode: dark ? 'dark' : 'light',
      themes: THEMES.filter((t) => rules.allowed.includes(t.id)),
      allowModeChange: rules.mode,
      allowThemeChange: rules.theme,
      allowCustomize: rules.custom,
      setTheme: (theme) => {
        if (rules.theme && rules.allowed.includes(theme)) update({ theme });
      },
      setMode: (mode) => {
        if (rules.mode) update({ mode });
      },
      setCustom: (custom) => {
        if (rules.custom) update({ custom });
      },
      reset: () => update(defaults),
    }),
    [appearance, dark, rules, update, defaults],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
