---
'@obosbbl/grunnmuren-forms': minor
---

Props passed to a field win over its defaults, and `onChange`/`onBlur` run after the form's own handlers. Fields no longer accept `validationBehavior`, `defaultValue` or `defaultSelected`, since the form owns them.
