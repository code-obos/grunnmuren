import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_SLOT, Provider } from 'react-aria-components/slots';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button, ButtonContext } from '../button';
import {
  UNSAFE_Carousel as Carousel,
  UNSAFE_CarouselButton as CarouselButton,
  UNSAFE_CarouselControls as CarouselControls,
  UNSAFE_CarouselItem as CarouselItem,
  UNSAFE_CarouselItems as CarouselItems,
  UNSAFE_CarouselItemsContainer as CarouselItemsContainer,
} from '../carousel';
import { TabbedImageGallery } from '../carousel/carousel.stories';
import { Footer, Header, Heading } from '../content';
import { Dialog, DialogTrigger, Modal } from './modal';

const meta = {
  title: 'Modal',
  component: Modal,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    isDismissable: true,
    fullscreen: false,
  },
  argTypes: {
    zIndex: { control: { type: 'number' } },
  },
  render: (props) => {
    return (
      <div className="p-4">
        <DialogTrigger>
          <Button>Åpne</Button>
          <Modal {...props}>
            <Dialog>
              <Header>
                <Heading level={2}>Hvitevarer</Heading>
                <Button slot="close" />
              </Header>
              <p>
                Denne boligen har tilvalg om hvitevarer fra HTH. Mulighet for vaskemaskin,
                tørketrommel, oppvaskmaskin eller å avstå dette tilbudet.
              </p>
              <Heading level={3} className="heading-xs">
                Andre tilvalg
              </Heading>
              <p>
                Vi er opptatt av at du skal bli fornøyd og kan skape ditt drømmehjem med tilvalg.
                Det er viktig å huske at når vi gjør endringer i standarden på boligen, kommer blant
                annet montering, tilpasninger og transport som en tilleggskostnad. Vi bestiller
                varer i store kvanta, og å fjerne varer fra totalleveransen gjør prisen på resten av
                varene høyere, som betyr at vi ikke alltid har mulighet til å gi deg fradrag på
                varene du velger bort. Når du bestiller tilvalg hos oss gir vi deg en totalpris på
                oppgraderingen som inkluderer alt dette, hvilket gjør det litt vanskeligere å
                sammenligne priser på lignende varer i butikk.
              </p>
              <Button slot="close">Lukk</Button>
            </Dialog>
          </Modal>
        </DialogTrigger>
      </div>
    );
  },
} satisfies Meta<typeof Modal>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ModalStory: Story = {};

export const MultipleActions: Story = {
  render: () => (
    <div className="p-4">
      <DialogTrigger>
        <Button>Åpne</Button>
        <Modal>
          <Dialog>
            <Header>
              <Heading level={2}>Hvitevarer</Heading>
              <Button slot="close" />
            </Header>
            <p>
              Denne boligen har tilvalg om hvitevarer fra HTH. Mulighet for vaskemaskin,
              tørketrommel, oppvaskmaskin eller å avstå dette tilbudet.
            </p>
            <Footer>
              <Button onPress={() => console.log('SAVED!')} slot="close">
                Lagre
              </Button>
              <Button variant="tertiary" slot="close">
                Avbryt
              </Button>
            </Footer>
          </Dialog>
        </Modal>
      </DialogTrigger>
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <div className="p-4">
        <DialogTrigger>
          <Button onPress={() => setIsOpen(true)}>Open Modal</Button>
          <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
            <Dialog>
              <Header>
                <Heading level={2}>Tittel</Heading>
                <Button slot="close" />
              </Header>
              <p>Denne modalen er controlled.</p>
              <Button onPress={() => setIsOpen(false)} slot="close">
                Lukk
              </Button>
            </Dialog>
          </Modal>
        </DialogTrigger>
      </div>
    );
  },
};

export const AsyncControlled: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(false);
    const [countdown, setCountdown] = useState(0);

    const handleClose = () => {
      setCountdown(3);
    };

    useEffect(() => {
      if (countdown > 0) {
        const interval = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              setIsOpen(false);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

        return () => clearInterval(interval);
      }
    }, [countdown]);

    return (
      <div className="p-4">
        <div>
          <Button onPress={() => setIsOpen(true)}>Open Modal</Button>
          <Modal isOpen={isOpen} onOpenChange={setIsOpen} isDismissable={false}>
            <Dialog>
              <Header>
                <Heading level={2}>Tittel</Heading>
              </Header>
              <p>Denne modalen er controlled.</p>
              {countdown > 0 && <strong>Lukkes om {countdown} s.</strong>}
              <Button onPress={handleClose}>Lukk</Button>
            </Dialog>
          </Modal>
        </div>
      </div>
    );
  },
};

export const CustomZIndex: Story = {
  render: () => (
    <div className="p-4">
      <DialogTrigger>
        <Button>Åpne</Button>
        <Modal zIndex={50}>
          <Dialog>
            <Header>
              <Heading level={2}>Hvitevarer</Heading>
              <Button slot="close" />
            </Header>
            <p>
              Denne boligen har tilvalg om hvitevarer fra HTH. Mulighet for vaskemaskin,
              tørketrommel, oppvaskmaskin eller å avstå dette tilbudet.
            </p>
            <Heading level={3} className="heading-xs">
              Andre tilvalg
            </Heading>
            <p>
              Vi er opptatt av at du skal bli fornøyd og kan skape ditt drømmehjem med tilvalg. Det
              er viktig å huske at når vi gjør endringer i standarden på boligen, kommer blant annet
              montering, tilpasninger og transport som en tilleggskostnad. Vi bestiller varer i
              store kvanta, og å fjerne varer fra totalleveransen gjør prisen på resten av varene
              høyere, som betyr at vi ikke alltid har mulighet til å gi deg fradrag på varene du
              velger bort. Når du bestiller tilvalg hos oss gir vi deg en totalpris på
              oppgraderingen som inkluderer alt dette, hvilket gjør det litt vanskeligere å
              sammenligne priser på lignende varer i butikk.
            </p>
            <Button slot="close">Lukk</Button>
          </Dialog>
        </Modal>
      </DialogTrigger>
    </div>
  ),
};

