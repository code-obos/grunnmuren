---
'@obosbbl/grunnmuren-react': major
---

Form fields are now required by default, and optional fields get "(valgfritt)" appended to the label.

Applies to `TextField`, `TextArea`, `NumberField`, `Select`, `Combobox`, `RadioGroup`, `CheckboxGroup` and `FileUpload`. Standalone `Checkbox` and `Radio` are unchanged.

**Migration:** add `isRequired={false}` to every field that should be optional. Fields that already pass `isRequired` work as before.

Also adds a `classNames` prop to the form fields, so you can add classes to the inner `label`, `description`, `input` and `errorMessage` parts. They are merged with the default classes. `Label` gets an `isOptional` prop for custom fields.
