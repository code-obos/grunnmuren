'use client';
import { CheckboxGroup } from '@obosbbl/grunnmuren-react';
import { type ReactFormField, getFormHookHelpers } from '@tanstack/react-form';
import type { ComponentProps } from 'react';

import { firstErrorMessage } from '../first-error-message';
import type { StrictFieldComponent } from './field-component';
import { optionalLabel } from './optional-label';

export type CheckboxGroupFieldProps = Omit<
  ComponentProps<typeof CheckboxGroup>,
  'name' | 'value' | 'defaultValue' | 'errorMessage' | 'validationBehavior'
>;

function CheckboxGroupInput({
  field,
  label,
  isRequired,
  onChange,
  onBlur,
  ...props
}: CheckboxGroupFieldProps & { field: ReactFormField<string[]> }) {
  return (
    <CheckboxGroup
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

export const CheckboxGroupField: StrictFieldComponent<CheckboxGroupFieldProps, string[]> =
  getFormHookHelpers().fieldComponent.strict()({
    component: CheckboxGroupInput,
    replaceProperty: 'field',
  });
