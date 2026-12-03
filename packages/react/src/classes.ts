import { cva, cx } from 'cva';

const formField = cx('group flex flex-col gap-2');
const formFieldError = cx(
  'bg-danger-surface-tinted text-danger-text-subtle description w-fit px-2 py-1',
  'group-data-[slot=file-upload]:rounded-lg',
);

const input = cva({
  base: [
    // All inputs should always have a white background (this also ensures that type="search" on Safri doesn't get a gray background)
    'bg-neutral-surface-default',
    // Use box-content to enable auto width based on number of characters (size)
    // Setting min-height to prevent the input from collapsing in Safari
    // Combining these with a padding-y as base classes makes it easier to standardize the height (44px) of all inputs
    'box-content min-h-6 py-2.5',
    'placeholder-neutral-text-subtle ring-neutral-border-strong paragraph rounded-md font-normal ring-1 outline-hidden',
    // invalid styles
    'group-data-invalid:ring-focus group-data-invalid:ring-danger-border-default',
    // Fix invisible ring on safari: https://github.com/tailwindlabs/tailwindcss.com/issues/1135
    'appearance-none',
  ],
  variants: {
    // Focus rings. Can either be :focus or :focus-visible based on the needs of the particular component.
    focusModifier: {
      focus:
        'focus:ring-focus group-data-invalid:focus:ring-danger-border-default group-data-invalid:focus:ring-3',
      visible:
        'data-focus-visible:ring-focus group-data-invalid:data-focus-visible:ring-danger-border-default group-data-invalid:data-focus-visible:ring-3',
    },
    isGrouped: {
      false: 'px-3',
      true: 'flex-1 ring-0!',
    },
  },
  defaultVariants: {
    focusModifier: 'focus',
    isGrouped: false,
  },
});

const inputGroup = cx([
  'focus-within:ring-focus bg-neutral-surface-default ring-neutral-border-strong paragraph inline-flex items-center gap-3 overflow-hidden rounded-md px-3 ring-1',
  'group-data-invalid:ring-focus group-data-invalid:ring-danger-border-default group-data-invalid:focus-within:ring-danger-border-default group-data-invalid:focus-within:ring-3',
]);

const dropdown = {
  popover: cx(
    'data-entering:fade-in data-exiting:fade-out data-entering:animate-in data-exiting:animate-out border-neutral-border-strong bg-neutral-surface-default min-w-(--trigger-width) overflow-y-auto rounded-md border shadow-sm',
  ),
  // overflow-x-hidden is needed to prevent visible vertical scrollbars from overflowing the border radius of the popover
  listbox: cx('description max-h-100 overflow-x-hidden outline-hidden'),
  chevronIcon: cx(
    'text-base transition-transform duration-150 group-data-open:rotate-180 motion-reduce:transition-none',
  ),
};

const animateIconVariants = cva({
  base: '*:[svg]:shrink-0 *:[svg]:transition-transform',
  variants: {
    animateIcon: {
      right: 'hover:*:[svg]:motion-safe:translate-x-1',
      left: 'hover:*:[svg]:motion-safe:-translate-x-1',
      down: 'hover:*:[svg]:motion-safe:translate-y-1',
      up: 'hover:*:[svg]:motion-safe:-translate-y-1',
      'up-right':
        'hover:*:[svg]:motion-safe:translate-x-0.5 hover:*:[svg]:motion-safe:-translate-y-0.5',
    },
  },
});

/**
 * Class name overrides for the inner parts of a form field. Merged with the default classes.
 */
type FieldClassNames = {
  label?: string;
  description?: string;
  input?: string;
  errorMessage?: string;
};

export {
  type FieldClassNames,
  dropdown,
  formField,
  formFieldError,
  input,
  inputGroup,
  animateIconVariants,
};