export const Fullscreen: Story = {
  render: () => (
    <div className="p-4">
      <DialogTrigger>
        <Button>Åpne fullskjerm</Button>
        <Modal fullscreen>
          <Dialog>
            <Header>
              <Heading level={2}>Fullskjerm modal</Heading>
              <Button slot="close" />
            </Header>
            <p>Denne modalen dekker hele skjermen.</p>
            <Button slot="close">Lukk</Button>
          </Dialog>
        </Modal>
      </DialogTrigger>
    </div>
  ),
};

export const ImageGalleryModal: Story = {
  render: () => (
    <div className="p-4">
      <DialogTrigger>
        <Button>Åpne bildegalleri</Button>
        <Modal fullscreen>
          <Dialog className="container h-full">
            <Header>
              <Heading level={2}>Bildegalleri - Eksempel</Heading>
              <Button slot="close" />
            </Header>
            <TabbedImageGallery />
          </Dialog>
        </Modal>
      </DialogTrigger>
    </div>
  ),
};

const body = within(document.body);
const isClosed = () => waitFor(() => expect(body.queryByRole('dialog')).toBeNull());

export const OverlayProps: Story = {
  render: function Render() {
    const inputRef = useRef<HTMLInputElement>(null);
    return (
      <div className="flex gap-4 p-4">
        <input ref={inputRef} aria-label="Fokus etter lukking" className="border px-2" />
        <DialogTrigger>
          <Button>Åpne</Button>
          {/* Escape closes it even though clicking outside doesn't */}
          <Modal
            isDismissable={false}
            isKeyboardDismissDisabled={false}
            restoreFocus={inputRef}
            className={({ isEntering }) => (isEntering ? 'is-entering' : 'is-open')}
          >
            <Dialog>
              {({ close }) => (
                <>
                  <Heading level={2} slot="title">
                    Tittel uten header
                  </Heading>
                  <p>Lukkes med Escape, eller knappen under.</p>
                  <Button onPress={close}>Lukk via render-funksjon</Button>
                </>
              )}
            </Dialog>
          </Modal>
        </DialogTrigger>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Åpne' }));
    const dialog = await body.findByRole('dialog');
    await expect(dialog).toHaveAccessibleName('Tittel uten header');
    await expect(dialog.closest('.is-open, .is-entering')).not.toBeNull();

    await userEvent.keyboard('{Escape}');
    await isClosed();
    // React Aria restores focus a frame after the dialog unmounts
    await waitFor(() => expect(canvas.getByLabelText('Fokus etter lukking')).toHaveFocus());

    await userEvent.click(canvas.getByRole('button', { name: 'Åpne' }));
    await userEvent.click(await body.findByRole('button', { name: 'Lukk via render-funksjon' }));
    await isClosed();
  },
};

/** A consumer's own button slots, set up with grunnmuren's ButtonContext */
const Counter = () => {
  const [count, setCount] = useState(0);
  return (
    <Provider
      values={[
        [
          ButtonContext,
          { slots: { [DEFAULT_SLOT]: {}, increment: { onPress: () => setCount((c) => c + 1) } } },
        ],
      ]}
    >
      <p>Antall: {count}</p>
      <Button slot="increment">Pluss én</Button>
    </Provider>
  );
};

export const ButtonSlots: Story = {
  render: () => (
    <div className="p-4">
      <DialogTrigger>
        <Button>Åpne</Button>
        <Modal>
          <Dialog>
            <Header>
              <Heading level={2}>Egne knappeslots</Heading>
              <Button slot="close" />
            </Header>
            <Counter />
            <Carousel>
              <CarouselItemsContainer>
                <CarouselItems>
                  <CarouselItem className="grid h-24 shrink-0 grow-0 basis-full place-items-center">
                    <Button className="w-full">Full bredde</Button>
                  </CarouselItem>
                  <CarouselItem className="grid h-24 shrink-0 grow-0 basis-full place-items-center">
                    <Button slot="close">Lukk fra slide</Button>
                  </CarouselItem>
                </CarouselItems>
              </CarouselItemsContainer>
              <CarouselControls>
                <CarouselButton slot="prev" />
                <CarouselButton slot="next" />
              </CarouselControls>
            </Carousel>
          </Dialog>
        </Modal>
      </DialogTrigger>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Åpne' }));
    const dialog = within(await body.findByRole('dialog'));

    // Own slots work inside a Dialog, which only knows "close"
    await userEvent.click(dialog.getByRole('button', { name: 'Pluss én' }));
    await expect(dialog.getByText('Antall: 1')).toBeInTheDocument();

    // The Dialog's default button styles don't leak into the carousel
    await expect(dialog.getByRole('button', { name: 'Full bredde' })).not.toHaveClass('w-fit');

    // Carousel controls keep their behaviour from the carousel's own slots
    // A disabled control is invisible, so it has no accessible name to query by
    const prev = document.querySelector<HTMLButtonElement>('[role=dialog] [aria-label="Forrige"]');
    const next = dialog.getByRole('button', { name: 'Neste' });
    await expect(prev).toBeDisabled();
    await userEvent.click(next);
    await waitFor(() => expect(prev).toBeEnabled());

    // A close button on a slide still closes the Dialog
    await userEvent.click(dialog.getByRole('button', { name: 'Lukk fra slide' }));
    await isClosed();
  },
};
