---
'@obosbbl/grunnmuren-tailwind': patch
---

Bold text in prose headings (`h1` to `h4`) uses the same weight token as the matching heading class (`--gm-heading-xl-font-weight` and so on) instead of the bold weight. OBOS Display only has semibold, so it already rendered the same, but now it follows a theme's heading weights.
