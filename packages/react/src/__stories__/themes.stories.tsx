import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { expect, within } from 'storybook/test';

import { Badge } from '../badge';

const meta: Meta = {
  title: 'Temaer',
};

export default meta;

type PanelProps = {
  title: string;
  testId: string;
  theme?: string;
  color?: string;
  children?: ReactNode;
};

const Panel = ({ title, testId, theme, color, children }: PanelProps) => (
  <section
    data-theme={theme}
    data-color={color}
    className="bg-background-tinted text-text-default grid content-start gap-4 p-6"
  >
    <h2 className="heading-xs">{title}</h2>
    <div
      data-testid={testId}
      className="bg-base-default text-base-contrast-default rounded-lg px-4 py-3"
    >
      base-default
    </div>
    <div className="bg-surface-default border-border-default text-text-subtle rounded-lg border-2 px-4 py-3">
      surface-default
    </div>
    {children}
  </section>
);

// A theme the way an app writes one: primitives only, so the roles have to follow on
// their own. Loaded before Grunnmuren's CSS on purpose, since an app can't count on the
// order its CSS loads in.
const APP_THEME = `[data-theme='app'] { --gm-blue-900: #ff0000; --gm-radius-lg: 0px; }
[data-theme='app-radius'] { --gm-radius-base: 0.5rem; }
[data-theme='app-font'] { --gm-font-family: Georgia, serif; --gm-font-family-display: 'Courier New', monospace; }`;

const loadAppTheme = () => {
  if (document.getElementById('app-theme')) {
    return;
  }
  const style = document.createElement('style');
  style.id = 'app-theme';
  style.textContent = APP_THEME;
  document.head.prepend(style);
};

/**
 * Themes side by side on one page, which is what `data-theme` has to handle: a theme on part
 * of the page, `default` inside another theme, and `data-color` within a theme. The first
 * panel has no attributes, so it follows `theme` and `color` in the toolbar. The app theme
 * only sets primitives and loads before Grunnmuren, the way an app's own theme might.
 */
export const SideBySide: StoryObj = {
  render: () => (
    <div className="grid grid-cols-4 gap-4">
      <Panel title="fra toolbaren" testId="toolbar" />
      <Panel title="default" testId="default" theme="default" />
      <Panel title="froen-hage" testId="froen-hage" theme="froen-hage">
        <Panel title="data-color=neutral" testId="froen-hage-neutral" color="neutral" />
        <Panel title="default inni froen-hage" testId="nested" theme="default" />
      </Panel>
      <Panel title="data-color=accent" testId="accent" theme="default" color="accent" />
      <Panel title="apptema" testId="app" theme="app" />
      <Panel title="radius-base" testId="app-radius" theme="app-radius">
        <Panel title="default inni radius-base" testId="app-radius-nested" theme="default" />
      </Panel>
      <Panel title="font" testId="app-font" theme="app-font">
        <p data-testid="app-font-display" className="heading-m">
          Display
        </p>
        <p data-testid="app-font-heading-s" className="heading-s">
          heading-s
        </p>
        <Panel title="default inni font" testId="app-font-nested" theme="default">
          <p data-testid="app-font-nested-heading-s" className="heading-s">
            heading-s
          </p>
        </Panel>
      </Panel>
    </div>
  ),
  // The screenshot shows it, these say which value is the right one
  play: async ({ canvasElement }) => {
    loadAppTheme();
    const canvas = within(canvasElement);
    const style = (testId: string) => getComputedStyle(canvas.getByTestId(testId));

    await expect(style('default').backgroundColor).toBe('rgb(0, 33, 105)');
    await expect(style('froen-hage').backgroundColor).toBe('rgb(45, 58, 38)');
    // data-color inside a theme picks the theme's role. Frøen Hage leaves the neutral
    // fill to the core, so it's the core's grey
    await expect(style('froen-hage-neutral').backgroundColor).toBe('rgb(51, 51, 51)');
    // data-theme="default" inside another theme goes back to the defaults
    await expect(style('nested').backgroundColor).toBe('rgb(0, 33, 105)');
    await expect(style('accent').backgroundColor).toBe('rgb(0, 82, 76)');

    // The app's theme only sets --gm-blue-900 and --gm-radius-lg. The roles and rounded-lg
    // follow on that subtree, and it wins although it loaded first
    await expect(style('app').backgroundColor).toBe('rgb(255, 0, 0)');
    await expect(style('app').borderRadius).toBe('0px');

    // Without a theme rounded-lg is what it always was
    await expect(style('default').borderRadius).toBe('8px');
    // One base for the whole scale: rounded-lg is twice the base. data-theme="default"
    // inside it goes back to Grunnmuren's base, same as it does for the colours
    await expect(style('app-radius').borderRadius).toBe('16px');
    await expect(style('app-radius-nested').borderRadius).toBe('8px');

    // Without a theme the text is OBOS Text, as before
    await expect(style('default').fontFamily).toMatch(/^OBOSText,/);
    // The testId element has no font class, so this checks inherited text picks up the
    // theme's font too. The headings that use font-display get the theme's display font.
    await expect(style('app-font').fontFamily).toBe('Georgia, serif');
    await expect(style('app-font-display').fontFamily).toBe('"Courier New", monospace');
    await expect(style('app-font-nested').fontFamily).toMatch(/^OBOSText,/);
    // heading-s is display too, semibold like the bigger headings
    await expect(style('app-font-heading-s').fontFamily).toBe('"Courier New", monospace');
    await expect(style('app-font-nested-heading-s').fontFamily).toMatch(/^OBOSDisplay,/);
    await expect(style('app-font-nested-heading-s').fontWeight).toBe('600');
  },
};

