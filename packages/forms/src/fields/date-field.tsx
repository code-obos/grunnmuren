'use client';
import { type ReactFormField, getFormHookHelpers } from '@tanstack/react-form';

import type { StrictFieldComponent } from './field-component';
import { TextInput, type TextFieldProps } from './text-field';

export type DateFieldProps = Omit<TextFieldProps, 'type'>;

/** The native date input, so the value is always a `yyyy-MM-dd` string. */
export function DateInput({ field, ...props }: DateFieldProps & { field: ReactFormField<string> }) {
  return <TextInput {...props} type="date" field={field} />;
}

export const DateField: StrictFieldComponent<DateFieldProps, string> =
  getFormHookHelpers().fieldComponent.strict()({
    component: DateInput,
    replaceProperty: 'field',
  });
