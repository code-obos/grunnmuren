export { CONTRAST_PAIRS, contrastRatio, type ContrastPair } from './contrast.d.mts';

/** Something in a theme file that keeps it from building. */
export type ThemeIssue = {
  code:
    | 'invalid-name'
    | 'not-an-object'
    | 'unknown-token'
    | 'invalid-value'
    | 'invalid-color'
    | 'invalid-dimension'
    | 'invalid-opacity'
    | 'invalid-font-family'
    | 'invalid-font-weight'
    | 'unresolved-reference'
    | 'circular-reference'
    | 'duplicate-token';
  /** The token's path in the file, `primary.base-default` or `radius.base`. Empty for the file as a whole. */
  path: string;
  /** What's wrong, in English. */
  message: string;
  /** The token it most likely should have been, for `unknown-token` and `unresolved-reference`. */
  suggestion?: string;
};

/** A contrast pair where the theme changes a colour, with the ratio it ends up with. */
export type ContrastResult = {
  /** `text on surface`, `text in button`, `button on page` or `graphics on page` */
  rule: string;
  /** 4.5 for text, 3 for anything that isn't */
  minimum: number;
  /** The token's path, `primary.text-default` */
  foreground: string;
  /** The token's path, `primary.background-default` */
  background: string;
  /** From 1 to 21, not rounded */
  ratio: number;
  passes: boolean;
};

export type ThemeResult = {
  /** `[data-theme='name'] { … }`, or empty when there are errors */
  css: string;
  errors: Array<ThemeIssue>;
  /** Empty when there are errors */
  contrast: Array<ContrastResult>;
};

/**
 * Builds a theme's CSS from colour, radius, spacing, scrim, font-family and font-weight tokens named like Grunnmuren's, and checks it.
 *
 * ```js
 * buildTheme({ primary: { 'base-default': '#2d3a26' } }, { name: 'my-project' });
 * ```
 *
 * The token format is in the README:
 * https://github.com/code-obos/grunnmuren/tree/main/packages/tailwind#building-a-theme-from-tokens
 */
export declare const buildTheme: (input: unknown, options: { name: string }) => ThemeResult;

/** Every role token, pointing at the primitive it uses by default. Builds to a no-op theme. */
export declare const EXAMPLE_TOKENS: Record<string, Record<string, string>>;

/**
 * A theme name that works unquoted in `data-theme` and as a file name: lowercase, æ, ø and
 * å spelled out, and anything but letters, digits, `-` and `_` turned into `-`.
 */
export declare const toThemeName: (input: string) => string;

/** Where a role's base colour sits. `dark` is what Grunnmuren's brand roles use, white on top of it. `auto` picks `light` when dark text reads better on the colour than white does, otherwise `dark`. */
export type RoleBase = 'dark' | 'light' | 'auto';

/**
 * Every variant of a role from one colour, by variant: `{ 'base-default': '#0047BA', … }`.
 * Only the hue and chroma are used. Each variant gets the lightness of Grunnmuren's own
 * roles, so the contrast pairs hold whatever colour goes in. Throws on anything but hex or
 * `rgb()`.
 *
 * ```js
 * buildTheme({ primary: generateRole('#2d3a26') }, { name: 'my-project' });
 * ```
 *
 * A role with a light base and dark text on it, like warning, takes `base: 'light'`. Then
 * `base-default` keeps the lightness of the colour you give, hover and active step darker from
 * it, and the text, border and contrast colours are dark. The background and surface variants
 * are the same as for `dark`. A light base can't reach 3:1 against a white background, so
 * the `button on page` pairs for `base-default`, `base-hover` and `base-active` stay under 3:1,
 * as they do for warning's own colours. Everything else holds.
 *
 * ```js
 * buildTheme({ warning: generateRole('#E8A74A', { base: 'light' }) }, { name: 'my-project' });
 * ```
 *
 * When the colour can be anything, like a yellow primary or a dark warning, `base: 'auto'` picks
 * `light` if dark text reads better on it than white does, and `dark` otherwise.
 *
 * ```js
 * buildTheme({ primary: generateRole(teamColor, { base: 'auto' }) }, { name: 'my-project' });
 * ```
 */
export declare const generateRole: (
  color: string,
  options?: {
    /** @default 'dark' */
    base?: RoleBase;
  },
) => Record<string, string>;
