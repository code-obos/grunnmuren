import { describe, expect, test } from 'vitest';

import { CONTRAST_PAIRS, contrastRatio } from '../theme/contrast.mjs';
import { buildTheme, generateRole } from '../theme/index.mjs';
import colors from '../tokens/colors.json' with { type: 'json' };

const VARIANTS = colors.roles[0].groups.flatMap(({ tokens }) =>
  tokens.map(({ path }) => path.split('.')[1]),
);

// One role's pairs by variant, `text-default` on `background-default`
const PAIRS = CONTRAST_PAIRS.filter(({ foreground }) => foreground.startsWith('primary.')).map(
  (pair) => ({
    ...pair,
    foreground: pair.foreground.split('.')[1],
    background: pair.background.split('.')[1],
  }),
);

// Grunnmuren's own, the edges of the colour wheel, the extremes of lightness and grey
const COLORS = [
  '#0047BA',
  '#008761',
  '#C0385D',
  '#E8A74A',
  '#2D3A26',
  '#FF0000',
  '#00FF00',
  '#0000FF',
  '#FFFF00',
  '#00FFFF',
  '#FF00FF',
  '#FFFFFF',
  '#000000',
  '#333333',
  '#F5E6C8',
];

describe('generateRole', () => {
  test('returns every variant a role has', () => {
    expect(Object.keys(generateRole('#2d3a26'))).toEqual(VARIANTS);
  });

  test.for(COLORS)('%s holds every contrast pair', (color) => {
    const role = generateRole(color);
    const failing = PAIRS.filter(
      ({ foreground, background, minimum }) =>
        contrastRatio(role[foreground], role[background]) < minimum,
    );
    expect(failing).toEqual([]);
  });

  test('a colour already at the target lightness comes back as base-default', () => {
    expect(generateRole('#0047BA')['base-default']).toBe('#0047BA');
  });

  test('a grey stays grey', () => {
    for (const color of Object.values(generateRole('#333333'))) {
      const [red, green, blue] = (color.slice(1).match(/../g) ?? []).map((pair) =>
        Number.parseInt(pair, 16),
      );
      expect(Math.max(red, green, blue) - Math.min(red, green, blue)).toBeLessThanOrEqual(1);
    }
  });

  test('takes rgb() too', () => {
    expect(generateRole('rgb(0 71 186)')).toEqual(generateRole('#0047BA'));
  });

  test('throws on something that is not a colour', () => {
    expect(() => generateRole('blue')).toThrow('Expected a hex or rgb() colour');
  });

  test('builds to a theme without contrast warnings', () => {
    const { errors, contrast } = buildTheme(
      { primary: generateRole('#2d3a26'), accent: generateRole('#8b674b') },
      { name: 'generert' },
    );
    expect(errors).toEqual([]);
    expect(contrast.filter(({ passes }) => !passes)).toEqual([]);
  });

  test('the default base is dark', () => {
    expect(generateRole('#E8A74A', { base: 'dark' })).toEqual(generateRole('#E8A74A'));
  });

  test('throws on an unknown base', () => {
    // @ts-expect-error not a base
    expect(() => generateRole('#E8A74A', { base: 'medium' })).toThrow("Expected base to be 'dark'");
  });
});

describe('generateRole with a light base', () => {
  const LIGHT_COLORS = ['#E8A74A', '#F2C94C', '#F5A623'];
  const STRONG_SIDE = [
    'border-default',
    'border-strong',
    'text-subtle',
    'text-default',
    'base-default',
    'base-hover',
    'base-active',
    'base-contrast-subtle',
    'base-contrast-default',
  ];

  // A base this light can't be 3:1 on white, so the button on the page is the one pair that
  // doesn't hold. Warning's own colours fail it too.
  const isButtonOnPage = ({ rule }: { rule: string }) => rule === 'button on page';

  test.for(LIGHT_COLORS)('%s holds every contrast pair but the button on the page', (color) => {
    const { errors, contrast } = buildTheme(
      { warning: generateRole(color, { base: 'light' }) },
      { name: 'generert' },
    );
    const failing = contrast.filter(({ passes }) => !passes);
    expect(errors).toEqual([]);
    expect(failing.filter((pair) => !isButtonOnPage(pair))).toEqual([]);
  });

  test('base-default comes back as the colour that went in', () => {
    expect(generateRole('#E8A74A', { base: 'light' })['base-default']).toBe('#E8A74A');
    expect(generateRole('#F2C94C', { base: 'light' })['base-default']).toBe('#F2C94C');
  });

  test('hover and active step darker from base-default', () => {
    const role = generateRole('#E8A74A', { base: 'light' });
    const luminance = (color: string) => contrastRatio(color, '#000000');
    expect(luminance(role['base-hover'])).toBeLessThan(luminance(role['base-default']));
    expect(luminance(role['base-active'])).toBeLessThan(luminance(role['base-hover']));
  });

  test('the text on the base is dark', () => {
    const role = generateRole('#E8A74A', { base: 'light' });
    expect(contrastRatio(role['base-contrast-default'], '#FFFFFF')).toBeGreaterThan(10);
    expect(contrastRatio(role['base-contrast-subtle'], '#FFFFFF')).toBeGreaterThan(10);
  });

  test('only the strong side differs from the dark base', () => {
    const dark = generateRole('#E8A74A');
    const light = generateRole('#E8A74A', { base: 'light' });
    const changed = Object.keys(dark).filter((variant) => light[variant] !== dark[variant]);
    expect(changed.toSorted()).toEqual([...STRONG_SIDE].toSorted());
  });
});

describe('generateRole with an auto base', () => {
  test.for(['#E8A74A', '#F2C94C'])('%s gets the light base', (color) => {
    expect(generateRole(color, { base: 'auto' })).toEqual(generateRole(color, { base: 'light' }));
  });

  // #8A5A00 has warning's hue but is dark enough for white text
  test.for(['#002169', '#0047BA', '#C0385D', '#8A5A00'])('%s gets the dark base', (color) => {
    expect(generateRole(color, { base: 'auto' })).toEqual(generateRole(color, { base: 'dark' }));
  });

  test('anything but dark, light or auto throws', () => {
    // @ts-expect-error not a base
    expect(() => generateRole('#0047BA', { base: 'medium' })).toThrow(/auto/);
  });
});
