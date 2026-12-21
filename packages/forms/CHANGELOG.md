# @obosbbl/grunnmuren-forms

## 0.4.0

### Minor Changes

- b6be5d8: Breaking: needs `@tanstack/react-form` `2.0.0-alpha.4`.
  
  - Drop `<form.AppForm>`. `form.Form` and `form.SubmitButton` work without it.
  - `useFormContext` is gone. Custom form components get the form as a prop through `getFormHookHelpers().formComponent.create({ component, replaceProperty: 'form' })`.
  - `createGrunnmurenFormHook({ defaultFormOptions })` is now `defaultOptions: { forms: { ... } }`, same as TanStack.
  - Custom fields: `FieldWithValue<T>` is `ReactFormField<T>`, and `fieldComponent.strict(X, 'field')` is `fieldComponent.strict()({ component: X, replaceProperty: 'field' })`.
  - A form-level schema no longer copies field errors to `form.state.errors`. Set `fieldErrorTarget: 'field-and-self'` on the validator if you read them.

## 0.3.0

### Minor Changes

- 520dda2: Add `dropZone` and `dropZoneText` to `FileField`, so files can be dragged into a box as well as picked with the button.

## 0.2.1

### Patch Changes

- 93305a6: Adds `react-stately` and bumps `@react-types/shared` so the type declarations still build with `react-aria-components` 1.23.

## 0.2.0

### Minor Changes

- 4eb6271: Fields that aren't required now get "(valgfritt)" / "(valfritt)" appended to the label, so users can tell optional fields apart. Applies to every field except `CheckboxField`. Add `isRequired` to fields that should be required.

### Patch Changes

- a6d5a49: `SummaryItem` labels are `font-medium` instead of `font-semibold`. OBOS Text has no semibold, so they rendered as a faked bold of Medium.

## 0.1.0

### Minor Changes

- 84be36b: Add `NameFields`, `FileField` and the `file`, `memberNumber` and `phonePrefix` schemas. `email` now follows medlem's rules: no æøå, no `+` and at most 102 characters.
- a7d380e: Props passed to a field win over its defaults, and `onChange`/`onBlur` run after the form's own handlers. Fields no longer accept `validationBehavior`, `defaultValue` or `defaultSelected`, since the form owns them.
- 33bb1b0: Use the defaults from the Grunnmuren reference form: `Form` is a single column of at most 500px, first name, last name and birth date are required unless you pass `isRequired={false}`, and some labels and messages changed.
- 14cb10e: Add multi-step forms: `useFormSteps`, `FormStepper`, `StepForm`, `StepNavigation`, `SummaryCard` and `SummaryItem`.
- 056ef2d: Add `@obosbbl/grunnmuren-forms`: Grunnmuren form fields built on TanStack Form, with zod schemas for phone, e-mail, national identity number, birth date and required text, and an agent skill that pnpm links into your project.

### Patch Changes

- 05d3d6e: Add a guide to the agent skill for wiring the address autocomplete in as a custom field.
