import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import StyleDictionary from 'style-dictionary';
import type { Config, Dictionary, TransformedToken } from 'style-dictionary/types';
import { formattedVariables } from 'style-dictionary/utils';

const SOURCE = resolve(import.meta.dirname, 'tokens/source/grunnmuren-tokens.json');

const HEADER = `/*
 * Generated from tokens/source/grunnmuren-tokens.json by build-tokens.ts. Don't edit by
 * hand: change the source and run \`pnpm tokens:build\`.
 */
`;

// The source names families the way Figma knows the fonts. The @font-face rules and the
// CLS fallbacks in font.css register them without the space, so the raw name would fall
// through to the next font in the stack.
const FONT_STACKS: Record<string, string> = {
  'OBOS Text': 'OBOSText, __OBOSText_Fallback, sans-serif',
  'OBOS Display': 'OBOSDisplay, __OBOSDisplay_Fallback, sans-serif',
};

// The roles `data-color` can point the short tokens at, every role like Designsystemet
// does it. Primary is what you get without it.
const DATA_COLORS = ['primary', 'accent', 'neutral', 'success', 'danger', 'warning', 'info'];

// Tailwind has `rounded-none` and `rounded-full` as fixed utilities, so those two are only
// in the source for Figma and never become variables.
const FIXED_RADII = new Set(['none', 'full']);

// `px` is a hairline, not a step on the scale, so it stays 1px whatever the base is
const FIXED_SPACING = new Set(['px']);

// Example themes for Storybook and the tests. Not published, an app writes its own
const THEMES = Object.keys(JSON.parse(readFileSync(SOURCE, 'utf8')).themes ?? {}).filter(
  (key) => !key.startsWith('$'),
);

/**
 * The CSS name for a token path, without the leading `--`. Written out rather than
 * derived, since the source is named for Figma and a few groups are called something
 * else in CSS (`spacing` is `space`, `easing` is `ease`, typography drops `default`).
 */
const toCssName = (path: Array<string>): string => {
  const [layer, group, ...rest] = path;

  if (layer === 'primitives') {
    switch (group) {
      case 'color':
        return `gm-${rest.join('-')}`;
      case 'spacing':
        return `gm-space-${rest.join('-')}`;
      case 'font-family':
        return rest[0] === 'text' ? 'gm-font-family' : `gm-font-family-${rest.join('-')}`;
      case 'motion': {
        const [kind, ...name] = rest;
        return `gm-${kind === 'easing' ? 'ease' : kind}-${name.join('-')}`;
      }
      default:
        return `gm-${group}-${rest.join('-')}`;
    }
  }

  // A theme mirrors the defaults' `primitives` and `semantic`, so its tokens get the names
  // of the ones they override. `group` is the theme's name here.
  if (layer === 'themes') {
    return toCssName(rest);
  }

  if (layer === 'semantic' && group === 'color') {
    return `gm-color-${rest.join('-')}`;
  }

  if (layer === 'semantic' && group === 'typography') {
    const [level, variant, property] = rest;
    return variant === 'default' ? `gm-${level}-${property}` : `gm-${level}-${variant}-${property}`;
  }

  throw new Error(`No CSS name for \`${path.join('.')}\`, add it to toCssName`);
};

const isIn = (token: TransformedToken, ...prefix: Array<string>) =>
  prefix.every((part, index) => token.path[index] === part);

const isRadius = (token: TransformedToken) =>
  isIn(token, 'primitives', 'radius') && !FIXED_RADII.has(token.path[2]);
const isRadiusBase = (token: TransformedToken) => isIn(token, 'primitives', 'radius', 'base');
const isSpacing = (token: TransformedToken) => isIn(token, 'primitives', 'spacing');
const isSpacingBase = (token: TransformedToken) => isIn(token, 'primitives', 'spacing', 'base');
// The steps worked out from the base in space.css
const isSpacingStep = (token: TransformedToken) =>
  isSpacing(token) && !isSpacingBase(token) && !FIXED_SPACING.has(token.path[2]);
const isScrimOpacity = (token: TransformedToken) => isIn(token, 'primitives', 'opacity', 'scrim');
const isFontFamily = (token: TransformedToken) => isIn(token, 'primitives', 'font-family');
const isFontWeight = (token: TransformedToken) => isIn(token, 'primitives', 'font-weight');
// The steps `rounded-*` reads, worked out from the base in radius.css
const isRadiusStep = (token: TransformedToken) => isRadius(token) && !isRadiusBase(token);
const isPrimitive = (token: TransformedToken) =>
  isIn(token, 'primitives') &&
  !isIn(token, 'primitives', 'motion') &&
  (!isIn(token, 'primitives', 'radius') || isRadius(token));
