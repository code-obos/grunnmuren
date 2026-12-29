---
"@obosbbl/grunnmuren-forms": patch
---

FileField: uses the new `value`/`onChange` API on FileUpload. `value` and `defaultValue` are owned by the form, so passing them is a type error.
