---
'@obosbbl/grunnmuren-tailwind': minor
---

`grunnmuren-theme` and `buildTheme` take a theme's fonts as `{ "font-family": { "text": "Assistant, sans-serif", "display": "..." } }`. A value is font names split by commas, and anything else, like a `;` or `url(`, is an `invalid-font-family` error, since it goes straight into the CSS. The `@font-face` rules for the files are still the app's own.
