import { cx } from 'cva';
import type { Ref } from 'react';
import { TextArea as RACTextArea } from 'react-aria-components/TextArea';
import {
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
} from 'react-aria-components/TextField';

import { type FieldClassNames, formField, input } from '../classes';
import { Description } from '../label/description';
import { ErrorMessageOrFieldError } from '../label/error-messsage-or-field-error';
import { Label } from '../label/label';

type TextAreaProps = {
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
  /** Label for the form control. */
  label?: React.ReactNode;
  /** Placeholder text. Only visible when the input value is empty. */
  placeholder?: string;
  /** Additional style properties for the element. */
  style?: React.CSSProperties;
  /**
   * The number of visible text lines for the control.
   * @default 2
   */
  rows?: number;
  /** Ref for the textarea element. */
  ref?: Ref<HTMLTextAreaElement>;
} & Omit<RACTextFieldProps, 'className' | 'isReadOnly' | 'isDisabled' | 'children' | 'style'>;

function TextArea(props: TextAreaProps) {
  const {
    className,
    classNames,
    description,
    errorMessage,
    isRequired = true,
    label,
    isInvalid: _isInvalid,
    rows,
    ref,
    ...restProps
  } = props;

  const isInvalid = !!errorMessage || _isInvalid;

  return (
    <RACTextField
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
      <RACTextArea className={cx(classNames?.input, input())} rows={rows} ref={ref} />
      <ErrorMessageOrFieldError errorMessage={errorMessage} className={classNames?.errorMessage} />
    </RACTextField>
  );
}

export { TextArea, type TextAreaProps };
