import { GrunnmurenProvider } from '@obosbbl/grunnmuren-react';
import { createFileRoute } from '@tanstack/react-router';
import { memo, useEffect, useState } from 'react';

import { PREVIEW_THEME } from '../_docs/profil/temabygger/-lib/theme-state';
import { ExamplePage } from './-lib/example-page';
import { isMessage, READY_MESSAGE, THEME_MESSAGE } from './-lib/messages';

import exampleCss from './-lib/example.css?url';
import appCss from '@/styles/app.css?url';

// Outside the docs layout, so the page has the whole window to itself inside the theme builder's iframe
export const Route = createFileRoute('/temabygger-eksempel/')({
  component: RouteComponent,
  head: () => ({
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'stylesheet', href: exampleCss },
    ],
    meta: [{ title: 'Eksempelside | Temabygger' }, { name: 'robots', content: 'noindex' }],
  }),
});

// Never renders again, so a theme change only swaps the style and the animations keep their place
const Page = memo(ExamplePage);

function RouteComponent() {
  const [css, setCss] = useState('');

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (isMessage(event, THEME_MESSAGE)) {
        setCss(event.data.css ?? '');
      }
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: READY_MESSAGE }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <GrunnmurenProvider locale="nb">
      <div
        data-theme={PREVIEW_THEME}
        className="bg-neutral-background-default text-neutral-text-default min-h-screen"
      >
        <style>{css}</style>
        <Page />
      </div>
    </GrunnmurenProvider>
  );
}
