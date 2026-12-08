---
'@obosbbl/grunnmuren-react': patch
'@obosbbl/grunnmuren-tailwind': patch
---

`UNSAFE_Drawer` is now built on react-aria-components `Sheet`, so it can be swiped away (on touch, and with a trackpad or mouse wheel on desktop). Requires `react-aria-components` 1.23 (and `react-aria` 3.54, `react-stately` 3.52). If your app also depends on any of them directly, bump them too so you don't end up with two copies (`pnpm why react-aria-components` shows it).

Breaking: `Drawer` now takes Sheet's own props instead of our Modal-style ones. Sheet props like `swipeDirection` and `snapPoints` are passed straight through. Inside a drawer, `Dialog` is now the scroll container.

Migration (beta):

| Before                  | After                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| `placement`             | `position`, same values (`right` is still the default), plus `start`/`end` that flip in RTL |
| `isDismissable={false}` | `preventDismissal` (also blocks swiping)                                                  |
| `isDismissable={true}`  | remove it, dismissable is the default                                                     |
| `zIndex`                | unchanged                                                                                 |

```diff
- <Drawer placement="left" isDismissable={false}>
+ <Drawer position="left" preventDismissal>
    <Dialog>...</Dialog>
  </Drawer>
```
