import { Settings } from '@obosbbl/grunnmuren-icons-react';
import {
  Accordion,
  AccordionItem,
  Badge,
  Content,
  Heading,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
  UNSAFE_ToggleButton as ToggleButton,
  UNSAFE_ToggleButtonGroup as ToggleButtonGroup,
} from '@obosbbl/grunnmuren-react';
import { useEffect, useRef, useState } from 'react';
import { Button as RACButton } from 'react-aria-components';

import { ColorField } from './color-field';
import { FontSettings } from './font-settings';
import { ThemeSlider } from './theme-slider';
import {
  BRAND_ROLES,
  GROUPS,
  type Mode,
  ROLE_LABELS,
  ROLES,
  type Role,
  STATUS_ROLES,
  type ThemeBuilder,
} from './theme-state';

const linkButton =
  'focus-visible:outline-focus cursor-pointer text-sm underline underline-offset-2 hover:no-underline';

const GenerateGroup = ({
  builder,
  heading,
  roles,
}: {
  builder: ThemeBuilder;
  heading: string;
  roles: ReadonlyArray<Role>;
}) => (
  <div className="grid gap-6">
    <h4 className="paragraph text-sm font-medium">{heading}</h4>
    {roles.map((role) => {
      const generatedBase = builder.generated[role]['base-default'];
      const description =
        builder.isDefaultBaseColor(role) || generatedBase === builder.baseColors[role]
          ? 'base-default'
          : `base-default blir ${generatedBase}, lysheten er justert til rollens mål så kontrastkravet holder.`;
      return (
        <ColorField
          key={role}
          label={ROLE_LABELS[role]}
          value={builder.baseColors[role]}
          onChange={(color) => builder.setBaseColor(role, color)}
          description={description}
        />
      );
    })}
  </div>
);

const GenerateFields = ({ builder }: { builder: ThemeBuilder }) => (
  <div className="grid gap-8">
    <GenerateGroup builder={builder} heading="Merkevarefarger" roles={BRAND_ROLES} />
    <GenerateGroup builder={builder} heading="Statusfarger" roles={STATUS_ROLES} />
  </div>
);

