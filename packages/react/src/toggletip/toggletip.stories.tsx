import { InfoCircle } from '@obosbbl/grunnmuren-icons-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Toggletip, ToggletipContent, ToggletipTrigger } from './toggletip';

const meta = {
  title: 'Toggletip',
  component: Toggletip,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof Toggletip>;

export default meta;

type Story = StoryObj;

// The popover portals into document.body, outside the story canvas
const body = within(document.body);
const isClosed = () => waitFor(() => expect(body.queryByRole('dialog')).toBeNull());

/**
 * The `definition` variant renders an inline term with a dashed underline. It is
 * meant for explaining a word in running text — clicking the term opens a small
 * dialog with the explanation. The term is highlighted yellow while open.
 */
export const Definition: Story = {
  render: () => (
    <p className="max-w-prose text-base">
      Boligen selges som et{' '}
      <Toggletip>
        <ToggletipTrigger variant="definition">borettslag</ToggletipTrigger>
        <ToggletipContent aria-label="Forklaring av borettslag">
          Et borettslag er et selskap som eier en eller flere boligeiendommer, der du kjøper en
          andel som gir deg borett til en bestemt bolig.
        </ToggletipContent>
      </Toggletip>
      , og du kjøper derfor en andel framfor en selveierbolig.
    </p>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'borettslag' }));
    await expect(
      await body.findByRole('dialog', { name: 'Forklaring av borettslag' }),
    ).toBeVisible();
  },
};

/**
 * The `info` variant is an icon button (44x44 click area). Pass the icon as
 * children and remember an `aria-label`, since the button has no visible text.
 */
