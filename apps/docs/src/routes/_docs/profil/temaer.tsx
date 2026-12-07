import {
  Alertbox,
  Badge,
  Button,
  Content,
  Heading,
  Link,
  TextArea,
  TextField,
} from '@obosbbl/grunnmuren-react';
import {
  buildTheme,
  EXAMPLE_TOKENS,
  toThemeName,
  type ContrastResult,
  type ThemeIssue,
} from '@obosbbl/grunnmuren-tailwind/theme';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { DropZone, FileTrigger } from 'react-aria-components';

import { download } from '@/lib/download';
import { AnchorHeading } from '@/ui/anchor-heading';
import { Code } from '@/ui/code';

export const Route = createFileRoute('/_docs/profil/temaer')({
  component: RouteComponent,
  head: () => ({
    meta: [
      { title: 'Temaer | Grunnmuren' },
      { name: 'description', content: 'Lag et eget tema som overstyrer fargene i Grunnmuren' },
    ],
  }),
});

const README_THEMES = 'https://github.com/code-obos/grunnmuren/tree/main/packages/tailwind#themes';

const STARTER = `{
  "primary": {
    "base-default": "#2d3a26",
    "base-hover": "#24301e",
    "base-active": { "$value": "{primary.base-hover}" },
    "text-default": "{primary.base-default}"
  },
  "accent": {
    "base-default": "#8b674b"
  }
}
`;

// The preview gets a name of its own, so a theme called `default` can't take over the page
const PREVIEW_THEME = 'temaer-forhandsvisning';

const ISSUES: Record<ThemeIssue['code'], (issue: ThemeIssue) => string> = {
  'invalid-name': () =>
    'Navnet kan bare ha bokstaver, tall, - og _, og kan ikke være default, som er Grunnmuren sine egne verdier.',
  'not-an-object': () => 'Tokenene må være et JSON-objekt, gruppert per rolle.',
  'unknown-token': ({ path, suggestion }) =>
    `${path} finnes ikke i Grunnmuren.${suggestion ? ` Mente du ${suggestion}?` : ''}`,
  'invalid-value': ({ path }) =>
    `${path} må være en streng, eller et DTCG-token med fargen i $value.`,
  'invalid-color': ({ path }) =>
    `${path} er ikke en farge. Bruk hex, rgb() eller en referanse som {primary.base-default}.`,
  'invalid-dimension': ({ path }) =>
    `${path} er ikke en gyldig lengde. Bruk rem, px eller em, som 0.5rem, eller 0.`,
  'invalid-opacity': ({ path }) => `${path} må være et tall fra 0 til 1, som 0.4.`,
  'invalid-font-family': ({ path }) =>
    `${path} må være fontnavn skilt med komma, som "Assistant", sans-serif.`,
  'invalid-font-weight': ({ path }) => `${path} må være et heltall fra 1 til 1000, som 600.`,
  'unresolved-reference': ({ path, suggestion }) =>
    `${path} peker på et token som ikke finnes.${suggestion ? ` Mente du ${suggestion}?` : ''}`,
  'circular-reference': ({ path }) => `${path} ender opp med å peke på seg selv.`,
  'duplicate-token': ({ path }) => `${path} er satt to ganger i fila.`,
};

const RULES: Record<string, string> = {
  'text on surface': 'tekst på flate',
  'text in button': 'tekst i knapp',
  'button on page': 'knapp mot siden',
  'graphics on page': 'kant mot siden',
};

// Floored, so a ratio that fails never shows as one that passes
const formatRatio = (ratio: number) =>
  `${(Math.floor(ratio * 100) / 100).toFixed(2).replace('.', ',')}:1`;

