import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { UNSAFE_Step as Step, UNSAFE_Stepper as Stepper } from './stepper';

const meta: Meta<typeof Stepper> = {
  title: 'Stepper',
  component: Stepper,
  parameters: {
    layout: 'centered',
  },
  args: {
    onSelectionChange: fn(),
    selectedKey: 'personalia',
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// This allows us to update the args from within the story
// so the args shown in storybook reflects the changes in the component
// See https://storybook.js.org/docs/writing-stories/args#setting-args-from-within-a-story
function useStepperArgs(): Omit<ComponentProps<typeof Stepper>, 'children'> {
  const [{ onSelectionChange: originalSelectionChange, ...args }, updateArgs] =
    useArgs<ComponentProps<typeof Stepper>>();

  function onSelectionChange(key: Parameters<NonNullable<typeof originalSelectionChange>>[0]) {
    originalSelectionChange?.(key);
    updateArgs({ selectedKey: key });
  }

  return { ...args, onSelectionChange };
}

export const Example: Story = {
  // For some reason we need to define the parameter _args even though it is unused,
  // otherwise Storybook won't render the story controls correctly
  render: (_args) => {
    const args = useStepperArgs();
    return (
      <Stepper {...args}>
        <Step id="personalia">Personalia</Step>
        <Step id="kontakt">Kontaktinformasjon</Step>
        <Step id="betaling">Betalingsinformasjon</Step>
        <Step id="oppsummering">Oppsummering</Step>
      </Stepper>
    );
  },
};

export const OnMobile: Story = {
  // Note that this only works in single story mode, not docs or isolation mode
  globals: {
    viewport: { value: 'mobile2' },
  },

  render: (_args) => {
    const args = useStepperArgs();
    return (
      <Stepper {...args}>
        <Step id="personalia">Personalia</Step>
        <Step id="kontakt">Kontaktinformasjon</Step>
        <Step id="levering">Leveringsinformasjon</Step>
        <Step id="betaling">Betalingsinformasjon</Step>
        <Step id="samtykke">Samtykke</Step>
        <Step id="gjennomgang">Gjennomgang</Step>
        <Step id="oppsummering">Oppsummering</Step>
      </Stepper>
    );
  },
};

export const WithProgress: Story = {
  args: {
    completedKeys: ['personalia'],
    allowsSelectingIncompleteSteps: true,
  },
  render: (_args) => {
    const args = useStepperArgs();
    return (
      <Stepper {...args}>
        <Step id="personalia" progress={100}>
          Personalia
        </Step>
        <Step id="kontakt" progress={50}>
          Kontaktinformasjon
        </Step>
        <Step id="betaling" progress={25}>
          Betalingsinformasjon
        </Step>
        <Step id="oppsummering" progress={0}>
          Oppsummering
        </Step>
      </Stepper>
    );
  },
};

export const CompletedSteps: Story = {
  args: {
    completedKeys: ['personalia', 'kontakt', 'betaling', 'oppsummering'],
  },
  render: (_args) => {
    const args = useStepperArgs();
    return (
      <Stepper {...args}>
        <Step id="personalia">Personalia</Step>
        <Step id="kontakt">Kontaktinformasjon</Step>
        <Step id="betaling">Betalingsinformasjon</Step>
        <Step id="oppsummering">Oppsummering</Step>
      </Stepper>
    );
  },
};

export const WithHrefLinks: Story = {
  render: (_args) => {
    const args = useStepperArgs();
    return (
      <Stepper {...args}>
        <Step id="personalia" href="#step-1">
          Personalia
        </Step>
        <Step id="kontakt" href="#step-2">
          Kontaktinformasjon
        </Step>
        <Step id="betaling" href="#step-3">
          Betalingsinformasjon
        </Step>
        <Step id="oppsummering" href="#step-4">
          Oppsummering
        </Step>
      </Stepper>
    );
  },
};

export const DisabledSteps: Story = {
  args: {
    allowsSelectingIncompleteSteps: true,
  },
  render: (_args) => {
    const args = useStepperArgs();
    return (
      <Stepper {...args}>
        <Step id="personalia">Personalia</Step>
        <Step id="kontakt" isDisabled>
          Kontaktinformasjon
        </Step>
        <Step id="betaling" isDisabled>
          Betalingsinformasjon
        </Step>
        <Step id="oppsummering" isDisabled>
          Oppsummering
        </Step>
      </Stepper>
    );
  },
};