export const IconTrigger: Story = {
  render: () => (
    <span className="inline-flex items-center gap-1 text-base">
      Felleskostnader
      <Toggletip>
        <ToggletipTrigger aria-label="Mer om felleskostnader" variant="info">
          <InfoCircle />
        </ToggletipTrigger>
        <ToggletipContent aria-label="Mer om felleskostnader">
          Felleskostnader dekker borettslagets felles utgifter, som vedlikehold, forsikring,
          renovasjon og eventuell felles gjeld.
        </ToggletipContent>
      </Toggletip>
    </span>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Mer om felleskostnader' });

    // The close button closes it and hands focus back to the trigger
    await userEvent.click(trigger);
    const dialog = await body.findByRole('dialog', { name: 'Mer om felleskostnader' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Lukk' }));
    await isClosed();
    await waitFor(() => expect(trigger).toHaveFocus());

    // So does Escape
    await userEvent.click(trigger);
    await body.findByRole('dialog', { name: 'Mer om felleskostnader' });
    await userEvent.keyboard('{Escape}');
    await isClosed();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/**
 * The popover positions itself relative to the trigger and flips automatically
 * when there isn't room. Use the `placement` prop to set a preferred side.
 */
export const Placement = () => (
  <div className="flex gap-8 text-base">
    <Toggletip>
      <ToggletipTrigger aria-label="Vis over" variant="info">
        <InfoCircle />
      </ToggletipTrigger>
      <ToggletipContent aria-label="Plassering over" placement="top">
        Denne toggletippen foretrekker å åpne over triggeren.
      </ToggletipContent>
    </Toggletip>
    <Toggletip>
      <ToggletipTrigger aria-label="Vis til høyre" variant="info">
        <InfoCircle />
      </ToggletipTrigger>
      <ToggletipContent aria-label="Plassering til høyre" placement="right">
        Denne toggletippen foretrekker å åpne til høyre for triggeren.
      </ToggletipContent>
    </Toggletip>
  </div>
);

/**
 * The toggletip is white with a blue border, so it reads on any surface. Shown
 * open here on a dark blue surface, with a white trigger icon.
 */
export const OnDarkBackground = () => (
  <div className="bg-primary-base-default text-primary-base-contrast-default flex items-center gap-1 rounded-lg px-6 pt-6 pb-40 text-base">
    Månedlig kostnad
    <Toggletip defaultOpen>
      <ToggletipTrigger
        aria-label="Mer om månedlig kostnad"
        className="text-primary-base-contrast-default!"
        variant="info"
      >
        <InfoCircle />
      </ToggletipTrigger>
      <ToggletipContent aria-label="Mer om månedlig kostnad" placement="bottom">
        Månedlig kostnad er terminbeløpet pluss felleskostnadene.
      </ToggletipContent>
    </Toggletip>
  </div>
);

/** The same toggletip open on a coloured (mint) surface. */
export const OnColoredBackground = () => (
  <div className="bg-accent-base-contrast-subtle flex items-center gap-1 rounded-lg px-6 pt-6 pb-40 text-base">
    Felleskostnader
    <Toggletip defaultOpen>
      <ToggletipTrigger aria-label="Mer om felleskostnader" variant="info">
        <InfoCircle />
      </ToggletipTrigger>
      <ToggletipContent aria-label="Mer om felleskostnader" placement="bottom">
        Felleskostnader dekker borettslagets felles utgifter, som vedlikehold, forsikring,
        renovasjon og eventuell felles gjeld.
      </ToggletipContent>
    </Toggletip>
  </div>
);

/** All four placements, open at once on a white surface, to check the border runs unbroken into each arrow. */
export const AllPlacementsOpen = () => (
  <div className="flex flex-wrap items-center justify-center gap-x-80 gap-y-32 rounded-lg p-32">
    {(['top', 'bottom', 'left', 'right'] as const).map((placement) => (
      <Toggletip key={placement} defaultOpen>
        <ToggletipTrigger aria-label={`Vis ${placement}`} variant="info">
          <InfoCircle />
        </ToggletipTrigger>
        <ToggletipContent aria-label={`Plassering ${placement}`} placement={placement}>
          Plassering: {placement}.
        </ToggletipContent>
      </Toggletip>
    ))}
  </div>
);

/**
 * The popover sits 8px from the trigger by default. Pass `offset` to change it.
 */
export const Offset: Story = {
  render: () => (
    <Toggletip>
      <ToggletipTrigger aria-label="Vis med større avstand" variant="info">
        <InfoCircle />
      </ToggletipTrigger>
      <ToggletipContent aria-label="Større avstand" offset={32} placement="bottom">
        Denne toggletippen åpner 32px under triggeren.
      </ToggletipContent>
    </Toggletip>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Vis med større avstand' });
    await userEvent.click(trigger);
    const dialog = await body.findByRole('dialog', { name: 'Større avstand' });
    const popover = dialog.closest('.gm-toggletip');
    await expect(popover).not.toBeNull();
    const gap = popover!.getBoundingClientRect().top - trigger.getBoundingClientRect().bottom;
    await expect(Math.round(gap)).toBe(32);
  },
};

/**
 * The content may include a link. Tabbing past the last focusable element closes
 * the toggletip and returns focus to the trigger.
 */
export const WithLink = () => (
  <p className="max-w-prose text-base">
    Du kan lese mer om{' '}
    <Toggletip>
      <ToggletipTrigger variant="definition">andelsbolig</ToggletipTrigger>
      <ToggletipContent aria-label="Forklaring av andelsbolig">
        En andelsbolig er en bolig du eier gjennom en andel i et borettslag.{' '}
        <a className="underline" href="https://www.obos.no" rel="noreferrer" target="_blank">
          Les mer hos OBOS
        </a>
        .
      </ToggletipContent>
    </Toggletip>{' '}
    på nettsidene våre.
  </p>
);

/**
 * A `definition` toggletip placed roughly in the middle of a long running text
 * (about 800px / 50rem tall), to check how the popover positions itself within a
 * real document flow.
 */
export const InRunningText = () => (
  <div className="max-w-prose text-base [&_p]:mb-4">
    <p>
      Å kjøpe sin første bolig er en av de største økonomiske beslutningene de fleste tar. Før du
      legger inn bud, er det lurt å sette seg inn i hva slags eierform boligen har, hva
      felleskostnadene dekker, og hvilke rettigheter og plikter som følger med. Eierformen påvirker
      både prisen, finansieringen og hverdagen din som beboer.
    </p>
    <p>
      I Norge er de to vanligste eierformene selveier og andel. En selveierbolig betyr at du eier
      boligen din direkte, ofte som en seksjon i et eierseksjonssameie. Du står da fritt til å
      selge, leie ut og pantsette boligen innenfor lovens rammer, og du betaler eiendomsskatt og
      fellesutgifter til sameiet.
    </p>
    <p>
      Boligen i dette eksempelet selges derimot som et{' '}
      <Toggletip>
        <ToggletipTrigger variant="definition">borettslag</ToggletipTrigger>
        <ToggletipContent aria-label="Forklaring av borettslag">
          Et borettslag er et selskap som eier en eller flere boligeiendommer, der du kjøper en
          andel som gir deg borett til en bestemt bolig.
        </ToggletipContent>
      </Toggletip>
      . Det betyr at du kjøper en andel i selskapet framfor selve boligen, og at andelen gir deg
      rett til å bo i en bestemt leilighet. Denne forskjellen har betydning både for hvordan kjøpet
      finansieres og for hvilke avgjørelser fellesskapet tar sammen.
    </p>
    <p>
      Mange borettslag har det som kalles fellesgjeld. Det er lån som hele laget står ansvarlig for,
      og din andel av denne gjelda betjenes gjennom de månedlige felleskostnadene. Prisen du ser i
      en annonse, er gjerne innskuddet — det du faktisk betaler for andelen — mens den totale prisen
      også inkluderer din andel av fellesgjelda. Det er derfor viktig å se på begge tallene når du
      sammenligner boliger.
    </p>
    <p>
      Felleskostnadene varierer mye fra lag til lag. De dekker som regel vedlikehold av
      fellesarealer, forsikring av bygningene, renovasjon, og ofte oppvarming og vann. I noen lag
      inngår også kabel-TV og internett. En lav felleskostnad er ikke nødvendigvis et godt tegn
      dersom laget har et stort vedlikeholdsetterslep, for da kan kostnadene øke betydelig i årene
      som kommer.
    </p>
    <p>
      Før du kjøper, bør du lese gjennom årsregnskapet, vedtektene og eventuelle referater fra
      generalforsamlingen. Disse dokumentene forteller mye om økonomien i laget, planlagte
      prosjekter og hvordan fellesskapet fungerer. En godt drevet forening med en sunn økonomi gir
      trygghet og forutsigbarhet, mens et lag med dårlig vedlikehold og høy gjeld kan gi ubehagelige
      overraskelser.
    </p>
    <p>
      Til slutt er det verdt å huske at du som andelseier også får et ansvar. Du deltar på
      generalforsamlingen, er med på å bestemme hvordan laget skal driftes, og bidrar til
      fellesskapet. For mange er nettopp dette en av fordelene med å bo i borettslag: du står ikke
      alene om de store avgjørelsene, og vedlikeholdet av bygningene er et felles ansvar.
    </p>
  </div>
);