type ColorToken = { name: string; group: string };

const ROLES = ['primary', 'accent', 'neutral', 'success', 'danger', 'warning', 'info'];
const HEX = /^#[0-9a-f]{3,8}$/i;

/**
 * The colour tokens as the stylesheet declares them, so the page can't drift from the
 * source. Primitives are the hex values on the default `:root`, the roles and the short
 * tokens come from the rules the semantic layer declares them in.
 */
const readColorTokens = () => {
  const primitives: Array<ColorToken> = [];
  const roles: Array<ColorToken> = [];
  const short: Array<ColorToken> = [];

  for (const sheet of document.styleSheets) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      // A stylesheet from another origin can't be read, and has no tokens of ours anyway
      continue;
    }

    for (const rule of rules) {
      if (!(rule instanceof CSSStyleRule) || !rule.selectorText.includes(':root')) {
        continue;
      }
      const { selectorText, style } = rule;

      for (const name of style) {
        if (!name.startsWith('--gm-')) {
          continue;
        }
        const value = style.getPropertyValue(name).trim();

        if (selectorText.includes('[data-theme="default"]') && HEX.test(value)) {
          primitives.push({ name, group: name.replace(/^--gm-/, '').replace(/-\d+$/, '') });
        } else if (selectorText.includes('[data-color="primary"]')) {
          short.push({ name, group: name.replace(/^--gm-color-/, '').split('-')[0] });
        } else if (name.startsWith('--gm-color-')) {
          const role = ROLES.find((candidate) => name.startsWith(`--gm-color-${candidate}-`));
          if (role) {
            roles.push({ name, group: role });
          }
        }
      }
    }
  }

  return { primitives, roles, short };
};

const groupBy = (tokens: Array<ColorToken>) => Map.groupBy(tokens, (token) => token.group);

const toHex = (color: string) => {
  const channels = color
    .match(/\d+(\.\d+)?/g)
    ?.slice(0, 3)
    .map(Number);
  return channels?.length === 3
    ? `#${channels.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`
    : color;
};

type SwatchProps = {
  name: string;
  /** Paints the swatch with a utility class instead of `var(name)` */
  className?: string;
};

