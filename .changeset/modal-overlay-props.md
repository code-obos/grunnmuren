---
"@obosbbl/grunnmuren-react": patch
---

Modal: fix props that were silently ignored

`isKeyboardDismissDisabled`, `shouldCloseOnInteractOutside`, `restoreFocus`, `isEntering`, `isExiting` and `UNSTABLE_portalContainer` now work on `Modal`. They were passed to the inner modal, where React Aria ignores them. `isKeyboardDismissDisabled` still defaults to `!isDismissable`, but can now be overridden.

`className` on `Modal` now supports the function form, and `Dialog` supports render-function children (`{({ close }) => ...}`).
