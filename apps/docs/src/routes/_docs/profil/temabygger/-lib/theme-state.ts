import colors from '@obosbbl/grunnmuren-tailwind/colors.json';
import {
  buildTheme,
  CONTRAST_PAIRS,
  contrastRatio,
  generateRole,
  toThemeName,
} from '@obosbbl/grunnmuren-tailwind/theme';
import { type SetStateAction, useEffect, useMemo, useState } from 'react';

import {
  exportPath,
  FONT_ROLES,
  type FontRole,
  type FontFile,
  type FontWeight,
  DEFAULT_WEIGHTS,
  fontFaceCss,
  familyToken,
  guessFamily,
  guessItalic,
  guessWeight,
  type ThemeFont,
  type ThemeWeights,
  toFamilyName,
  type WeightToken,
  WEIGHT_TOKENS,
} from './fonts';

export type Role = (typeof colors.roles)[number]['role'];
export type RoleColors = Record<string, string>;

export const ROLE_LABELS: Record<Role, string> = {
  primary: 'Primary',
  accent: 'Accent',
  neutral: 'Neutral',
  info: 'Information',
  success: 'Success',
  warning: 'Warning',
  danger: 'Error',
};

// The order the design has them in, brand roles first
export const ROLES = Object.keys(ROLE_LABELS) as Array<Role>;

/** The roles that make up a brand's identity */
export const BRAND_ROLES = ['primary', 'accent', 'neutral'] as const satisfies Array<Role>;
export type BrandRole = (typeof BRAND_ROLES)[number];

/** The roles that carry a meaning (info, success, warning, danger), also set with one colour each */
export const STATUS_ROLES = ROLES.filter((role) => !(BRAND_ROLES as Array<Role>).includes(role));

/** `{ group: 'surface', variants: ['surface-default', …] }`, the same for every role */
export const GROUPS = colors.roles[0].groups.map(({ group, tokens }) => ({
  group,
  variants: tokens.map(({ path }) => path.split('.')[1]),
}));

export const DEFAULTS = Object.fromEntries(
  colors.roles.map(({ role, groups }) => [
    role,
    Object.fromEntries(
      groups.flatMap(({ tokens }) => tokens.map(({ path, value }) => [path.split('.')[1], value])),
    ),
  ]),
) as Record<Role, RoleColors>;

const DEFAULT_BASE_COLORS = Object.fromEntries(
  ROLES.map((role) => [role, DEFAULTS[role]['base-default']]),
) as Record<Role, string>;

export type Mode = 'generate' | 'manual';

/** Grunnmuren's `--gm-radius-base` in px. Every `rounded-*` step is a multiple of it */
export const DEFAULT_RADIUS = 4;

/** Grunnmuren's `--gm-space-base` in px. Every `p-*`, `m-*`, `gap-*` and so on is a multiple of it */
export const DEFAULT_SPACING = 4;

/** Grunnmuren's `--gm-opacity-scrim`, how dark the page gets behind a Modal or Drawer */
export const DEFAULT_SCRIM = 0.25;

/** `0` or `0.5rem`, what the theme file and the CSS get for a length in px */
const toRem = (px: number) => (px === 0 ? '0' : `${px / 16}rem`);

/** The weights the theme sets differently from Grunnmuren, which are all a theme file needs */
const changedWeights = (weights: ThemeWeights) =>
  WEIGHT_TOKENS.filter((token) => weights[token] !== DEFAULT_WEIGHTS[token]);

export type ContrastFailure = { background: string; ratio: number; minimum: number };

const HEX = /^#?[\da-f]{6}$/i;

/** `#2D3A26` from `2d3a26` or `#2d3a26`, or undefined for anything else */
export const toHex = (value: string) => {
  const trimmed = value.trim();
  if (!HEX.test(trimmed)) {
    return undefined;
  }
  return `#${trimmed.replace('#', '').toUpperCase()}`;
};

/** The theme name the preview uses, so a theme called something odd can't take over the page */
export const PREVIEW_THEME = 'temabygger-forhandsvisning';

/**
 * What the preview calls an uploaded family. @font-face is global, so a font uploaded as
 * `OBOSText` or `Georgia` would otherwise replace that font on the whole docs site.
 */
const previewFamily = (index: number) => `temabygger-font-${index + 1}`;

/** Files have no id, so a weight set by hand is kept by what makes the file the same file */
const fileKey = (file: File) => `${file.name}:${file.size}:${file.lastModified}`;

const NO_FILES: Record<FontRole, Array<File>> = { text: [], display: [] };

/**
 * A blob URL for each file, made the first time it's asked for. They're revoked when a file
 * is removed and when the builder goes away, so the files don't stay in memory.
 */
