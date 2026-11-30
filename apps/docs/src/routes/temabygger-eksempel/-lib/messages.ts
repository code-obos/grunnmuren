/**
 * The example page runs in an iframe so it gets a whole window, with real breakpoints and
 * scrolling. The theme builder sends it the theme's CSS over postMessage, once the page says
 * it's ready and every time the theme changes.
 */
export const READY_MESSAGE = 'temabygger-eksempel:ready';
export const THEME_MESSAGE = 'temabygger-eksempel:theme';

export type ThemeMessage = { type: typeof THEME_MESSAGE; css: string };

export const isMessage = <T extends string>(
  event: MessageEvent,
  type: T,
): event is MessageEvent<{ type: T; css?: string }> =>
  event.origin === window.location.origin && event.data?.type === type;
