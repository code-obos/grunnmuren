import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { describe, expect, test } from 'vitest';

import colors from '../tokens/colors.json' with { type: 'json' };
import {
  findBrokenTokenReferences,
  loadDataColorCustomProperties,
  loadRootCustomProperties,
  formatDeclarations,
  getGrunnmurenTokens,
  loadThemeCustomProperties,
  resolveToken,
  resolveUtility,
} from './design-system.ts';
import { legacyPalette } from './legacy-palette.ts';
import { utilityPairs, type UtilityPair } from './utility-pairs.ts';

type MappedPair = UtilityPair & { to: string };

const isMapped = (pair: UtilityPair): pair is MappedPair => pair.to != null;

const mappedPairs = utilityPairs.filter(isMapped);
const renamedPairs = mappedPairs.filter((pair) => pair.change == null);
const changedPairs = mappedPairs.filter((pair) => pair.change != null);
const pendingPairs = utilityPairs.filter((pair) => !isMapped(pair));

const declarationsFor = async (candidate: string) =>
  formatDeclarations(await resolveUtility(candidate));

describe('utility parity', () => {
  test.for(renamedPairs)('$from computes the same as $to', async ({ from, to }) => {
    expect(await declarationsFor(from)).toEqual(await declarationsFor(to));
  });

  test.for(changedPairs)('$from differs from $to: $change', async ({ from, to }) => {
    expect(await declarationsFor(from)).not.toEqual(await declarationsFor(to));
  });

  // The pairs are the point of the file, so the ones still waiting on a token show up
  // in the run instead of only living in a comment.
  for (const { from, change } of pendingPairs) {
    // oxlint-disable-next-line vitest/warn-todo
    test.todo(`${from} -> ? (${change})`);
  }

  // A candidate that doesn't compile resolves to nothing, which would make the
  // assertions above pass against an empty list. `resolveUtility` throws instead.
  test('a utility that does not exist throws', async () => {
    await expect(resolveUtility('bg-not-a-real-color')).rejects.toThrow(
      'does not compile to anything',
    );
  });

  // Variants that only touch the selector would otherwise collapse into the same
  // declarations, so a pair with the wrong variant on `to` would pass as a rename
  test('variants that only change the selector are kept apart', async () => {
    expect(await declarationsFor('hover:bg-blue')).not.toEqual(
      await declarationsFor('focus-visible:bg-blue'),
    );
  });
});

describe('computed values', () => {
  // Snapshotting what the utilities compile to today is what turns a token change
  // into a reviewable diff instead of a silently different button.
  test.for(utilityPairs)('$from', async ({ from }) => {
    expect(await declarationsFor(from)).toMatchSnapshot();
  });

  test('the token set matches the snapshot', async () => {
    expect(await getGrunnmurenTokens()).toMatchSnapshot();
  });

  test('no token points at a token that does not exist', async () => {
    expect(await findBrokenTokenReferences()).toEqual([]);
  });
});

// The full role tokens, the short ones `data-color` points at a role, and the scrim,
// which is worked out from the neutral role
const ROLE_TOKEN =
  /^--color-(((primary|accent|neutral|success|danger|warning|info)-)?(background|surface|border|text|base)-|scrim$)/;

describe('ported primitives', () => {
  test.for(Object.entries(legacyPalette))('%s survives as %s', async ([legacy, primitive]) => {
    expect(await resolveToken(primitive)).toBe(await resolveToken(legacy));
  });

  // Otherwise a colour added to the palette later would never get checked above
  test('every colour in the palette is accounted for', async () => {
    const palette = Object.keys(await getGrunnmurenTokens()).filter(
      (token) => token.startsWith('--color-') && !ROLE_TOKEN.test(token),
    );
    expect(palette.toSorted()).toEqual(Object.keys(legacyPalette).toSorted());
  });
});

const SHORT_COLOR_TOKEN = /^--color-(background|surface|border|text|base)-/;
const shortColors = Object.keys(await getGrunnmurenTokens())
  .filter((token) => SHORT_COLOR_TOKEN.test(token))
  .map((token) => token.replace('--color-', ''));