const useBlobUrls = () => {
  const [urls] = useState(() => new Map<File, string>());
  useEffect(
    () => () => {
      for (const url of urls.values()) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    },
    [urls],
  );
  // The same functions every render, so the preview CSS only changes with the fonts
  return useMemo(
    () => ({
      get: (file: File) => {
        const existing = urls.get(file);
        if (existing) {
          return existing;
        }
        const url = URL.createObjectURL(file);
        urls.set(file, url);
        return url;
      },
      revoke: (file: File) => {
        const url = urls.get(file);
        if (url) {
          URL.revokeObjectURL(url);
          urls.delete(file);
        }
      },
    }),
    [urls],
  );
};

export const useThemeBuilder = () => {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<Mode>('generate');
  const [baseColors, setBaseColors] = useState(DEFAULT_BASE_COLORS);
  // Kept when going back to Generer, so a value from the design manual isn't lost
  const [overrides, setOverrides] = useState<Partial<Record<Role, RoleColors>>>({});
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [spacing, setSpacing] = useState(DEFAULT_SPACING);
  const [scrim, setScrim] = useState(DEFAULT_SCRIM);
  const [fontFiles, setFontFiles] = useState(NO_FILES);
  // Only what's set by hand. The rest is guessed from the file names
  const [fontFamilies, setFontFamilies] = useState<Partial<Record<FontRole, string>>>({});
  const [fontWeights, setFontWeights] = useState<Record<string, FontWeight>>({});
  // What font-normal, font-medium and so on are, not the weight of an uploaded file
  const [weights, setWeights] = useState<ThemeWeights>(DEFAULT_WEIGHTS);

  const fontUrls = useBlobUrls();

  // Only the roles with files, since a family without its files would fall back to sans-serif
  const fonts = useMemo(
    () =>
      Object.fromEntries(
        FONT_ROLES.filter((role) => fontFiles[role].length > 0).map((role) => [
          role,
          {
            family:
              toFamilyName(fontFamilies[role] ?? '') ||
              guessFamily(fontFiles[role][0]?.name ?? '') ||
              'Egen font',
            files: fontFiles[role].map((file) => ({
              file,
              weight: fontWeights[fileKey(file)] ?? guessWeight(file.name),
              italic: guessItalic(file.name),
            })),
          },
        ]),
      ) as Partial<Record<FontRole, ThemeFont>>,
    [fontFiles, fontFamilies, fontWeights],
  );

  const generated = useMemo(
    () =>
      Object.fromEntries(
        ROLES.map((role) => {
          const color = baseColors[role];
          // Grunnmuren's own values until the base colour changes, since they aren't generated
          return [
            role,
            color === DEFAULT_BASE_COLORS[role]
              ? DEFAULTS[role]
              : generateRole(color, { base: 'auto' }),
          ];
        }),
      ) as Record<Role, RoleColors>,
    [baseColors],
  );

  const final = useMemo(
    () =>
      Object.fromEntries(
        ROLES.map((role) => [
          role,
          mode === 'manual' ? { ...generated[role], ...overrides[role] } : generated[role],
        ]),
      ) as Record<Role, RoleColors>,
    [generated, mode, overrides],
  );

  // Only what differs from Grunnmuren, which is what a theme file should have
  const tokens = useMemo(
    () =>
      Object.fromEntries([
        ...ROLES.flatMap((role) => {
          const changed = Object.entries(final[role]).filter(
            ([variant, color]) => color !== DEFAULTS[role][variant],
          );
          return changed.length > 0 ? [[role, Object.fromEntries(changed)]] : [];
        }),
        ...(radius === DEFAULT_RADIUS ? [] : [['radius', { base: toRem(radius) }]]),
        ...(spacing === DEFAULT_SPACING ? [] : [['spacing', { base: toRem(spacing) }]]),
        ...(scrim === DEFAULT_SCRIM ? [] : [['opacity', { scrim: String(scrim) }]]),
        ...(Object.keys(fonts).length === 0
          ? []
          : [
              [
                'font-family',
                Object.fromEntries(
                  Object.entries(fonts).map(([role, { family }]) => [role, familyToken(family)]),
                ),
              ],
            ]),
        ...(changedWeights(weights).length === 0
          ? []
          : [
              [
                'font-weight',
                Object.fromEntries(
                  changedWeights(weights).map((token) => [token, String(weights[token])]),
                ),
              ],
            ]),
      ]) as Record<string, Record<string, string>>,
    [final, radius, spacing, scrim, fonts, weights],
  );

  const themeName = toThemeName(name) || 'grunnmuren';
  const theme = useMemo(() => buildTheme(tokens, { name: themeName }), [tokens, themeName]);

  /**
   * One entry per family name, with every file uploaded under it. Text and display under the
   * same name are one family in the app's CSS, so the preview has to treat them as one too.
   */
  const families = useMemo(() => {
    const byName = new Map<string, Array<FontFile>>();
    for (const { family, files } of Object.values(fonts)) {
      const list = byName.get(family) ?? [];
      list.push(...files.filter(({ file }) => !list.some((other) => other.file === file)));
      byName.set(family, list);
    }
    return [...byName].map(([family, files], index) => ({
      family,
      files,
      preview: previewFamily(index),
    }));
  }, [fonts]);

  // The theme with the @font-face rules for its fonts first, pointing at where the app puts them
  const exportCss = useMemo(
    () =>
      [
        ...families.map(({ family, files }) => fontFaceCss(family, files, exportPath)),
        theme.css,
      ].join('\n'),
    [families, theme.css],
  );

  // The same theme, but with the fonts under names of its own and read from the browser
  const previewCss = useMemo(() => {
    const previewTokens =
      families.length === 0
        ? tokens
        : {
            ...tokens,
            'font-family': Object.fromEntries(
              Object.entries(fonts).map(([role, { family }]) => [
                role,
                familyToken(families.find((other) => other.family === family)?.preview ?? ''),
              ]),
            ),
          };
    return [
      ...families.map(({ preview, files }) => fontFaceCss(preview, files, fontUrls.get)),
      buildTheme(previewTokens, { name: PREVIEW_THEME }).css,
    ].join('\n');
  }, [families, fonts, tokens, fontUrls.get]);

  // Every pair, Grunnmuren's own values included, not just the ones the theme changes
  const contrastFailures = useMemo(() => {
    const failures = new Map<string, Array<ContrastFailure>>();
    for (const { foreground, background, minimum } of CONTRAST_PAIRS) {
      const [role, fgVariant] = foreground.split('.') as [Role, string];
      const bgVariant = background.split('.')[1];
      const ratio = contrastRatio(final[role][fgVariant], final[role][bgVariant]);
      if (ratio < minimum) {
        failures.set(foreground, [
          ...(failures.get(foreground) ?? []),
          { background: bgVariant, ratio, minimum },
        ]);
      }
    }
    return failures;
  }, [final]);

  const setOverride = (role: Role, variant: string, color: string | undefined) => {
    setOverrides((current) => {
      const { [variant]: _removed, ...rest } = current[role] ?? {};
      const next =
        color && color !== generated[role][variant] ? { ...rest, [variant]: color } : rest;
      const { [role]: _role, ...others } = current;
      return Object.keys(next).length > 0 ? { ...others, [role]: next } : others;
    });
  };

  return {
    name,
    setName,
    themeName,
    mode,
    setMode,
    baseColors,
    setBaseColor: (role: Role, color: string) =>
      setBaseColors((current) => ({ ...current, [role]: color })),
    isDefaultBaseColor: (role: Role) => baseColors[role] === DEFAULT_BASE_COLORS[role],
    overrides,
    setOverride,
    resetOverrides: () => setOverrides({}),
    radius,
    // NumberField gives NaN when it's emptied, which counts as Grunnmuren's own value
    setRadius: (px: number) => setRadius(Number.isNaN(px) ? DEFAULT_RADIUS : px),
    spacing,
    setSpacing,
    scrim,
    // Steps of 0.05 add up to 0.35000000000000003, so it's rounded to what the slider shows
    setScrim: (opacity: number) => setScrim(Math.round(opacity * 100) / 100),
    fonts,
    /** Every file in the family a role uses, the other role's too when they share a name */
    familyFiles: (role: FontRole) =>
      families.find(({ family }) => family === fonts[role]?.family)?.files ?? [],
    fontFiles,
    fontFamilies,
    // FileUpload hands over the files or an update, like a state setter
    setFontFiles: (role: FontRole, files: SetStateAction<Array<File>>) => {
      const next = typeof files === 'function' ? files(fontFiles[role]) : files;
      for (const file of fontFiles[role]) {
        if (!next.includes(file)) {
          fontUrls.revoke(file);
        }
      }
      setFontFiles({ ...fontFiles, [role]: next });
    },
    setFontFamily: (role: FontRole, family: string) =>
      setFontFamilies((current) => ({ ...current, [role]: family })),
    setFontWeight: (file: File, weight: FontWeight) =>
      setFontWeights((current) => ({ ...current, [fileKey(file)]: weight })),
    weights,
    hasChangedWeights: changedWeights(weights).length > 0,
    setWeight: (token: WeightToken, weight: number) =>
      setWeights((current) => ({ ...current, [token]: weight })),
    resetWeights: () => setWeights(DEFAULT_WEIGHTS),
    generated,
    final,
    tokens,
    theme,
    exportCss,
    previewCss,
    contrastFailures,
  };
};

export type ThemeBuilder = ReturnType<typeof useThemeBuilder>;
