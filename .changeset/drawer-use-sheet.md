---
'@obosbbl/grunnmuren-react': patch
'@obosbbl/grunnmuren-tailwind': patch
---

`UNSAFE_Drawer` is now built on react-aria-components `Sheet`, so it can be swiped away (on touch, and with a trackpad or mouse wheel on desktop). Requires `react-aria-components` 1.23.

Breaking: `Drawer` now takes Sheet's own props instead of our Modal-style ones.

- `placement` is now `position` (`start` and `end` also work, and flip in right-to-left). Default is still `right`.
- `isDismissable={false}` is now `preventDismissal`. It also blocks swiping.
- Sheet props like `swipeDirection` and `snapPoints` are passed straight through.
- `zIndex` still works. Inside a drawer, `Dialog` is now the scroll container.
