'use client';
import { Checkbox } from '@obosbbl/grunnmuren-react';
import { type ReactFormField, getFormHookHelpers } from '@tanstack/react-form';
import type { ComponentProps } from 'react';

import { firstErrorMessage } from '../first-error-message';
import type { StrictFieldComponent } from './field-component';

export type CheckboxFieldProps = Omit<
  ComponentProps<typeof Checkbox>,
  'name' | 'isSelected' | 'defaultSelected' | 'errorMessage' | 'validationBehavior'
>;

function CheckboxInput({
  field,
  onChange,
  onBlur,
  ...props
}: CheckboxFieldProps & { field: ReactFormField<boolean> }) {
  return (
    <Checkbox
      {...props}
      validationBehavior="aria"
      name={field.name}
      isSelected={field.value}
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

export const CheckboxField: StrictFieldComponent<CheckboxFieldProps, boolean> =
  getFormHookHelpers().fieldComponent.strict()({
    component: CheckboxInput,
    replaceProperty: 'field',
  });
