import type { AnchorHTMLAttributes, ComponentType } from 'react';

/**
 * What a block needs from a link: an `href` and anchor props. Pass the
 * router's own (`Link` from `next/link`, React Router's adapter) so a click
 * navigates without a page load; blocks fall back to a plain `<a>`.
 */
export type LinkComponent =
  ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }> | 'a';

/** The longest `href` in `hrefs` that `pathname` is at or below; `/` matches only itself. */
export function activeHref(pathname: string, hrefs: readonly string[]): string | undefined {
  let best: string | undefined;
  for (const href of hrefs) {
    const path = href.split(/[?#]/)[0] || '/';
    const match =
      path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`);
    if (match && (!best || path.length > best.split(/[?#]/)[0]!.length)) best = href;
  }
  return best;
}

/** "Kenji Watanabe" to "KW", for an avatar without a picture. */
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';
