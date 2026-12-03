'use client';
import { Select, type SelectProps } from '@obosbbl/grunnmuren-react';
import { type FieldWithValue, getFormHookHelpers } from '@tanstack/react-form';

import { firstErrorMessage } from '../first-error-message';
import { optionalLabel } from './optional-label';

export type SelectFieldProps = Omit<
  SelectProps<object>,
  'name' | 'selectedKey' | 'defaultSelectedKey' | 'errorMessage' | 'validationBehavior'
>;

function SelectInput({
  field,
  label,
  isRequired,
  onSelectionChange,
  onBlur,
  ...props
}: SelectFieldProps & { field: FieldWithValue<string> }) {
  return (
    <Select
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

export const SelectField = getFormHookHelpers().fieldComponent.strict(SelectInput, 'field');