const parse = (json: string): { tokens: unknown } | { error: string } => {
  try {
    return { tokens: JSON.parse(json) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
};

const ContrastTable = ({ contrast }: { contrast: Array<ContrastResult> }) => {
  if (contrast.length === 0) {
    return <p>Temaet endrer ingen av parene vi sjekker kontrasten på.</p>;
  }

  const failing = contrast.filter(({ passes }) => !passes).length;
  const sorted = contrast.toSorted((a, b) => Number(a.passes) - Number(b.passes));

  return (
    <>
      <p>
        {failing === 0
          ? `Alle ${contrast.length} parene temaet endrer holder WCAG 2.2 AA.`
          : `${failing} av ${contrast.length} par temaet endrer er under WCAG 2.2 AA.`}
      </p>
      <div className="max-h-96 overflow-auto">
        <table>
          <thead>
            <tr>
              <th>Par</th>
              <th>Kontrast</th>
              <th>Krav</th>
              <th>Ok?</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ foreground, background, ratio, minimum, rule, passes }) => (
              <tr key={`${foreground} ${background}`}>
                <td>
                  <code>{foreground}</code> på <code>{background}</code>
                </td>
                <td>{formatRatio(ratio)}</td>
                <td>
                  {String(minimum).replace('.', ',')}:1 ({RULES[rule] ?? rule})
                </td>
                <td>{passes ? 'Ok' : <strong>Ikke ok</strong>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

const Preview = ({ css }: { css: string }) => (
  <div
    data-theme={PREVIEW_THEME}
    className="bg-background-default text-text-default grid gap-6 rounded-xl border border-black/15 p-6"
  >
    <style>{css}</style>
    <div className="flex flex-wrap gap-4">
      <Button>Primary</Button>
      <Button color="accent">Accent</Button>
      <Button variant="secondary">Sekundær</Button>
    </div>
    <div className="flex flex-wrap gap-2">
      <Badge color="blue-dark">Primary</Badge>
      <Badge color="sky">Primary surface</Badge>
      <Badge color="green-dark">Accent</Badge>
    </div>
    <Alertbox variant="info" role="none">
      <Heading level={3}>Sånn ser en info-boks ut</Heading>
      <Content>
        <p>Den bruker info-rollen, og følger med hvis temaet setter den.</p>
      </Content>
    </Alertbox>
  </div>
);

const ThemeBuilder = () => {
  const [input, setInput] = useState('mitt-tema');
  const [json, setJson] = useState(STARTER);
  const name = toThemeName(input) || 'mitt-tema';

  const loadFile = async (file: File | undefined) => {
    if (file) {
      setJson(await file.text());
    }
  };

  const parsed = parse(json);
  const result = 'tokens' in parsed ? buildTheme(parsed.tokens, { name }) : undefined;
  const preview =
    'tokens' in parsed ? buildTheme(parsed.tokens, { name: PREVIEW_THEME }) : undefined;

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end gap-4">
        <TextField
          label="Navn på temaet"
          description={
            <>
              Blir <code>data-theme=&quot;{name}&quot;</code>
            </>
          }
          value={input}
          onChange={setInput}
        />
        <FileTrigger
          acceptedFileTypes={['application/json', '.json']}
          onSelect={(files) => loadFile(files?.[0])}
        >
          <Button variant="secondary">Last opp JSON</Button>
        </FileTrigger>
        <Button
          variant="tertiary"
          onPress={() =>
            download(
              'eksempel.json',
              `${JSON.stringify(EXAMPLE_TOKENS, null, 2)}\n`,
              'application/json',
            )
          }
        >
          Last ned eksempel-JSON
        </Button>
      </div>

      <DropZone
        className="data-drop-target:outline-focus rounded-lg"
        onDrop={async ({ items }) => {
          const item = items.find((dropped) => dropped.kind === 'file');
          if (item?.kind === 'file') {
            await loadFile(await item.getFile());
          }
        }}
      >
        <TextArea
          label="Tokens"
          description="Lim inn JSON, eller slipp en fil her."
          rows={14}
          className="[&_textarea]:font-mono"
          value={json}
          onChange={setJson}
          errorMessage={'error' in parsed ? `Ikke gyldig JSON: ${parsed.error}` : undefined}
        />
      </DropZone>

      {result && result.errors.length > 0 && (
        <Alertbox variant="danger" role="alert">
          <Heading level={3}>
            {result.errors.length === 1 ? 'Én ting' : `${result.errors.length} ting`} å fikse
          </Heading>
          <Content>
            <ul>
              {result.errors.map((issue) => (
                <li key={`${issue.code} ${issue.path}`}>{ISSUES[issue.code](issue)}</li>
              ))}
            </ul>
          </Content>
        </Alertbox>
      )}

      {result && result.errors.length === 0 && (
        <>
          <section className="prose">
            <h3 className="heading-s">Kontrast</h3>
            <ContrastTable contrast={result.contrast} />
          </section>

          <section className="grid gap-4">
            <h3 className="heading-s">Sånn ser det ut</h3>
            <Preview css={preview?.css ?? ''} />
          </section>

          <section className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="heading-s">CSS</h3>
              <Button
                variant="secondary"
                onPress={() => download(`${name}.css`, result.css, 'text/css')}
              >
                Last ned {name}.css
              </Button>
            </div>
            <div className="max-h-128 overflow-auto">
              <Code code={result.css} language="css" />
            </div>
          </section>
        </>
      )}
    </div>
  );
};

const FORMAT_EXAMPLE = `{
  "primary": {
    "base-default": "#2d3a26",
    "base-hover": { "$value": "{primary.base-active}" }
  },
  "blue": {
    "900": "#1f2a44"
  }
}`;

function RouteComponent() {
  return (
    <>
      <h1 className="heading-l my-12">Temaer</h1>
      <div className="prose mb-12">
        <p>
          Grunnmuren har OBOS sine farger, ikke alle merkevarenes. Trenger du andre farger, skriver
          du et tema i din egen app som overstyrer våre. Komponentene bruker rollene, så de følger
          med uten at du rører dem.
        </p>
        <p>
          Se <Link href="/profil/farger">Farger</Link> for alle rollene og hva de er som standard.
        </p>
      </div>

      <section className="prose mb-12">
        <AnchorHeading level={2} id="hva-er-et-tema" className="heading-m">
          Hva er et tema
        </AnchorHeading>
        <p>Et tema er litt CSS i appen din som bytter ut fargene våre med dine:</p>
        <Code
          language="css"
          code={`@import '@obosbbl/grunnmuren-tailwind';

[data-theme='mitt-tema'] {
  --gm-color-primary-base-default: #2d3a26;
  --gm-color-primary-base-hover: #24301e;
}`}
        />
        <p>Og så setter du attributtet der temaet skal gjelde:</p>
        <Code language="tsx" code={`<section data-theme="mitt-tema">…</section>`} />
        <ul>
          <li>Det funker på en del av siden, ikke bare på hele siden.</li>
          <li>Rekkefølgen CSS-en lastes i spiller ingen rolle, temaet ditt vinner.</li>
          <li>
            Tema inni tema funker, men bare primitivene arves fra temaet utenfor.{' '}
            <code>data-theme=&quot;default&quot;</code> går tilbake til Grunnmuren sine egne farger.
          </li>
        </ul>
      </section>

      <section className="prose mb-12">
        <AnchorHeading level={2} id="to-maater" className="heading-m">
          To måter å gjøre det på
        </AnchorHeading>
        <h3 className="heading-s">Overstyr rollene</h3>
        <p>
          Anbefalt for en annen merkevare. Du setter hver rolle til fargen du vil ha, og har full
          kontroll på hva som havner hvor. Det er sånn Frøen Hage er laget.
        </p>
        <h3 className="heading-s">Overstyr primitivene</h3>
        <p>
          Primitivene er fargene rollene peker på, som <code>--gm-blue-900</code>. Det går raskt,
          siden alle rollene som peker på en primitiv følger med. Men{' '}
          <code>--gm-blue-900: #2d3a26</code> leser rart når fargen er grønn, så bruk det bare til å
          justere OBOS sin egen palett.
        </p>
      </section>

      <section className="mb-12 grid gap-6">
        <div className="prose">
          <AnchorHeading level={2} id="lag-temaet" className="heading-m">
            Lag temaet
          </AnchorHeading>
          <p>
            Skriv fargene som JSON med Grunnmuren sine navn, så lager vi CSS-en. Det viktigste er
            sjekken: en skrivefeil i en CSS-variabel gjør ingenting uten å si fra, og ingen sjekker
            kontrasten i temaet ditt. Det gjør denne.
          </p>
          <p>
            Eksempel-JSON-en har alle rollene, og peker på det de er som standard, så den er et
            greit sted å starte. Bytt ut det du vil endre og slett resten.
          </p>
        </div>
        <ThemeBuilder />
      </section>

      <section className="prose mb-12">
        <AnchorHeading level={2} id="tokenfila" className="heading-m">
          Tokenfila
        </AnchorHeading>
        <Code language="json" code={FORMAT_EXAMPLE} />
        <ul>
          <li>
            Rollene (<code>primary</code>, <code>accent</code>, <code>neutral</code>,{' '}
            <code>success</code>, <code>danger</code>, <code>warning</code> og <code>info</code>)
            har de samme navnene som på <Link href="/profil/farger">Farger</Link>.
          </li>
          <li>
            Primitivene er fargefamilien, som <code>&quot;blue&quot;: {'{ "900": … }'}</code> og{' '}
            <code>&quot;white&quot;</code>.
          </li>
          <li>
            En verdi er hex, <code>rgb()</code> eller en referanse som{' '}
            <code>{'{primary.base-active}'}</code>. En referanse til noe fila ikke setter, peker på
            Grunnmuren sin verdi.
          </li>
          <li>
            Radius er <code>&quot;radius&quot;: {'{ "base": "0.5rem" }'}</code>, og kan ha
            enkelttrinn som <code>&quot;lg&quot;</code> i tillegg. Verdien er en lengde i rem, px
            eller em, eller <code>0</code>. Se <a href="#radius">Radius</a>.
          </li>
          <li>
            Avstand er <code>&quot;spacing&quot;: {'{ "base": "0.3125rem" }'}</code>, en lengde som
            for radius. Se <a href="#avstand">Avstand</a>.
          </li>
          <li>
            Bakgrunnsdempingen bak Modal og Drawer er{' '}
            <code>&quot;opacity&quot;: {'{ "scrim": 0.4 }'}</code>, et tall fra 0 til 1. Fargen er
            neutral-rollen, så 1 gir en helt mørk bakgrunn.
          </li>
          <li>
            Fonter er <code>&quot;font-family&quot;: {'{ "text": "Assistant, sans-serif" }'}</code>,
            og <code>&quot;display&quot;</code> for de store overskriftene. Fila har bare navnene,{' '}
            <code>@font-face</code> skriver du selv. Se <a href="#fonter">Fonter</a>.
          </li>
          <li>Filer fra Figma (DTCG) og Designsystemet funker også.</li>
          <li>Bare det du setter havner i CSS-en. Et tema med tre farger er helt greit.</li>
        </ul>
      </section>

      <section className="prose mb-12">
        <AnchorHeading level={2} id="kommandolinja" className="heading-m">
          Fra kommandolinja
        </AnchorHeading>
        <p>
          Den samme sjekken følger med <code>@obosbbl/grunnmuren-tailwind</code>, så temaet kan
          bygges og sjekkes i appen din:
        </p>
        <Code language="bash" code="npx grunnmuren-theme mitt-tema.json --out mitt-tema.css" />
        <p>
          Temaet får navnet til fila, eller det du gir <code>--name</code>. Feil stopper bygget.
          Kontrast under kravet er en advarsel, med <code>--strict</code> stopper den også.{' '}
          <code>npx grunnmuren-theme --example</code> skriver ut eksempelet.
        </p>
      </section>

      <section className="prose mb-12">
        <AnchorHeading level={2} id="radius" className="heading-m">
          Radius
        </AnchorHeading>
        <p>
          Alle <code>rounded-*</code>-trinnene er multipler av <code>--gm-radius-base</code>, som er{' '}
          <code>0.25rem</code> som standard. Så én verdi runder av eller gjør hele skalaen
          firkantet:
        </p>
        <Code
          language="css"
          code={`[data-theme='mitt-tema'] {
  --gm-radius-base: 0;
}`}
        />
        <ul>
          <li>
            <code>rounded-full</code> og <code>rounded-none</code> følger ikke basen.
          </li>
          <li>
            Vil du endre ett trinn, setter du det for seg, feks{' '}
            <code>--gm-radius-2xl: 1.25rem</code>. Det vinner over basen.
          </li>
          <li>
            De store trinnene har ikke noe tak, så en stor base gir veldig runde kort og bilder.
            Sett de trinnene selv hvis det blir for mye.
          </li>
        </ul>
      </section>

      <section className="prose mb-12">
        <AnchorHeading level={2} id="avstand" className="heading-m">
          Avstand
        </AnchorHeading>
        <p>
          Alle <code>p-*</code>, <code>m-*</code>, <code>gap-*</code>, <code>w-*</code> og{' '}
          <code>h-*</code> er et antall ganger <code>--gm-space-base</code>, som er{' '}
          <code>0.25rem</code> (4px) som standard. Så én verdi gjør alt luftigere eller tettere,
          både i Grunnmuren og i appen din:
        </p>
        <Code
          language="css"
          code={`[data-theme='mitt-tema'] {
  /* p-4 blir 20px i stedet for 16px */
  --gm-space-base: 0.3125rem;
}`}
        />
        <ul>
          <li>
            Størrelser følger også, så <code>size-6</code> vokser med basen. Touch targets i
            komponentene er faste 44px, så de holder WCAG-kravet uansett.
          </li>
          <li>
            Faste verdier som <code>p-[3px]</code> følger ikke basen.
          </li>
          <li>
            Du kan ikke sette ett trinn for seg. <code>p-4</code> er basen ganger 4, ikke{' '}
            <code>--gm-space-4</code>.
          </li>
        </ul>
      </section>

      <section className="prose mb-12">
        <AnchorHeading level={2} id="fonter" className="heading-m">
          Fonter
        </AnchorHeading>
        <p>
          <code>--gm-font-family</code> er fonten for tekst, og{' '}
          <code>--gm-font-family-display</code> den de store overskriftene bruker. All tekst inni
          temaet følger med, også tekst uten font-klasse:
        </p>
        <Code
          language="css"
          code={`[data-theme='mitt-tema'] {
  --gm-font-family: Assistant, sans-serif;
  --gm-font-family-display: Baskervville, serif;
}`}
        />
        <ul>
          <li>
            Fontfilene laster appen selv, med sin egen <code>@font-face</code>.
          </li>
          <li>
            Grunnmuren har fallback-metrikker, som hindrer at siden hopper mens fonten lastes, bare
            for OBOS sine fonter.
          </li>
        </ul>
      </section>

      <section className="prose mb-12">
        <AnchorHeading level={2} id="begrensninger" className="heading-m">
          Det et tema ikke kan
        </AnchorHeading>
        <ul>
          <li>
            Tekststørrelser og vekter er ikke laget for temaer ennå, og animasjon kan ikke endres.
          </li>
          <li>
            Verktøyet over tar farger, radius, avstand og bakgrunnsdemping. Fonter kan du prøve i{' '}
            <a href="/profil/temabygger">temabyggeren</a>, eller legge til selv, se{' '}
            <a href="#fonter">Fonter</a>.
          </li>
          <li>
            Kontrasten er temaets ansvar. Grunnmuren sjekker sine egne roller mot WCAG 2.2 AA, som
            er 4.5:1 for tekst og 3:1 for kanter, ikoner og andre UI-elementer. Verktøyet over
            sjekker de samme parene i ditt, der det endrer en farge.
          </li>
        </ul>
        <p>
          Alt et tema kan sette, med detaljene, står i{' '}
          <Link href={README_THEMES}>README-en til grunnmuren-tailwind</Link>.
        </p>
      </section>
    </>
  );
}
