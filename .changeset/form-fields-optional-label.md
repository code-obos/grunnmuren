---
'@obosbbl/grunnmuren-react': minor
---

Form fields that aren't required now get "(valgfritt)" appended to the label, and they take a `classNames` prop.

Applies to `TextField`, `TextArea`, `NumberField`, `Select`, `Combobox`, `RadioGroup`, `CheckboxGroup` and `FileUpload`. The suffix shows when `isRequired` isn't set, so fields without it will look different. Standalone `Checkbox` and `Radio` are unchanged.

`classNames` lets you add classes to the inner `label`, `description`, `input` and `errorMessage` parts. They are merged with the default classes. `Label` gets an `isOptional` prop for custom fields.
