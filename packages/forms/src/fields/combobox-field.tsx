'use client';
import { Combobox, type ComboboxProps } from '@obosbbl/grunnmuren-react';
import { type FieldWithValue, getFormHookHelpers } from '@tanstack/react-form';

import { firstErrorMessage } from '../first-error-message';
import { optionalLabel } from './optional-label';

export type ComboboxFieldProps = Omit<
  ComboboxProps<object>,
  'name' | 'selectedKey' | 'defaultSelectedKey' | 'errorMessage' | 'validationBehavior'
>;

function ComboboxInput({
  field,
  label,
  isRequired,
  onSelectionChange,
  onBlur,
  ...props
}: ComboboxFieldProps & { field: FieldWithValue<string> }) {
  return (
    <Combobox
      {...props}
      label={optionalLabel(label, isRequired)}
      isRequired={isRequired}
      validationBehavior="aria"
      name={field.name}
      // '' means nothing selected, React Aria wants null for that
      selectedKey={field.value === '' ? null : field.value}
      onSelectionChange={(key) => {
        field.handleChange(key == null ? '' : String(key));
        onSelectionChange?.(key);
      }}
      onBlur={(event) => {
        field.handleBlur();
        onBlur?.(event);
      }}
      errorMessage={firstErrorMessage(field)}
    />
  );
}

export const ComboboxField = getFormHookHelpers().fieldComponent.strict(ComboboxInput, 'field');
