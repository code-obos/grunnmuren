'use client';
import {
  createErrorVisibility,
  createFormHook,
  type CreateFormHookOptions,
  type ReactComponentTree,
  type ReactFormComponents,
  type TanStackFormDefaultOptions,
} from '@tanstack/react-form';

import { CheckboxField } from './fields/checkbox-field';
import { CheckboxGroupField } from './fields/checkbox-group-field';
import { ComboboxField } from './fields/combobox-field';
import { DateField } from './fields/date-field';
import {
  BirthDateField,
  EmailField,
  FirstNameField,
  LastNameField,
  NationalIdNumberField,
  PhoneField,
} from './fields/domain-fields';
import { FileField } from './fields/file-field';
import { createNameFields } from './fields/name-fields';
import { NumberField } from './fields/number-field';
import { RadioGroupField } from './fields/radio-group-field';
import { SelectField } from './fields/select-field';
import { TextAreaField } from './fields/text-area-field';
import { TextField } from './fields/text-field';
import { Form, SubmitButton } from './form-components';

/** Same as react-hook-form's `onTouched`: errors show after first blur or a submit attempt. */
export const showAfterBlurOrSubmit = createErrorVisibility(
  ({ fieldState, state }) => fieldState.meta.isBlurred || state.submissionAttempts > 0,
);

const defaultFieldComponents: DefaultFieldComponents = {
  TextField,
  TextAreaField,
  NumberField,
  CheckboxField,
  CheckboxGroupField,
  RadioGroupField,
  SelectField,
  ComboboxField,
  DateField,
  PhoneField,
  EmailField,
  FirstNameField,
  LastNameField,
  NationalIdNumberField,
  BirthDateField,
  FileField,
};

interface DefaultFieldComponents {
  TextField: typeof TextField;
  TextAreaField: typeof TextAreaField;
  NumberField: typeof NumberField;
  CheckboxField: typeof CheckboxField;
  CheckboxGroupField: typeof CheckboxGroupField;
  RadioGroupField: typeof RadioGroupField;
  SelectField: typeof SelectField;
  ComboboxField: typeof ComboboxField;
  DateField: typeof DateField;
  PhoneField: typeof PhoneField;
  EmailField: typeof EmailField;
  FirstNameField: typeof FirstNameField;
  LastNameField: typeof LastNameField;
  NationalIdNumberField: typeof NationalIdNumberField;
  BirthDateField: typeof BirthDateField;
  FileField: typeof FileField;
}
interface DefaultFormComponents {
  Form: typeof Form;
  SubmitButton: typeof SubmitButton;
}
const defaultFormComponents: DefaultFormComponents = { Form, SubmitButton };
/** Consumer components replace same-named defaults and keep their own types. */
type Overridden<TDefaults, TExtra> = Omit<TDefaults, keyof TExtra> & TExtra;

export type CreateGrunnmurenFormHookOptions<
  TFormComponents extends ReactFormComponents,
  TFieldComponents extends ReactComponentTree,
> = {
  /** Extra form components, or replacements for `Form` and `SubmitButton`. */
  formComponents?: TFormComponents;
  /** Extra field components, or replacements for the built-in ones. */
  fieldComponents?: TFieldComponents;
  /** TanStack's `defaultOptions`. `forms.errorVisibility` defaults to `showAfterBlurOrSubmit`. */
  defaultOptions?: TanStackFormDefaultOptions;
};

/** Call once at module level, never inside a component. The locale comes from GrunnmurenProvider. */
export function createGrunnmurenFormHook<
  const TFormComponents extends ReactFormComponents = Record<never, never>,
  const TFieldComponents extends ReactComponentTree = Record<never, never>,
>(options: CreateGrunnmurenFormHookOptions<TFormComponents, TFieldComponents> = {}) {
  // Cast once: TanStack can't check consumer components against the defaults while they are still generic.
  const hookOptions = {
    fieldComponents: { ...defaultFieldComponents, ...options.fieldComponents },
    formComponents: { ...defaultFormComponents, ...options.formComponents },
    defaultOptions: {
      ...options.defaultOptions,
      forms: { errorVisibility: showAfterBlurOrSubmit, ...options.defaultOptions?.forms },
    },
  } as unknown as CreateFormHookOptions<
    Overridden<DefaultFormComponents, TFormComponents>,
    Overridden<DefaultFieldComponents, TFieldComponents>
  >;
  const hook = createFormHook(hookOptions);

  return { ...hook, NameFields: createNameFields(hook.defineAppFieldGroup) };
}
