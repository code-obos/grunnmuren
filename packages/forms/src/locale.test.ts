import { expect, test } from 'vitest';

import { marketFor, toLocale } from './locale';

test.each([
  ['sv-SE', 'sv'],
  ['nb-NO', 'nb'],
  ['nn-NO', 'nb'],
  ['en-GB', 'nb'],
  ['de-DE', 'nb'],
] as const)('%s gets %s', (tag, locale) => {
  expect(toLocale(tag)).toBe(locale);
});

test('only sv is the Swedish market', () => {
  expect(marketFor('sv')).toBe('se');
  expect(marketFor('nb')).toBe('no');
});
