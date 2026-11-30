import {
  UNSAFE_ToggleButton as ToggleButton,
  UNSAFE_ToggleButtonGroup as ToggleButtonGroup,
} from '@obosbbl/grunnmuren-react';
import { cx } from 'cva';
import { useEffect, useRef, useState } from 'react';

import {
  isMessage,
  READY_MESSAGE,
  THEME_MESSAGE,
  type ThemeMessage,
} from '../../../../temabygger-eksempel/-lib/messages';
import type { ThemeBuilder } from './theme-state';

type Device = 'desktop' | 'mobile';

/**
 * Desktop is never drawn narrower than this, so it keeps the desktop layout in the docs column.
 * A narrower frame scales it down, and a wider one lets the page fill the frame edge to edge.
 */
const DESKTOP_WIDTH = 1280;
const HEIGHT = 720;

/**
 * The Vollebekk page in an iframe, so it gets a window of its own: real breakpoints for Mobil,
 * and scroll animations that run when you scroll inside the frame.
 */
export const ExamplePreview = ({ builder }: { builder: ThemeBuilder }) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const css = useRef(builder.previewCss);
  const [device, setDevice] = useState<Device>('desktop');
  // A new key loads the page again, which plays the animations from the start
  const [run, setRun] = useState(0);
  const [viewWidth, setViewWidth] = useState(DESKTOP_WIDTH);
  const view = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = view.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setViewWidth(entry.contentRect.width);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const desktopWidth = Math.max(DESKTOP_WIDTH, viewWidth);
  const scale = device === 'desktop' ? viewWidth / desktopWidth : 1;

  const send = () => {
    const message: ThemeMessage = { type: THEME_MESSAGE, css: css.current };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  };

  useEffect(() => {
    css.current = builder.previewCss;
    send();
  }, [builder.previewCss]);

  // The page asks for the theme once it has loaded, also after Spill av på nytt
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (isMessage(event, READY_MESSAGE) && event.source === frame.current?.contentWindow) {
        send();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ToggleButtonGroup
          aria-label="Forhåndsvisning"
          selectedKeys={[device]}
          disallowEmptySelection
          onSelectionChange={(keys) => {
            const [key] = keys;
            if (key) {
              setDevice(key as Device);
            }
          }}
        >
          <ToggleButton id="desktop">Desktop</ToggleButton>
          <ToggleButton id="mobile">Mobil</ToggleButton>
        </ToggleButtonGroup>
        <button
          type="button"
          className="focus-visible:outline-focus cursor-pointer text-sm underline underline-offset-2 hover:no-underline"
          onClick={() => setRun((current) => current + 1)}
        >
          Spill av animasjonene på nytt
        </button>
      </div>

      <div
        className={cx(
          'border-neutral-border-subtle mx-auto w-full overflow-hidden rounded-xl border bg-white',
          device === 'mobile' && 'max-w-[24.375rem]',
        )}
      >
        <div
          aria-hidden="true"
          className="border-neutral-border-subtle bg-neutral-background-tinted flex items-center gap-1.5 border-b px-3 py-2"
        >
          {[0, 1, 2].map((dot) => (
            <i key={dot} className="bg-neutral-border-default/50 size-2.5 rounded-full" />
          ))}
          <span className="description text-neutral-text-subtle ms-3 truncate rounded-full bg-white px-3 py-0.5">
            obos.no/nye-boliger/oslo/vollebekk
          </span>
        </div>
        <div ref={view} className="overflow-hidden" style={{ height: HEIGHT }}>
          <iframe
            key={run}
            ref={frame}
            src="/temabygger-eksempel"
            title="Eksempelside Vollebekk med valgt tema"
            className="block origin-top-left"
            style={{
              width: device === 'desktop' ? desktopWidth : '100%',
              height: HEIGHT / scale,
              transform: scale < 1 ? `scale(${scale})` : undefined,
            }}
          />
        </div>
      </div>

      <p className="description">
        Scroll inne i rammen for å se animasjonene. Bilde 2 og 3 i toppen, bildene i historiene,
        kartet og kontaktpersonene er plassholdere.
      </p>
    </div>
  );
};
