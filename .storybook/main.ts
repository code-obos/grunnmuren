import optimizeLocales from '@react-aria/optimize-locales-plugin';
import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: [
    '../packages/react/src/**/*.stories.@(js|jsx|ts|tsx|mdx)',
    '../packages/forms/src/**/*.stories.@(ts|tsx)',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-vitest'],
  // Shows the stories from grunnmuren-extended in the sidebar. Storybook checks that the site is up
  // when it builds, and if it isn't, the section doesn't load until the next build.
  refs: {
    'grunnmuren-extended': {
      title: 'Grunnmuren extended',
      url: 'https://code-obos.github.io/grunnmuren-extended',
    },
  },

  framework: {
    name: '@storybook/react-vite',
    options: {},
  },

  core: {
    builder: '@storybook/builder-vite',
    disableTelemetry: true,
  },
  storySorts: [{ order: ['Home', '*'] }],

  viteFinal(config) {
    // Merge custom configuration into the default config
    return mergeConfig(config, {
      // The docs site serves the built Storybook from /storybook/. The Vitest browser
      // runner serves from the root and can't reach the page behind a base it doesn't
      // know about, so drop it there.
      base: process.env.VITEST ? '/' : '/storybook/',

      plugins: [
        {
          ...optimizeLocales.vite({
            // Keep only the supported locales
            locales: ['nb', 'sv', 'en'],
          }),
          enforce: 'pre',
        },
        tailwindcss(),
      ],
    });
  },
};

export default config;
