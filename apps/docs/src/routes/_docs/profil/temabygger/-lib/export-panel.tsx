import { Alertbox, Button, Content, Heading, Link } from '@obosbbl/grunnmuren-react';

import { download } from '@/lib/download';
import { Code } from '@/ui/code';

import type { ThemeBuilder } from './theme-state';

export const ExportPanel = ({ builder }: { builder: ThemeBuilder }) => {
  const { themeName, theme, tokens, exportCss, fonts } = builder;
  const fontFiles = Object.values(fonts).flatMap(({ files }) => files);
  const json = `${JSON.stringify(tokens, null, 2)}\n`;
  const failing = theme.contrast.filter(({ passes }) => !passes).length;

  if (Object.keys(tokens).length === 0) {
    return (
      <p>
        Temaet er likt Grunnmuren, så det er ingenting å eksportere ennå. Endre en farge, radius,
        avstand eller font i panelet, så dukker CSS-en opp her.
      </p>
    );
  }

  return (
    <div className="grid gap-10">
      {failing > 0 && (
        <Alertbox variant="warning" role="none">
          <Heading level={3}>
            {failing === 1 ? 'Ett par' : `${failing} par`} er under kontrastkravet
          </Heading>
          <Content>
            <p>
              Temaet funker, men holder ikke WCAG 2.2 AA. Fargene som stryker er markert i
              Fargesystem.
            </p>
          </Content>
        </Alertbox>
      )}

      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="heading-s">CSS</h3>
          <Button
            variant="secondary"
            onPress={() => download(`${themeName}.css`, exportCss, 'text/css')}
          >
            Last ned {themeName}.css
          </Button>
        </div>
        <p>
          Legg den i appen din og sett <code>data-theme=&quot;{themeName}&quot;</code> der temaet
          skal gjelde.
        </p>
        {fontFiles.length > 0 && (
          <p>
            Fontfilene legger du i en mappe <code>fonts</code> ved siden av CSS-fila:{' '}
            {fontFiles.map(({ file }) => file.name).join(', ')}. Grunnmuren har bare
            fallback-metrikker for OBOS sine fonter, så siden kan hoppe litt mens fonten lastes.
          </p>
        )}
        <div className="max-h-128 overflow-auto">
          <Code code={exportCss} language="css" />
        </div>
      </section>

      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="heading-s">Tokens</h3>
          <Button
            variant="secondary"
            onPress={() => download(`${themeName}.json`, json, 'application/json')}
          >
            Last ned {themeName}.json
          </Button>
        </div>
        <p>
          Samme format som <Link href="/profil/temaer#tokenfila">tokenfila</Link>, så den kan bygges
          med <code>npx grunnmuren-theme {themeName}.json</code> i appen din.
          {fontFiles.length > 0 && (
            <>
              {' '}
              Den har bare navnene på fontene, så <code>@font-face</code>-reglene fra CSS-en over må
              du ta med selv.
            </>
          )}
        </p>
        <div className="max-h-128 overflow-auto">
          <Code code={json} language="json" />
        </div>
      </section>
    </div>
  );
};