const isMotion = (token: TransformedToken) => isIn(token, 'primitives', 'motion');
const isDuration = (token: TransformedToken) => isIn(token, 'primitives', 'motion', 'duration');
const isRoleColor = (token: TransformedToken) => isIn(token, 'semantic', 'color');
const isColorPrimitive = (token: TransformedToken) => isIn(token, 'primitives', 'color');
// A theme's `primitives.color` or `semantic.color`, at `themes.{theme}.{layer}.color`
const isThemeColor = (token: TransformedToken) =>
  isIn(token, 'themes') && token.path[3] === 'color';
const isTypography = (token: TransformedToken) => isIn(token, 'semantic', 'typography');
const isTheme = (theme: string) => (token: TransformedToken) => isIn(token, 'themes', theme);

const toRem = (token: TransformedToken) => {
  const rem = /^(-?\d*\.?\d+)rem$/.exec(String(token.$value))?.[1];
  if (rem == null) {
    throw new Error(`\`${token.path.join('.')}\` has to be in rem, got \`${token.$value}\``);
  }
  return Number(rem);
};

/** A scale where every step is a multiple of a base token, as `calc(var(--base) * 1.5)` */
const scale = (
  base: TransformedToken | undefined,
  steps: Array<TransformedToken>,
  what: string,
) => {
  if (!base) {
    throw new Error('A scale is missing its `base` in the source');
  }
  const baseRem = toRem(base);
  // A theme can set the base to 0, but the steps are found by dividing by this one
  if (baseRem === 0) {
    throw new Error(`\`${base.path.join('.')}\` can't be 0 in the defaults`);
  }

  const entries = steps.map((token): [string, string] => {
    // toFixed drops float noise like 1.4999999, so a step reads the way it's meant
    const factor = Number((toRem(token) / baseRem).toFixed(4));
    const value =
      factor === 0
        ? '0rem'
        : factor === 1
          ? `var(--${base.name})`
          : `calc(var(--${base.name}) * ${factor})`;
    return [token.name, value];
  });

  return `${HEADER}
/*
 * Every step is a multiple of --${base.name}, so a theme ${what}.
 * The steps point at the base, so they're worked out again on every [data-theme], same as
 * the semantic layer: declared on :root alone, a theme's base would never reach them.
 */
${THEMED} {
${declarations(entries)}
}
`;
};

const variables = (dictionary: Dictionary, indentation = '  ') =>
  formattedVariables({
    format: 'css',
    dictionary,
    outputReferences: true,
    usesDtcg: true,
    formatting: { commentStyle: 'none', indentation },
  });

const declarations = (entries: Array<[string, string]>) =>
  entries.map(([name, value]) => `  --${name}: ${value};`).join('\n');

// Every default sits in :where(), which gives it no specificity, so any rule an app
// writes wins over it whatever order the CSS loads in. Next's app router doesn't keep a
// stable order between CSS chunks, so "load your theme after Grunnmuren" can't be the rule.
const defaults = (...selectors: Array<string>) => `:where(${selectors.join(', ')})`;

// Primitives are plain values and inherit as they are, so a theme further down keeps what
// the page around it set, including an app's own `:root` overrides. Only
// `data-theme="default"` goes back to Grunnmuren's own values.
const PRIMITIVES = defaults(':root', '[data-theme="default"]');

// A custom property that points at another one is resolved on the element that declares
// it, and only the result is inherited. Declared on :root alone, a theme further down
// the tree would change the primitives and nothing that reads them. Declaring the tokens
// that point at others on every [data-theme] as well makes each theme work out its own
// values, which is the pattern Designsystemet uses for [data-color]:
// https://github.com/digdir/designsystemet (MIT, Copyright Digitaliseringsdirektoratet (Digdir))
const THEMED = defaults(':root', '[data-theme]');

/**
 * The short `--gm-color-{group}-{variant}` names, with each `data-color` role's full
 * token behind them. Throws if the roles don't declare the same set, since a short token
 * missing from one role would silently keep the previous role's value.
 */
const shortColorTokens = (tokens: Array<TransformedToken>) => {
  const roles = DATA_COLORS.map((role) => {
    const prefix = `gm-color-${role}-`;
    const names = tokens
      .filter((token) => token.name.startsWith(prefix))
      .map((token) => token.name.slice(prefix.length));
    return { role, names };
  });

  const [{ names }] = roles;
  for (const { role, names: other } of roles) {
    if (other.join() !== names.join()) {
      throw new Error(`\`${role}\` doesn't have the same tokens as \`${DATA_COLORS[0]}\``);
    }
  }

  return {
    names: names.map((name) => `gm-color-${name}`),
    roles: roles.map(({ role }) => ({
      role,
      entries: names.map((name): [string, string] => [
        `gm-color-${name}`,
        `var(--gm-color-${role}-${name})`,
      ]),
    })),
  };
};

