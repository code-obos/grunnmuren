'use client';
import { TextField as GrunnmurenTextField } from '@obosbbl/grunnmuren-react';
import { type FieldWithValue, getFormHookHelpers } from '@tanstack/react-form';
import type { ComponentProps } from 'react';

import { firstErrorMessage } from '../first-error-message';
import { optionalLabel } from './optional-label';

export type TextFieldProps = Omit<
  ComponentProps<typeof GrunnmurenTextField>,
  'name' | 'value' | 'defaultValue' | 'errorMessage' | 'validationBehavior'
>;

export function TextInput({
  field,
  label,
  isRequired,
  onChange,
  onBlur,
  ...props
}: TextFieldProps & { field: FieldWithValue<string> }) {
  return (
    <GrunnmurenTextField
      {...props}
      label={optionalLabel(label, isRequired)}
      isRequired={isRequired}
      validationBehavior="aria"
      name={field.name}
      value={field.value}
      onChange={(value) => {
        field.handleChange(value);
        onChange?.(value);
      }}
      onBlur={(event) => {
        field.handleBlur();
        onBlur?.(event);
      }}
      errorMessage={firstErrorMessage(field)}
    />
  );
}

export const TextField = getFormHookHelpers().fieldComponent.strict(TextInput, 'field');
