import { Check as CheckIcon } from '@obosbbl/grunnmuren-icons-react';
import { cx } from 'cva';
import type { Ref } from 'react';
import {
  CheckboxButton,
  CheckboxField,
  type CheckboxProps as RACCheckboxProps,
} from 'react-aria-components/Checkbox';
import { filterDOMProps } from 'react-aria/filterDOMProps';

import { Description } from '../label/description';
import { ErrorMessageOrFieldError } from '../label/error-messsage-or-field-error';

const defaultClasses = cx([
  'group relative left-0 -mx-2.5 inline-flex max-w-fit cursor-pointer items-start gap-4 p-2.5 leading-7',
]);

// Pulling this out into it's own component. Will probably export it in the future
// so it can be used in other views, outside of an input of type checkbox, like in table rows.
function CheckmarkBox() {
  return (
    <span
      className={cx([
        'border-neutral-border-strong text-primary-base-contrast-default relative left-0 grid flex-none place-content-center rounded-sm border-2',
        // to vertically align the radio we need to calculate the label's height, which is equal to it's font size multiplied by the line height.
        // For the ::before psuedo element the line height of the label is always 1em.
        // When we know the height of the label we use the height of the radio to push it down to align with the label's first line
        // TODO: 1.75 here is the unit less lineheight, altough we use 1.75rem as the line height, so there is a mismatch here. Revisit this when we've worked on typography in v2. Should this be a CSS custom property instead?
        'mt-[calc((1em*1.75-24px)/2)] size-[24px]',
        // selected
        'group-data-selected:group-not-data-hovered:group-not-data-invalid:border-primary-base-default group-data-selected:group-not-data-hovered:group-not-data-invalid:bg-primary-base-default',
        'group-data-selected:group-not-data-hovered:group-data-invalid:border-danger-border-default group-data-selected:group-not-data-hovered:group-data-invalid:bg-danger-base-default',
        // focus
        'group-data-focus-visible:outline-focus-offset',
        // hovered
        'group-data-hovered:group-data-invalid:bg-danger-surface-hover',
        'group-data-hovered:border-primary-border-default',
        'group-data-hovered:bg-primary-surface-hover',
        'group-data-hovered:group-data-selected:group-not-data-invalid:border-primary-border-strong',
        'group-data-hovered:group-data-selected:group-not-data-invalid:bg-primary-base-hover',
        // invalid - The border is 1 px thicker when invalid. We don't actually want to change the border width, as that causes the element's size to change
        // so we use an inner shadow of 1 px instead to pad the actual border
        'group-data-invalid:border-danger-border-default group-data-invalid:shadow-danger-border-default group-data-invalid:shadow-[inset_0_0_0_1px]',
      ])}
    >
      <CheckIcon className="group-data-invalid:group-data-hovered:group-data-selected:text-danger-base-default size-full opacity-0 group-data-selected:opacity-100" />
    </span>
  );
}

type CheckboxProps = {
  children: React.ReactNode;
  /** Additional CSS className for the element. */
  className?: string;
  /** Help text for the form control. */
  description?: React.ReactNode;
  /** Error message for the form control. Automatically sets `isInvalid` to true */
  errorMessage?: React.ReactNode;
  /** Additional style properties for the element. */
  style?: React.CSSProperties;
  /** Ref for the element. */
  ref?: Ref<HTMLLabelElement>;
} & Omit<RACCheckboxProps, 'isDisabled' | 'style' | 'children' | 'isIndeterminate' | 'isReadOnly'>;

function Checkbox(props: CheckboxProps) {
  const {
    children,
    className,
    description,
    errorMessage,
    isInvalid: _isInvalid,
    onHoverChange,
    onHoverEnd,
    onHoverStart,
    ref,
    render,
    slot,
    style,
    ...restProps
  } = props;

  // providing a value for isInvalid makes the validation state "controlled", so it has to stay undefined
  // for errors from the form or the browser to show
  const isInvalid = !!errorMessage || _isInvalid;

  // DOM props (data attributes, event handlers and so on) belong on the clickable label, not on the wrapper.
  // id and onClick are for the input, and the field passes them on.
  const { id: _id, onClick: _onClick, ...labelProps } = filterDOMProps(restProps, { global: true });
  const fieldProps = Object.fromEntries(
    Object.entries(restProps).filter(([key]) => !(key in labelProps)),
  );

  return (
    // An explicit null slot opts out of context, as a table header only accepts checkboxes with a slot
    <CheckboxField {...fieldProps} isInvalid={isInvalid} slot={slot ?? null}>
      <CheckboxButton
        {...labelProps}
        className={cx(className, defaultClasses)}
        onHoverChange={onHoverChange}
        onHoverEnd={onHoverEnd}
        onHoverStart={onHoverStart}
        ref={ref}
        render={render}
        style={style}
      >
        <CheckmarkBox />
        {children}
      </CheckboxButton>
      {description && (
        <Description className="block" elementType="div">
          {description}
        </Description>
      )}
      <ErrorMessageOrFieldError className="mt-2 block" errorMessage={errorMessage} />
    </CheckboxField>
  );
}

export { Checkbox, type CheckboxProps };