const Swatch = ({ name, className }: SwatchProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState('');

  useLayoutEffect(() => {
    if (ref.current) {
      setValue(toHex(getComputedStyle(ref.current).backgroundColor));
    }
  }, []);

  return (
    <div className="flex items-center gap-3">
      <div
        ref={ref}
        className={`size-10 shrink-0 rounded-md border border-black/15 ${className ?? ''}`}
        style={className ? undefined : { backgroundColor: `var(${name})` }}
      />
      <div className="min-w-0 text-sm">
        <code className="block truncate">{name}</code>
        <span className="text-gray-dark">{value}</span>
      </div>
    </div>
  );
};

const TokenGroups = ({ title, tokens }: { title: string; tokens: Array<ColorToken> }) => (
  <section className="grid gap-6">
    <h2 className="heading-m">{title}</h2>
    {[...groupBy(tokens)].map(([group, members]) => (
      <div key={group} className="grid gap-3">
        <h3 className="heading-xs">{group}</h3>
        <div className="grid grid-cols-4 gap-4">
          {members.map(({ name }) => (
            <Swatch key={name} name={name} />
          ))}
        </div>
      </div>
    ))}
  </section>
);

// The toolbar sets data-theme and data-color on <html>. Counting the changes and using it
// as a key makes every swatch read its value again.
const useDocumentThemeVersion = () => {
  const [version, setVersion] = useState(0);

  useLayoutEffect(() => {
    const observer = new MutationObserver(() => setVersion((current) => current + 1));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-color'],
    });
    return () => observer.disconnect();
  }, []);

  return version;
};

// Written out as classes so Tailwind generates them, which is what a consumer gets from
// `bg-blue-dark` today. Plain hex, so they don't follow a theme.
const LEGACY_COLORS = [
  ['black', 'bg-black'],
  ['white', 'bg-white'],
  ['gray', 'bg-gray'],
  ['gray-dark', 'bg-gray-dark'],
  ['gray-light', 'bg-gray-light'],
  ['gray-lightest', 'bg-gray-lightest'],
  ['sky', 'bg-sky'],
  ['sky-light', 'bg-sky-light'],
  ['sky-lightest', 'bg-sky-lightest'],
  ['mint', 'bg-mint'],
  ['mint-light', 'bg-mint-light'],
  ['mint-lightest', 'bg-mint-lightest'],
  ['blue', 'bg-blue'],
  ['blue-light', 'bg-blue-light'],
  ['blue-lightest', 'bg-blue-lightest'],
  ['blue-dark', 'bg-blue-dark'],
  ['green', 'bg-green'],
  ['green-dark', 'bg-green-dark'],
  ['green-light', 'bg-green-light'],
  ['green-lightest', 'bg-green-lightest'],
  ['red', 'bg-red'],
  ['red-light', 'bg-red-light'],
  ['orange', 'bg-orange'],
  ['orange-light', 'bg-orange-light'],
  ['yellow', 'bg-yellow'],
] as const;

const LegacyColors = () => (
  <section className="grid gap-6">
    <div className="grid gap-2">
      <h2 className="heading-m flex items-center gap-3">
        Legacy-farger
        <Badge color="white" size="small" className="border-neutral-border-default border">
          Deprecated
        </Badge>
      </h2>
      <p className="text-neutral-text-subtle max-w-prose">
        Finnes fortsatt, så eksisterende kode funker, men bruk rollene over i ny kode.
      </p>
    </div>
    <div className="grid grid-cols-4 gap-4 [&_code]:line-through">
      {LEGACY_COLORS.map(([name, className]) => (
        <Swatch key={name} name={`--color-${name}`} className={className} />
      ))}
    </div>
  </section>
);

const ColorTokens = () => {
  const [tokens] = useState(readColorTokens);
  const version = useDocumentThemeVersion();

  return (
    <div key={version} className="grid gap-12">
      <TokenGroups title="Roller" tokens={tokens.roles} />
      <TokenGroups title="Korte tokens (data-color)" tokens={tokens.short} />
      <TokenGroups title="Primitiver" tokens={tokens.primitives} />
      <LegacyColors />
    </div>
  );
};

/**
 * Every colour token with its name and value. Follows `theme` and `color` in the toolbar, so
 * you see what a theme actually gives you.
 */
export const Farger: StoryObj = {
  render: () => <ColorTokens />,
};
