// The shape of every meta.ts, category.ts and app-ui/showcase.ts in registry/.

/** What a folder in registry/ holds. */
export type Kind =
  | 'component'
  | 'effect'
  | 'block'
  | 'app-ui'
  | 'section'
  | 'lib'
  | 'shared'
  | 'theme'
  | 'base';

/** How the customize panel edits a prop. */
export type Control = {
  type: 'text' | 'select' | 'color' | 'colors' | 'slider' | 'switch' | 'file';
  /** For `select`. */
  options?: (string | number)[];
  /** For `slider`. */
  min?: number;
  max?: number;
  step?: number;
  /** Shown after a slider's value, e.g. `ms` or `s`. */
  unit?: string;
};

export type Prop = {
  name: string;
  /** The type as the source writes it. */
  type: string;
  optional?: boolean;
  /** The default, when the source gives a plain literal. */
  default?: unknown;
  /** The default as code, when it is not a plain literal. */
  defaultCode?: string;
  description?: string;
  /** `null` for what is never customised: callbacks, refs, className, style, children. */
  control: Control | null;
};

export type ItemMeta = {
  /** The registry name: `<name>.json`, unique across the registry. */
  name: string;
  title: string;
  description: string;
  kind: Kind;
  /** The folder it is grouped in (blocks, app-ui) or its main category. */
  category: string;
  /** The categories the registry item lists. */
  categories: string[];
  /** Written by `node scripts/check.mjs --fix` from the free rule; never by hand. */
  access: 'free' | 'pro';
  /** Its place among the items of its kind (blocks: of its category). */
  order: number;
  /** A marketing block's name inside its category, e.g. `Centered`. */
  label?: string;
  /** An application block's entry in the catalogue's showcase. */
  showcase?: {
    category: string;
    order: number;
    name: string;
    description: string;
    exports: string[];
    layout?: 'padded' | 'full';
    height?: number;
  };
  /** npm packages, with the version range written to the registry item. */
  dependencies: string[];
  /** shadcn component names and PixiKit item names. */
  registryDependencies: string[];
  /** `source` is in this folder; `target` is where the shadcn CLI writes it. */
  files: { source: string; target: string }[];
  /** The export the props describe. */
  component?: string;
  /** Types the props extend that are not written in the file, e.g. `ComponentProps<'div'>`. */
  extends?: string[];
  props: Prop[];
};

/** blocks/<category>/category.ts */
export type CategoryMeta = {
  id: string;
  name: string;
  description: string;
  order: number;
};

/** app-ui/showcase.ts: the catalogue's application categories and page examples. */
export type ShowcaseIndex = {
  categories: { id: string; name: string; description: string }[];
  pages: {
    id: string;
    name: string;
    description: string;
    uses: string[];
    layout?: 'padded' | 'full';
    height?: number;
  }[];
};
