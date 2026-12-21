'use client';
import { type ReactFormField, getFormHookHelpers } from '@tanstack/react-form';
import { useId } from 'react';

import { marketFor } from '../locale';
import { fieldTranslations } from '../translations';
import { useFormsLocale } from '../use-forms-locale';
import { DateInput, type DateFieldProps } from './date-field';
import type { StrictFieldComponent } from './field-component';
import { TextInput, type TextFieldProps } from './text-field';

const { fieldComponent } = getFormHookHelpers();

type DomainProps = TextFieldProps & { field: ReactFormField<string> };

// Defaults go first so every prop stays overridable by the consumer.
function PhoneInput({ field, ...props }: DomainProps) {
  const locale = useFormsLocale();
  const isNorwegian = marketFor(locale) === 'no';
  return (
    <TextInput
      label={fieldTranslations[locale].phone.label}
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      size={11}
      leftAddon={isNorwegian ? '+47' : undefined}
      withAddonDivider={isNorwegian}
      {...props}
      field={field}
    />
  );
}

function EmailInput({ field, ...props }: DomainProps) {
  const locale = useFormsLocale();
  return (
    <TextInput
      label={fieldTranslations[locale].email.label}
      type="email"
      inputMode="email"
      autoComplete="email"
      {...props}
      field={field}
    />
  );
}

export function FirstNameInput({ field, ...props }: DomainProps) {
  const locale = useFormsLocale();
  return (
    <TextInput
      label={fieldTranslations[locale].firstName.label}
      isRequired
      autoComplete="given-name"
      {...props}
      field={field}
    />
  );
}

export function LastNameInput({ field, ...props }: DomainProps) {
  const locale = useFormsLocale();
  return (
    <TextInput
      label={fieldTranslations[locale].lastName.label}
      isRequired
      autoComplete="family-name"
      {...props}
      field={field}
    />
  );
}

function NationalIdNumberInput({ field, ...props }: DomainProps) {
  const locale = useFormsLocale();
  const isNorwegian = marketFor(locale) === 'no';
  const { label, description } = fieldTranslations[locale].nationalIdNumber;
  return (
    <TextInput
      label={label}
      description={description}
      autoComplete="off"
      size={isNorwegian ? 12 : 13}
      inputMode={isNorwegian ? 'numeric' : undefined}
      {...props}
      field={field}
    />
  );
}

function BirthDateInput({
  field,
  className,
  'aria-describedby': describedBy,
  ...props
}: DateFieldProps & { field: ReactFormField<string> }) {
  const locale = useFormsLocale();
  const hintId = useId();
  return (
    <>
      <DateInput
        label={fieldTranslations[locale].birthDate.label}
        isRequired
        autoComplete="bday"
        size={10}
        {...props}
        // Tells screen reader users this is a date picker, not just a date to read out.
        aria-describedby={[hintId, describedBy].filter(Boolean).join(' ')}
        className={['[&>input]:w-fit [&>input]:min-w-32', className].filter(Boolean).join(' ')}
        field={field}
      />
      <span id={hintId} className="sr-only">
        {fieldTranslations[locale].birthDate.hint}
      </span>
    </>
  );
}

export const PhoneField: StrictFieldComponent<TextFieldProps, string> = fieldComponent.strict()({
  component: PhoneInput,
  replaceProperty: 'field',
});
export const EmailField: StrictFieldComponent<TextFieldProps, string> = fieldComponent.strict()({
  component: EmailInput,
  replaceProperty: 'field',
});
export const FirstNameField: StrictFieldComponent<TextFieldProps, string> = fieldComponent.strict()(
  {
    component: FirstNameInput,
    replaceProperty: 'field',
  },
);
export const LastNameField: StrictFieldComponent<TextFieldProps, string> = fieldComponent.strict()({
  component: LastNameInput,
  replaceProperty: 'field',
});
export const NationalIdNumberField: StrictFieldComponent<TextFieldProps, string> =
  fieldComponent.strict()({
    component: NationalIdNumberInput,
    replaceProperty: 'field',
  });
export const BirthDateField: StrictFieldComponent<DateFieldProps, string> = fieldComponent.strict()(
  {
    component: BirthDateInput,
    replaceProperty: 'field',
  },
);
