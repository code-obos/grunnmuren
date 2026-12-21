'use client';
import { RadioGroup } from '@obosbbl/grunnmuren-react';
import { type ReactFormField, getFormHookHelpers } from '@tanstack/react-form';
import type { ComponentProps } from 'react';

import { firstErrorMessage } from '../first-error-message';
import type { StrictFieldComponent } from './field-component';
import { optionalLabel } from './optional-label';

export type RadioGroupFieldProps = Omit<
  ComponentProps<typeof RadioGroup>,
  'name' | 'value' | 'defaultValue' | 'errorMessage' | 'validationBehavior'
>;

function RadioGroupInput({
  field,
  label,
  isRequired,
  onChange,
  onBlur,
  ...props
}: RadioGroupFieldProps & { field: ReactFormField<string> }) {
  return (
    <RadioGroup
      {...props}
      label={optionalLabel(label, isRequired)}
      isRequired={isRequired}
      validationBehavior="aria"
      name={field.name}
      // '' means nothing selected, React Aria wants null for that
      value={field.value === '' ? null : field.value}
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

export const RadioGroupField: StrictFieldComponent<RadioGroupFieldProps, string> =
  getFormHookHelpers().fieldComponent.strict()({
    component: RadioGroupInput,
    replaceProperty: 'field',
  });