describe('theme seam', () => {
  // Without data-color the short tokens are primary, so a component written against
  // them looks the same as one written against primary today
  test.for(shortColors)('bg-%s is primary without data-color', async (name) => {
    expect(await declarationsFor(`bg-${name}`)).toEqual(
      await declarationsFor(`bg-primary-${name}`),
    );
  });

  // A component written against the short tokens takes the colour of whichever role it
  // sits in, the status roles too. A short token missing from a role would quietly keep
  // primary's colour.
  test.for(colors.roles.map(({ role }) => role))(
    'data-color="%s" points every short token at the role',
    async (role) => {
      const dataColor = await loadDataColorCustomProperties(role);
      for (const name of shortColors) {
        expect(await resolveToken(`--gm-color-${name}`, dataColor)).toBe(
          await resolveToken(`--gm-color-${role}-${name}`),
        );
      }
    },
  );

  // The contrast run checks every theme, which proves nothing if the theme never got
  // as far as the roles. The short tokens are worked out from the roles on the same
  // element, so they have to pick the theme up too.
  test('a theme reaches the roles and the short tokens', async () => {
    const froenHage = await loadThemeCustomProperties('froen-hage');
    expect(await resolveToken('--gm-color-primary-base-default', froenHage)).toBe('#2d3a26');
    expect(await resolveToken('--gm-color-base-default', froenHage)).toBe('#2d3a26');
  });

  // Reduced motion is one of the things a theme must not be able to turn off, and an app's
  // own theme never goes through our build. So the block itself has to win: on every
  // [data-theme], where a theme sets its durations, and over a theme that comes later.
  test('reduced motion wins over any theme', async () => {
    const css = await readFile(resolve(import.meta.dirname, '../tokens/motion.css'), 'utf8');
    const reducedMotion = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    const durations = [...(await loadRootCustomProperties()).keys()].filter((token) =>
      token.startsWith('--gm-duration-'),
    );

    expect(reducedMotion).toMatch(/:root,\s*\[data-theme\]\s*\{/);
    expect(durations.length).toBeGreaterThan(0);
    for (const duration of durations) {
      expect(reducedMotion).toContain(`${duration}: 0.01ms !important;`);
    }
  });
});

// `calc(0.25 * 100%)` worked out to `25%`, so it compares with what Tailwind writes for /25
const evaluatePercent = (value: string) =>
  value.replace(/calc\(([\d.]+) \* 100%\)/, (_, opacity: string) => `${Number(opacity) * 100}%`);

describe('scrim', () => {
  // Modal and Drawer used bg-neutral-base-default/25 before they had a token
  test('bg-scrim is what Modal and Drawer had before', async () => {
    const before = (await resolveUtility('bg-neutral-base-default/25')).at(-1);
    expect(evaluatePercent(await resolveToken('--color-scrim'))).toBe(before?.value);
  });

  test("a theme's opacity reaches bg-scrim", async () => {
    const theme = new Map([['--gm-opacity-scrim', '0.6']]);
    expect(evaluatePercent(await resolveToken('--color-scrim', theme))).toContain(' 60%,');
  });
});

const source = JSON.parse(
  await readFile(resolve(import.meta.dirname, '../tokens/source/grunnmuren-tokens.json'), 'utf8'),
);
// The steps `rounded-*` reads. base is what they're made from, none and full are fixed.
const RADIUS_STEPS: Array<[string, number]> = Object.entries(source.primitives.radius)
  .filter(([step]) => !step.startsWith('$') && !['base', 'none', 'full'].includes(step))
  .map(([step, token]) => [step, Number.parseFloat((token as { $value: string }).$value)]);

// A step resolves to `calc(0.25rem * 1.5)`, so it's worked out to compare by the length
const toRem = (value: string) => {
  const [, rem, factor = '1'] = /^(?:calc\()?([\d.]+)rem(?: \* ([\d.]+)\))?$/.exec(value) ?? [];
  if (rem == null) {
    throw new Error(`Can't read \`${value}\` as rem`);
  }
  return Number(rem) * Number(factor);
};

describe('radius', () => {
  test('there are steps to check', () => {
    expect(RADIUS_STEPS.length).toBeGreaterThan(0);
  });

  // Working the steps out from the base must not move a single corner
  test.for(RADIUS_STEPS)('rounded-%s is the same as in the source', async ([step, rem]) => {
    expect(toRem(await resolveToken(`--radius-${step}`))).toBeCloseTo(rem);
  });

  // What a tenant does: one value, and the whole scale follows
  test.for(RADIUS_STEPS)("a theme's base reaches rounded-%s", async ([step, rem]) => {
    const theme = new Map([['--gm-radius-base', '0.5rem']]);
    expect(toRem(await resolveToken(`--radius-${step}`, theme))).toBeCloseTo(rem * 2);
  });
});

describe('font family', () => {
  // A site's own fonts, in place of OBOS Text and OBOS Display
  test.for([
    ['--font-text', '--gm-font-family'],
    ['--font-display', '--gm-font-family-display'],
  ])("a theme's %s reaches %s", async ([tailwind, token]) => {
    const theme = new Map([[token, 'Assistant, sans-serif']]);
    expect(await resolveToken(tailwind, theme)).toBe('Assistant, sans-serif');
  });
});

describe('font weight', () => {
  const WEIGHTS = [
    ['--font-weight-normal', '--gm-font-weight-regular', '400'],
    ['--font-weight-medium', '--gm-font-weight-medium', '500'],
    ['--font-weight-semibold', '--gm-font-weight-semibold', '600'],
    ['--font-weight-bold', '--gm-font-weight-bold', '700'],
  ];

  // font-medium and friends must look the same as before they read the tokens
  test.for(WEIGHTS)('%s is %2$s by default', async ([tailwind, , weight]) => {
    expect(await resolveToken(tailwind)).toBe(weight);
  });

  test.for(WEIGHTS)("a theme's %2$s reaches %1$s", async ([tailwind, token]) => {
    const theme = new Map([[token, '800']]);
    expect(await resolveToken(tailwind, theme)).toBe('800');
  });
});

const TYPE_UTILITIES = [
  'heading-xl',
  'heading-l',
  'heading-m',
  'heading-s',
  'heading-xs',
  'lead',
  'lead-sm',
  'paragraph',
  'description',
];

describe('typography', () => {
  // The headings and leads scale with the viewport through the clamp() tokens, instead of
  // jumping at lg. The snapshot is what turns a change in the type scale into a diff.
  test.for(TYPE_UTILITIES)('%s', async (utility) => {
    expect(await declarationsFor(utility)).toMatchSnapshot();
  });

  test.for(TYPE_UTILITIES)('%s has no breakpoint step', async (utility) => {
    const declarations = await resolveUtility(utility);
    expect(declarations.filter(({ condition }) => condition !== '')).toEqual([]);
  });

  // The quote mark sits in ::before, so it has a condition of its own. What it mustn't
  // have is a media query: the mark follows the text size in em instead.
  test('blockquote', async () => {
    expect(await declarationsFor('blockquote')).toMatchSnapshot();
  });

  test('blockquote has no breakpoint step', async () => {
    const declarations = await resolveUtility('blockquote');
    expect(declarations.filter(({ condition }) => condition.includes('@media'))).toEqual([]);
  });
});

describe('spacing', () => {
  // Tailwind's own scale reads the base, so moving it to a token moved no utility
  test('--spacing is the base', async () => {
    expect(toRem(await resolveToken('--spacing'))).toBeCloseTo(0.25);
  });

  // What a tenant does: one value, and every p-*, m-*, gap-* and --gm-space-* follows
  test("a theme's base reaches the utilities and the steps", async () => {
    const theme = new Map([['--gm-space-base', '0.5rem']]);
    expect(toRem(await resolveToken('--spacing', theme))).toBeCloseTo(0.5);
    expect(toRem(await resolveToken('--gm-space-4', theme))).toBeCloseTo(2);
    expect(toRem(await resolveToken('--gm-space-2-5', theme))).toBeCloseTo(1.25);
  });

  test('the hairline stays 1px', async () => {
    const theme = new Map([['--gm-space-base', '0.5rem']]);
    expect(await resolveToken('--gm-space-px', theme)).toBe('1px');
  });
});
