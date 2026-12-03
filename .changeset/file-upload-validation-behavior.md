---
'@obosbbl/grunnmuren-react': patch
---

FileUpload: stop passing `validationBehavior` on to the hidden file input, and connect the visible label to the field with `aria-labelledby`. Fixes two React/react-aria dev warnings.