/**
 * The primitive a role colour points at, as the path under `primitives.color` and its CSS
 * name. Nothing when it's a value of its own or points somewhere else.
 */
const referencedPrimitive = (token: TransformedToken) => {
  const reference = /^\{(.+)\}$/.exec(String(token.original.$value))?.[1].split('.');
  if (reference?.[0] !== 'primitives' || reference[1] !== 'color') {
    return {};
  }
  return { ref: reference.slice(2).join('.'), refName: toCssName(reference) };
};

const CONFIG: Config = {
  source: [SOURCE],
  usesDtcg: true,
  // Warnings are off because every file references tokens that live in another file
  // (semantic.css points at primitives.css), which Style Dictionary warns about. Broken
  // references still throw, and name collisions are checked below instead.
  log: { verbosity: 'silent', warnings: 'disabled' },
  hooks: {
    transforms: {
      'name/gm': {
        type: 'name',
        transform: (token) => toCssName(token.path),
      },
      'fontFamily/gm': {
        type: 'value',
        filter: (token) => token.$type === 'fontFamily',
        transform: (token) => {
          const stack = FONT_STACKS[token.$value];
          if (!stack) {
            throw new Error(`No font stack for \`${token.$value}\`, add it to FONT_STACKS`);
          }
          return stack;
        },
      },
    },
    formats: {
      'gm/declare': ({ dictionary, options }) =>
        `${HEADER}${options.selector} {\n${variables(dictionary)}\n}\n`,

      'gm/semantic': ({ dictionary }) => {
        const [primary, ...others] = shortColorTokens(dictionary.allTokens).roles;
        const short = others
          .map(({ role, entries }) => `[data-color="${role}"] {\n${declarations(entries)}\n}`)
          .join('\n\n');

        return `${HEADER}${THEMED} {
${variables(dictionary)}
}

/*
 * The short tokens point at whichever role \`data-color\` picks, so a component can be
 * written once against \`base-default\` and take the colour of whichever role it sits
 * in. Primary without the attribute. A [data-theme] starts over at primary
 * too, since it has to work the short tokens out again from its own roles.
 */
${defaults(':root', '[data-theme]', `[data-color="${primary.role}"]`)} {
${declarations(primary.entries)}
}

${short}
`;
      },

      'gm/scrim': ({ dictionary }) => {
        const [opacity] = dictionary.allTokens.filter(isScrimOpacity);
        return `${HEADER}
/*
 * What dims the page behind a Modal or Drawer: the neutral base colour at
 * --${opacity.name}. Worked out on every [data-theme], so it follows a theme's neutral
 * and its opacity. The same colour-mix() Tailwind makes for \`bg-neutral-base-default/25\`.
 */
${THEMED} {
  --gm-color-scrim: color-mix(in oklab, var(--gm-color-neutral-base-default) calc(var(--${opacity.name}) * 100%), transparent);
}
`;
      },

      'gm/radius': ({ dictionary }) =>
        scale(
          dictionary.allTokens.find(isRadiusBase),
          dictionary.allTokens.filter(isRadiusStep),
          'rounds or squares off the whole\n * scale with one value, and can still set a step on its own',
        ),

      'gm/space': ({ dictionary }) =>
        scale(
          dictionary.allTokens.find(isSpacingBase),
          dictionary.allTokens.filter(isSpacingStep),
          'tightens or loosens the whole\n * scale with one value',
        ),

      'gm/motion': ({ dictionary }) => {
        const durations = dictionary.allTokens
          .filter(isDuration)
          .map((token) => `    --${token.name}: 0.01ms !important;`)
          .join('\n');

        return `${HEADER}${defaults(':root')} {
${variables(dictionary)}
}

/*
 * Reduced motion lives in the core, so a theme can pick its own easing and durations
 * without being able to build this away by accident. \`!important\` because every
 * default is in :where(), so any duration a theme sets would otherwise win.
 * Durations go to 0.01ms rather than 0 so transitionend still fires.
 */
@media (prefers-reduced-motion: reduce) {
  :root,
  [data-theme] {
${durations}
  }
}
`;
      },

      'gm/tailwind': ({ dictionary }) => {
        const roles = dictionary.allTokens.filter(isRoleColor).map((token) => token.name);
        // The scrim is a colour worked out in scrim.css, so it's added by name
        const scrim = dictionary.allTokens.some(isScrimOpacity) ? ['gm-color-scrim'] : [];
        const colors = [...roles, ...shortColorTokens(dictionary.allTokens).names, ...scrim].map(
          (name): [string, string] => [name.replace(/^gm-/, ''), `var(--${name})`],
        );
        const radii = dictionary.allTokens
          .filter(isRadiusStep)
          .map((token): [string, string] => [
            token.name.replace(/^gm-/, ''),
            `var(--${token.name})`,
          ]);
        // Tailwind works out every p-*, m-*, gap-*, w-*, h-* and so on as `--spacing * n`
        const spacing = dictionary.allTokens
          .filter(isSpacingBase)
          .map((token): [string, string] => ['spacing', `var(--${token.name})`]);
        // `font-text` and `font-display`, named after the family in the source
        const fonts = dictionary.allTokens
          .filter(isFontFamily)
          .map((token): [string, string] => [`font-${token.path[2]}`, `var(--${token.name})`]);
        // `font-normal`, `font-medium` and so on. Tailwind calls 400 `normal`, the source `regular`
        const weights = dictionary.allTokens
          .filter(isFontWeight)
          .map((token): [string, string] => [
            `font-weight-${token.path[2] === 'regular' ? 'normal' : token.path[2]}`,
            `var(--${token.name})`,
          ]);
        const ownScales = [...radii, ...spacing, ...fonts, ...weights];

        return `${HEADER}
/*
 * \`inline\` is load-bearing. Without it Tailwind emits \`--color-x: var(--gm-x)\` on :root,
 * the var resolves there, and a theme override further down the tree never reaches the
 * utility. With it the utility reads \`var(--gm-x)\` directly.
 *
 * Type stays off Tailwind's own keys.
 */
@theme inline {
${declarations(colors)}
}

/*
 * Radius, spacing, the font families and the font weights are Tailwind keys an app may
 * read as variables, so they can't be \`inline\`: that would stop Tailwind emitting
 * \`--radius-*\`, \`--spacing\`, \`--font-*\` and \`--font-weight-*\`, and anything reading
 * \`var(--radius-lg)\`, \`var(--spacing)\` or \`var(--font-text)\` would break. Plain \`@theme\`
 * resolves on :root instead, so the mapping is declared again on every [data-theme] for a
 * theme's \`--gm-radius-*\`, \`--gm-space-base\`, \`--gm-font-family*\` and
 * \`--gm-font-weight-*\` to reach the utilities.
 */
@theme {
${declarations(ownScales)}
}

${defaults('[data-theme]')} {
${declarations(ownScales)}
}
`;
      },

      // The colour tokens as data, for the docs' colour page and the theme builder in theme/.
      // `path` is what a theme file calls a token: `primary.base-default`, `blue.900`.
      'gm/colors': ({ dictionary }) => {
        const roles = Map.groupBy(
          dictionary.allTokens.filter(isRoleColor),
          (token) => token.path[2],
        );
        const primitives = Map.groupBy(
          dictionary.allTokens.filter(isColorPrimitive),
          (token) => token.path[2],
        );

        const colors = {
          roles: [...roles].map(([role, tokens]) => ({
            role,
            groups: [...Map.groupBy(tokens, (token) => token.path[3].split('-')[0])].map(
              ([group, members]) => ({
                group,
                tokens: members.map((token) => ({
                  path: token.path.slice(2).join('.'),
                  name: token.name,
                  variant: token.path[3].slice(group.length + 1),
                  ...referencedPrimitive(token),
                  value: token.$value,
                })),
              }),
            ),
          })),
          shortTokens: shortColorTokens(dictionary.allTokens.filter(isRoleColor)).names.map(
            (name) => name.replace(/^gm-color-/, ''),
          ),
          primitives: [...primitives].map(([family, tokens]) => ({
            family,
            tokens: tokens.map((token) => ({
              path: token.path.slice(2).join('.'),
              name: token.name,
              value: token.$value,
            })),
          })),
        };

        return `${JSON.stringify(colors, null, 2)}\n`;
      },

      // The tokens other than colours a theme file can set, for the theme builder in theme/.
      // `path` is what a theme file calls a token: `radius.base`.
      'gm/themeable': ({ dictionary }) => {
        const tokens = dictionary.allTokens.map((token) => ({
          path: token.path.slice(1).join('.'),
          name: token.name,
          // An opacity is a plain number in the source, but a theme can only set it from 0 to 1
          type: isScrimOpacity(token) ? 'opacity' : token.$type,
          value: token.$value,
        }));
        return `${JSON.stringify({ tokens }, null, 2)}\n`;
      },

      // What each example theme sets, by CSS name, so the docs can show a theme's values
      // without reading them back from the DOM. Next to the theme CSS, since the example
      // themes aren't in the package.
      'gm/theme-colors': ({ dictionary }) => {
        const themes = Object.fromEntries(
          THEMES.map((theme) => [
            theme,
            Object.fromEntries(
              dictionary.allTokens
                .filter(isTheme(theme))
                .map((token) => [token.name, token.$value]),
            ),
          ]),
        );
        return `${JSON.stringify(themes, null, 2)}\n`;
      },

      'gm/theme': ({ dictionary, options }) => `${HEADER}
/*
 * An example, not part of the package. A theme an app writes itself looks the same, and
 * can load in any order: the defaults are in :where(), so this wins either way.
 */
[data-theme="${options.theme}"] {
${variables(dictionary)}
}
`,
    },
  },
  platforms: {
    css: {
      transforms: ['name/gm', 'fontFamily/gm'],
      files: [
        {
          destination: 'primitives.css',
          format: 'gm/declare',
          filter: (token) => isPrimitive(token) && !isRadiusStep(token) && !isSpacingStep(token),
          options: { selector: PRIMITIVES },
        },
        { destination: 'radius.css', format: 'gm/radius', filter: isRadius },
        { destination: 'space.css', format: 'gm/space', filter: isSpacing },
        { destination: 'semantic.css', format: 'gm/semantic', filter: isRoleColor },
        {
          destination: 'typography.css',
          format: 'gm/declare',
          filter: isTypography,
          options: { selector: THEMED },
        },
        { destination: 'motion.css', format: 'gm/motion', filter: isMotion },
        {
          destination: 'theme.css',
          format: 'gm/tailwind',
          filter: (token) =>
            isRoleColor(token) ||
            isRadiusStep(token) ||
            isSpacingBase(token) ||
            isFontFamily(token) ||
            isFontWeight(token) ||
            isScrimOpacity(token),
        },
        {
          destination: 'colors.json',
          format: 'gm/colors',
          filter: (token) => isRoleColor(token) || isColorPrimitive(token),
        },
        { destination: 'scrim.css', format: 'gm/scrim', filter: isScrimOpacity },
        {
          destination: 'themeable.json',
          format: 'gm/themeable',
          // Only the spacing base: a single step would only change var(--gm-space-4), not p-4
          filter: (token) =>
            isRadius(token) ||
            isSpacingBase(token) ||
            isScrimOpacity(token) ||
            isFontFamily(token) ||
            isFontWeight(token),
        },
        { destination: 'themes/colors.json', format: 'gm/theme-colors', filter: isThemeColor },
        ...THEMES.map((theme) => ({
          destination: `themes/${theme}.css`,
          format: 'gm/theme',
          filter: isTheme(theme),
          options: { theme },
        })),
      ],
    },
  },
};

