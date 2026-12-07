---
'@obosbbl/grunnmuren-react': patch
'@obosbbl/grunnmuren-tailwind': patch
---

`UNSAFE_Drawer` is now built on react-aria-components `Sheet`, so it can be swiped away (on touch, and with a trackpad or mouse wheel on desktop). Same API as before: `placement`, `isDismissable` and `zIndex` still work, and `isDismissable={false}` also blocks swiping. Inside a drawer, `Dialog` is now the scroll container. Requires `react-aria-components` 1.23.
