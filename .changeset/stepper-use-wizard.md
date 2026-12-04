---
'@obosbbl/grunnmuren-react': major
'@obosbbl/grunnmuren-forms': patch
'@obosbbl/grunnmuren-tailwind': major
---

Stepper is now built on react-aria-components `Wizard`. Breaking: `activeStep` and `onStepChange` are replaced by `selectedKey` and `onSelectionChange`, `Step` needs an `id`, `state="completed"` is replaced by `completedKeys` on the `Stepper`, and steps are plain text instead of wrapping a `Link`. Requires `react-aria-components` 1.23. The stepper CSS now targets `data-completed` and a `step-label` slot.
