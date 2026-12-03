// This component is based on a copy of ../textfield/TextField, refactoring is TBD: https://github.com/code-obos/grunnmuren/pull/722#issuecomment-1931478786
import { cva, cx } from 'cva';
import type { Ref } from 'react';
import { Group } from 'react-aria-components/Group';
import { Input } from 'react-aria-components/Input';
import {
  NumberField as RACNumberField,
  type NumberFieldProps as RACNumberFieldProps,
} from 'react-aria-components/NumberField';

import { type FieldClassNames, formField, input, inputGroup } from '../classes';
import { InputAddonDivider } from '../internals';
import { Description } from '../label/description';
import { ErrorMessageOrFieldError } from '../label/error-messsage-or-field-error';
import { Label } from '../label/label';

type NumberFieldProps = {
  /** Additional CSS className for the element. */
  className?: string;
  /** Class name overrides for the label, description, input and error message. */
  classNames?: FieldClassNames;
  /**
   * Whether the field must be filled in before the form can be submitted. Set to `false` to append "(valgfritt)" to the label.
   * @default true
   */
  isRequired?: boolean;
  /** Help text for the form control. */
  description?: React.ReactNode;
  /** Error message for the form control. Automatically sets `isInvalid` to true */
  errorMessage?: React.ReactNode;
  /** Element to be rendered in the left side of the input. */
  leftAddon?: React.ReactNode;
  /** Label for the form control. */
  label?: React.ReactNode;
  /** Element to be rendered in the right side of the input. */
  rightAddon?: React.ReactNode;
  /** Placeholder text. Only visible when the input value is empty. */
  placeholder?: string;
  /**
   * Text alignment of the input
   * @default left
   */
  textAlign?: 'left' | 'right';
  /** Additional style properties for the element. */
  style?: React.CSSProperties;
  /** Add a divider between the left/right addons and the input */
  withAddonDivider?: boolean;
  /** Defines the number of characters and determines the width of the input element, a value of 0 will be ignored */
  size?: number;
  /** Defines the maximum numeric value */
  maxValue?: number;
  /** Defines the minimum numeric value */
  minValue?: number;
  /** Ref for the input element. */
  ref?: Ref<HTMLInputElement>;
} & Omit<
  RACNumberFieldProps,
  'className' | 'isReadOnly' | 'isDisabled' | 'children' | 'style' | 'hideStepper'
>;

const inputVariants = cva({
  composes: input,
  variants: {
    textAlign: {
      right: 'text-right',
      left: '',
    },
    autoWidth: {
      true: 'max-w-fit',
      false: '',
    },
  },
});

function NumberField(props: NumberFieldProps) {
  const {
    className,
    classNames,
    description,
    errorMessage,
    isRequired = true,
    label,
    leftAddon,
    isInvalid: _isInvalid,
    textAlign,
    rightAddon,
    withAddonDivider,
    size,
    ref,
    ...restProps
  } = props;

  // the order of the conditions matter here, because providing a value for isInvalid makes the validation state "controlled",
  // which will override any built in validation
  const isInvalid = !!errorMessage || _isInvalid;

  return (
    <RACNumberField
      {...restProps}
      className={cx(className, formField)}
      isInvalid={isInvalid}
      isRequired={isRequired}
    >
      {label && (
        <Label className={classNames?.label} isOptional={!isRequired}>
          {label}
        </Label>
      )}
      {description && <Description className={classNames?.description}>{description}</Description>}

      {leftAddon || rightAddon ? (
        <Group className={cx(classNames?.input, inputGroup, { 'w-fit': !!size })}>
          {leftAddon}
          {withAddonDivider && leftAddon && <InputAddonDivider />}
          <Input
            className={inputVariants({
              textAlign,
              isGrouped: true,
              autoWidth: !!size,
            })}
            ref={ref}
            size={size}
          />
          {withAddonDivider && rightAddon && <InputAddonDivider />}
          {rightAddon}
        </Group>
      ) : (
        <Input
          className={cx(classNames?.input, inputVariants({ textAlign, autoWidth: !!size }))}
          ref={ref}
          size={size}
        />
      )}

      <ErrorMessageOrFieldError errorMessage={errorMessage} className={classNames?.errorMessage} />
    </RACNumberField>
  );
}

export { NumberField, type NumberFieldProps };
