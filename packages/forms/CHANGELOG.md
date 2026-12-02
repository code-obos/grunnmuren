# @obosbbl/grunnmuren-forms

## 0.1.0

### Minor Changes

- 84be36b: Add `NameFields`, `FileField` and the `file`, `memberNumber` and `phonePrefix` schemas. `email` now follows medlem's rules: no æøå, no `+` and at most 102 characters.
- a7d380e: Props passed to a field win over its defaults, and `onChange`/`onBlur` run after the form's own handlers. Fields no longer accept `validationBehavior`, `defaultValue` or `defaultSelected`, since the form owns them.
- 33bb1b0: Use the defaults from the Grunnmuren reference form: `Form` is a single column of at most 500px, first name, last name and birth date are required unless you pass `isRequired={false}`, and some labels and messages changed.
- 14cb10e: Add multi-step forms: `useFormSteps`, `FormStepper`, `StepForm`, `StepNavigation`, `SummaryCard` and `SummaryItem`.
- 056ef2d: Add `@obosbbl/grunnmuren-forms`: Grunnmuren form fields built on TanStack Form, with zod schemas for phone, e-mail, national identity number, birth date and required text, and an agent skill that pnpm links into your project.

### Patch Changes

- 05d3d6e: Add a guide to the agent skill for wiring the address autocomplete in as a custom field.