/**
 * Builds the token CSS from the source, in memory. Returns each file's contents keyed by
 * its path under `tokens/`. Throws when two tokens end up with the same CSS name, or a
 * theme sets something other than a primitive or a role colour.
 */
export const buildTokenCss = async (): Promise<Map<string, string>> => {
  const styleDictionary = new StyleDictionary(CONFIG);
  await styleDictionary.hasInitialized;

  const { allTokens } = await styleDictionary.getPlatformTokens('css');
  const themeable = new Set(
    allTokens
      .filter((token) => isPrimitive(token) || isRoleColor(token))
      .map((token) => token.name),
  );
  const seen = new Map<string, string>();

  for (const token of allTokens) {
    const path = token.path.join('.');
    const [layer, theme] = token.path;

    // Themes reuse the defaults' names on purpose, so names only have to be unique
    // within the defaults and within each theme
    const scope = layer === 'themes' ? theme : '';
    const other = seen.get(`${scope} ${token.name}`);
    if (other) {
      throw new Error(`\`${path}\` and \`${other}\` both become --${token.name}`);
    }
    seen.set(`${scope} ${token.name}`, path);

    // Guarded theming: a theme can change colours and the scales a theme is allowed to
    // change, and every role it ends up with is held to the same contrast checks as the
    // defaults. Typography and motion, reduced motion included, stay out of its reach.
    if (layer === 'themes' && !themeable.has(token.name)) {
      throw new Error(
        `\`${path}\` isn't a primitive or a role colour, which is all a theme can set`,
      );
    }
  }

  const outputs = await styleDictionary.formatPlatform('css');
  return new Map(outputs.map(({ destination, output }) => [destination ?? '', String(output)]));
};