const ManualFields = ({ builder }: { builder: ThemeBuilder }) => {
  // One open at a time, since each role is long, but all of them can be closed too
  const [expanded, setExpanded] = useState<Role | null>('primary');
  const changedCount = (role: Role) => Object.keys(builder.overrides[role] ?? {}).length;
  const hasOverrides = ROLES.some((role) => changedCount(role) > 0);

  return (
    <div className="grid gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="heading-xs">Fargeroller</h3>
        {hasOverrides && (
          <button type="button" className={linkButton} onClick={builder.resetOverrides}>
            Tilbakestill alle
          </button>
        )}
      </div>
      <Accordion>
        {ROLES.map((role) => (
          <AccordionItem
            key={role}
            isExpanded={expanded === role}
            onExpandedChange={(isExpanded) => setExpanded(isExpanded ? role : null)}
          >
            <Heading level={4}>
              <span className="flex items-center gap-3">
                <span
                  className="size-4 flex-none rounded-sm border border-black/15"
                  style={{ background: builder.final[role]['base-default'] }}
                />
                {ROLE_LABELS[role]}
                {changedCount(role) > 0 && (
                  <Badge size="small" color="sky">
                    {changedCount(role)} endret
                  </Badge>
                )}
              </span>
            </Heading>
            <Content className="grid grid-cols-1 gap-6">
              {GROUPS.map(({ group, variants }) => (
                <fieldset key={group} className="grid min-w-0 grid-cols-1 gap-4">
                  <legend className="description mb-2 font-medium capitalize">{group}</legend>
                  {variants.map((variant) => {
                    const isChanged = builder.overrides[role]?.[variant] != null;
                    return (
                      <div key={variant} className="grid grid-cols-1 gap-1">
                        {/* The role is in the accordion heading, so the label is just the variant */}
                        <ColorField
                          label={variant}
                          value={builder.final[role][variant]}
                          onChange={(color) => builder.setOverride(role, variant, color)}
                        />
                        {isChanged && (
                          <button
                            type="button"
                            className={`${linkButton} justify-self-start`}
                            onClick={() => builder.setOverride(role, variant, undefined)}
                          >
                            Tilbakestill til {builder.generated[role][variant]}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </fieldset>
              ))}
            </Content>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export const SettingsPopover = ({ builder }: { builder: ThemeBuilder }) => {
  const overrideCount = Object.values(builder.overrides).reduce(
    (sum, colors) => sum + Object.keys(colors ?? {}).length,
    0,
  );
  // Kept here rather than in the Tabs, so the panel remembers it between openings
  const [tab, setTab] = useState<SettingsTab>('farger');

  const [isOpen, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Esc closes it from anywhere inside, unless something in it (a toggletip) took the Esc first
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        event.target instanceof Node &&
        wrapperRef.current?.contains(event.target)
      ) {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Not a popover: react-aria locks the page scroll under a modal one and closes a non-modal one
  // on scroll, and the point is to scroll the preview while you tweak. Esc closes it.
  return (
    <div ref={wrapperRef} className="relative self-start">
      <RACButton
        ref={buttonRef}
        aria-label="Temainnstillinger"
        aria-expanded={isOpen}
        aria-controls="tema-innstillinger-panel"
        onPress={() => setOpen((open) => !open)}
        className="bg-primary-background-tinted border-primary-base-default focus-visible:outline-focus-offset hover:bg-primary-surface-hover pressed:bg-primary-surface-active grid size-11 flex-none cursor-pointer place-items-center rounded-full border shadow-md"
      >
        <Settings className="size-6" />
      </RACButton>
      {isOpen && (
        <section
          id="tema-innstillinger-panel"
          aria-labelledby="tema-innstillinger"
          className="bg-neutral-background-default border-primary-base-default absolute top-full right-0 mt-2 grid max-h-[calc(100dvh-6rem)] w-[min(22rem,calc(100vw-2rem))] gap-6 overflow-y-auto overscroll-contain rounded-lg border p-4.5 shadow-md"
        >
          <>
            <Heading id="tema-innstillinger" level={2} className="heading-m">
              Tema
            </Heading>
            <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(key as SettingsTab)}>
              <TabList aria-label="Temainnstillinger">
                <Tab id="farger">Farger</Tab>
                <Tab id="form">Form</Tab>
                <Tab id="font">Font</Tab>
              </TabList>
              <TabPanel id="farger" className="grid gap-6 pt-6">
                <ColorSettings builder={builder} overrideCount={overrideCount} />
              </TabPanel>
              <TabPanel id="form" className="grid gap-6 pt-6">
                <ThemeSlider
                  label="Hjørner"
                  description="Dra slideren for å stille corner radius på komponentene."
                  value={builder.radius}
                  onChange={builder.setRadius}
                  minValue={0}
                  maxValue={16}
                  step={1}
                  format={(px) => `${px} px`}
                />
                <ThemeSlider
                  label="Avstand"
                  description="Grunnenheten all luft i og mellom komponentene er bygd på."
                  info={
                    <>
                      <p>
                        All padding, marg og avstand er et antall ganger grunnenheten, så{' '}
                        <code>p-4</code> er 4 × 4 px = 16 px som standard. Endrer du den, blir alt
                        luftigere eller tettere i samme takt. Størrelser som <code>size-6</code>{' '}
                        følger også, men touch targets holder seg på minst 44 px.
                      </p>
                      <p className="mt-3">
                        Token: <code className="whitespace-nowrap">--gm-space-base</code>
                      </p>
                    </>
                  }
                  value={builder.spacing}
                  onChange={builder.setSpacing}
                  minValue={2}
                  maxValue={6}
                  step={0.5}
                  format={(px) => `${px} px`}
                />
                <ThemeSlider
                  label="Bakgrunnsdemping"
                  description="Hvor mørk siden bak blir når en dialog eller skuff er åpen."
                  info={
                    <>
                      <p>
                        Når en dialog eller skuff åpnes, legges et mørkt, halvgjennomsiktig lag over
                        resten av siden. Det trekker blikket mot det som er åpent og viser at siden
                        bak ikke kan brukes akkurat nå. 0 betyr ingen demping, 1 betyr helt mørk.
                      </p>
                      <p className="mt-3">
                        Token: <code className="whitespace-nowrap">--gm-opacity-scrim</code>
                      </p>
                    </>
                  }
                  value={builder.scrim}
                  onChange={builder.setScrim}
                  minValue={0}
                  maxValue={1}
                  step={0.05}
                  format={(opacity) => opacity.toFixed(2)}
                />
              </TabPanel>
              <TabPanel id="font" className="grid gap-8 pt-6">
                <FontSettings builder={builder} />
              </TabPanel>
            </Tabs>
          </>
        </section>
      )}
    </div>
  );
};

type SettingsTab = 'farger' | 'form' | 'font';

const ColorSettings = ({
  builder,
  overrideCount,
}: {
  builder: ThemeBuilder;
  overrideCount: number;
}) => (
  <>
    <TextField
      label="Navn"
      placeholder="Grunnmuren"
      value={builder.name}
      onChange={builder.setName}
    />
    <div className="grid gap-2">
      <h3 className="paragraph font-medium">Farger</h3>
      <p className="description" id="merkevarefarger">
        Hvordan skal rollene settes?
      </p>
      <ToggleButtonGroup
        aria-labelledby="merkevarefarger"
        className="justify-self-start"
        selectedKeys={[builder.mode]}
        disallowEmptySelection
        onSelectionChange={(keys) => {
          const [mode] = keys;
          if (mode) {
            builder.setMode(mode as Mode);
          }
        }}
      >
        <ToggleButton id="generate">Generer</ToggleButton>
        <ToggleButton id="manual">Sett hver verdi</ToggleButton>
      </ToggleButtonGroup>
      <p className="description">
        {builder.mode === 'generate'
          ? `Skalaen utledes fra én hex per rolle, kalibrert mot OBOS-rollene.${overrideCount > 0 ? ` Du har ${overrideCount} egne verdier lagret, de brukes når «Sett hver verdi» er valgt.` : ''}`
          : 'Start fra de genererte verdiene og endre de du har fra designmanualen. Resten beholder generert verdi.'}
      </p>
    </div>
    {builder.mode === 'generate' ? (
      <GenerateFields builder={builder} />
    ) : (
      <ManualFields builder={builder} />
    )}
  </>
);
