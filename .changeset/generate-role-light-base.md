---
'@obosbbl/grunnmuren-tailwind': minor
---

`generateRole` takes `{ base: 'light' }` for roles with a light base and dark text on it, like warning. Without it the base is always pulled down to a dark colour with white text, which turns a light amber brown. The default is unchanged. `{ base: 'auto' }` picks between the two from the colour you give, so a yellow primary gets dark text and a dark warning gets white.
