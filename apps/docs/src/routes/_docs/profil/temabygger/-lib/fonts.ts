/**
 * Fonts in the theme builder. The files never leave the browser: the preview reads them
 * through blob URLs, and the export points at paths the app hosts the files under.
 */

export const FONT_ROLES = ['text', 'display'] as const;
export type FontRole = (typeof FONT_ROLES)[number];

export const FONT_ROLE_LABELS: Record<FontRole, string> = {
  text: 'Tekst',
  display: 'Overskrifter',
};

export const FONT_FILE_TYPES = ['.woff2', '.woff', '.ttf', '.otf'];

/** A number, or `variable` for a file that has every weight in it */
export type FontWeight = number | 'variable';

export type FontFile = { file: File; weight: FontWeight; italic: boolean };

/** What the theme gets for one role: the name it's known by and its files */
export type ThemeFont = { family: string; files: Array<FontFile> };

export const WEIGHT_LABELS: Record<number, string> = {
  100: 'Thin',
  200: 'Extra Light',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'Semibold',
  700: 'Bold',
  800: 'Extra Bold',
  900: 'Black',
};

/** The weights a theme can set, `--gm-font-weight-*`, and what Grunnmuren has them at */
export const DEFAULT_WEIGHTS = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
};
export type WeightToken = keyof typeof DEFAULT_WEIGHTS;
export type ThemeWeights = Record<WeightToken, number>;
export const WEIGHT_TOKENS = Object.keys(DEFAULT_WEIGHTS) as Array<WeightToken>;

/**
 * The weights each role is drawn in. Without a file for one, the browser fakes it from
 * another weight. Text is regular and `font-medium`, the headings that use the display
 * font are semibold.
 */
const NEEDED_WEIGHTS: Record<FontRole, Array<WeightToken>> = {
  text: ['regular', 'medium'],
  display: ['semibold'],
};

/** The weights OBOS Text and OBOS Display come in */
export const OBOS_WEIGHTS: Record<FontRole, Array<number>> = {
  text: [400, 500, 700],
  display: [500, 600],
};

/** What a role is drawn in with the theme's weights, without duplicates */
export const neededWeights = (role: FontRole, weights: ThemeWeights) => [
  ...new Set(NEEDED_WEIGHTS[role].map((token) => weights[token])),
];

// The compound names before the plain ones, or ExtraBold would read as Bold
const WEIGHT_NAMES: Array<[RegExp, number]> = [
  [/thin|hairline/, 100],
  [/(extra|ultra)-?light/, 200],
  [/light/, 300],
  [/medium/, 500],
  [/(semi|demi)-?bold/, 600],
  [/(extra|ultra)-?bold/, 800],
  [/black|heavy/, 900],
  [/bold/, 700],
];

// A segment of the file name that's only about weight and style, like SemiBoldItalic
const STYLE_SEGMENT =
  /^(?:thin|hairline|(?:extra|ultra)?light|regular|normal|book|roman|medium|(?:semi|demi|extra|ultra)?bold|black|heavy|italic|oblique|variable(?:font)?|vf)+$/i;

/**
 * `GT-America-Standard-SemiBoldItalic.woff2` as `{ family: 'GT America Standard', style:
 * 'semibolditalic' }`. The weight and style are read from the end of the name only, so a
 * family called Black Ops One isn't taken for weight 900.
 */
const parseFileName = (fileName: string) => {
  const stem = fileName.replace(/\.[^.]+$/, '');
  const parts = stem
    .replace(/\[.*\]/, '')
    .split(/[-_ ]/)
    .filter(Boolean);
  let end = parts.length;
  while (end > 1 && STYLE_SEGMENT.test(parts[end - 1] ?? '')) {
    end--;
  }
  return {
    family: parts.slice(0, end).join(' '),
    style: parts.slice(end).join('').toLowerCase(),
    // Variable fonts are named like `Assistant[wght].ttf` or `Inter-VariableFont.woff2`
    isVariable: /\[.*wght.*\]/i.test(stem),
  };
};

/** `Assistant-SemiBold.woff2` is 600, and a file without a weight in its name is Regular */
export const guessWeight = (fileName: string): FontWeight => {
  const { style, isVariable } = parseFileName(fileName);
  if (isVariable || /variable|vf/.test(style)) {
    return 'variable';
  }
  return WEIGHT_NAMES.find(([pattern]) => pattern.test(style))?.[1] ?? 400;
};

export const guessItalic = (fileName: string) =>
  /italic|oblique/.test(parseFileName(fileName).style);

/** Letters, digits, spaces, `-` and `_`: a name that's safe in CSS and in a theme file */
export const toFamilyName = (input: string) =>
  input
    .replaceAll(/[^\p{L}\p{N} _-]+/gu, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();

/** `Nunito Sans` from `NunitoSans-SemiBoldItalic.woff2` */
export const guessFamily = (fileName: string) =>
  toFamilyName(parseFileName(fileName).family.replaceAll(/(\p{Ll})(\p{Lu})/gu, '$1 $2'));

const FORMATS: Record<string, string> = {
  woff2: 'woff2',
  woff: 'woff',
  ttf: 'truetype',
  otf: 'opentype',
};

const format = (fileName: string) => FORMATS[fileName.split('.').pop()?.toLowerCase() ?? ''];

/** A string in double quotes for CSS */
const cssString = (value: string) => `"${value.replaceAll(/["\\]/g, '\\$&')}"`;

/** One `@font-face` per file. `src` is where the file is: a blob URL or a path in the app */
export const fontFaceCss = (family: string, files: Array<FontFile>, src: (file: File) => string) =>
  files
    .map(({ file, weight, italic }) => {
      const hint = format(file.name);
      return `@font-face {
  font-family: ${cssString(family)};
  src: url(${cssString(src(file))})${hint ? ` format(${cssString(hint)})` : ''};
  font-weight: ${weight === 'variable' ? '100 900' : weight};
  font-style: ${italic ? 'italic' : 'normal'};
  font-display: swap;
}
`;
    })
    .join('\n');

/** The family as a font-family token: the name first, then the browser's own sans-serif */
export const familyToken = (family: string) => `${cssString(family)}, sans-serif`;

/** The weights a role needs that none of its upright files has */
export const missingWeights = (role: FontRole, files: Array<FontFile>, weights: ThemeWeights) =>
  files.some(({ weight, italic }) => weight === 'variable' && !italic)
    ? []
    : neededWeights(role, weights).filter(
        (needed) => !files.some(({ weight, italic }) => weight === needed && !italic),
      );

/** Where the export expects the app to put the files, next to the theme's CSS */
export const exportPath = (file: File) => `./fonts/${file.name}`;
