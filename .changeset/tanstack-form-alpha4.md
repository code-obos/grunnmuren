---
'@obosbbl/grunnmuren-forms': minor
---

Breaking: needs `@tanstack/react-form` `2.0.0-alpha.4`.

- Drop `<form.AppForm>`. `form.Form` and `form.SubmitButton` work without it.
- `useFormContext` is gone. Custom form components get the form as a prop through `getFormHookHelpers().formComponent.create({ component, replaceProperty: 'form' })`.
- `createGrunnmurenFormHook({ defaultFormOptions })` is now `defaultOptions: { forms: { ... } }`, same as TanStack.
- Custom fields: `FieldWithValue<T>` is `ReactFormField<T>`, and `fieldComponent.strict(X, 'field')` is `fieldComponent.strict()({ component: X, replaceProperty: 'field' })`.
- A form-level schema no longer copies field errors to `form.state.errors`. Set `fieldErrorTarget: 'field-and-self'` on the validator if you read them.
