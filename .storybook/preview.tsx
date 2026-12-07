import type { Preview } from '@storybook/react-vite';
import { useRef } from 'react';
import { STORY_FINISHED } from 'storybook/internal/core-events';
import { SNIPPET_RENDERED } from 'storybook/internal/docs-tools';
import { useChannel, useEffect } from 'storybook/preview-api';

import './storybook.css';
import { GrunnmurenProvider } from '../packages/react/src';

// only allow postmessages from these origins
const ALLOWED_MESSAGE_ORIGINS = new Set([
  'https://grunnmuren.obos.no',
  // grunnmuren docs running locally
  'http://localhost:3003',
]);

const preview: Preview = {
  decorators: [
    // decorator that communicates with the Grunnmuren docs site for embedded stories
    (Story, context) => {
      const sourceRef = useRef<string>(null);
      // if the storybook iframe loads before the parent window has finished loading,
      // this is how we pass data to the parent window. The parent sends a data request
      // that we respond to
      useEffect(() => {
        if (context.viewMode === 'docs') {
          return;
        }

        const messageHandler = (event: MessageEvent) => {
          if (!ALLOWED_MESSAGE_ORIGINS.has(event.origin)) {
            return;
          }

          const data = event.data;

          if (typeof data === 'object' && 'type' in data && data.type === 'REQUEST_STORY_DATA') {
            window.parent.postMessage(
              {
                type: 'STORY_HEIGHT',
                scrollHeight: document.body.scrollHeight,
              },
              '*',
            );
            if (sourceRef.current) {
              window.parent.postMessage(
                {
                  type: 'STORY_SOURCE',
                  source: sourceRef.current,
                },
                '*',
              );
            }
          }
        };
        window.addEventListener('message', messageHandler);

        return () => {
          window.removeEventListener('message', messageHandler);
        };
      }, [context.viewMode]);

      // If the frame parent loads before the iframe story, this is
      // how we pass the data to the parent window
      useChannel({
        [STORY_FINISHED]: () => {
          if (context.viewMode === 'docs') {
            return;
          }

          window.parent.postMessage(
            {
              type: 'STORY_HEIGHT',
              scrollHeight: document.body.scrollHeight,
            },
            '*',
          );
        },
        [SNIPPET_RENDERED]: ({ source }) => {
          if (context.viewMode === 'docs') {
            return;
          }

          sourceRef.current = source;

          window.parent.postMessage({ type: 'STORY_SOURCE', source }, '*');
        },
      });

      return Story();
    },
    (Story, context) => {
      const { theme, color } = context.globals;

      // Set on the document rather than a wrapper element, so portalled content
      // (modals, drawers, popovers) picks up the theme too. Done during render
      // rather than in an effect, because `storybook/preview-api`'s hooks are shared
      // with the story and an extra one throws the story's own hook order off.
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.color = color;

      return Story();
    },
    (Story) => (
      <GrunnmurenProvider locale="nb">
        <Story />
      </GrunnmurenProvider>
    ),
  ],
  tags: ['autodocs'],
  parameters: {
    docs: {
      codePanel: true,
      // Storybook's default jsxDecorator skips source-code emission for
      // stories that use `render: () => …` instead of args. Forcing the
      // dynamic source type makes it render JSX from the virtual DOM for
      // every story, so the Kode-tab in <StorybookEmbed> stays populated.
      source: { type: 'dynamic' },
    },

    options: {
      storySort: {
        order: ['Home', '*'],
      },
    },
    backgrounds: {
      options: {
        'blue-dark': { name: 'Blue dark', value: '#002169' },
        white: { name: 'White', value: '#fff' },
      },
    },
  },
  // `snapshotVariants` decides which combinations the visual regression tests
  // snapshot. Add a value here and an entry there to get baselines for it.
  globalTypes: {
    theme: {
      description: 'Value of `data-theme` on the preview document',
      toolbar: { icon: 'paintbrush', items: ['default', 'froen-hage'], dynamicTitle: true },
    },
    color: {
      description: 'Value of `data-color` on the preview document',
      toolbar: {
        icon: 'contrast',
        items: ['default', 'primary', 'accent', 'neutral', 'success', 'danger', 'warning', 'info'],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: 'white' },
    theme: 'default',
    color: 'default',
  },
};

export default preview;
