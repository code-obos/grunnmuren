---
"@obosbbl/grunnmuren-react": patch
---

Modal: fix props that were silently ignored

`isKeyboardDismissDisabled`, `shouldCloseOnInteractOutside`, `restoreFocus`, `isEntering` and `isExiting` now work on `Modal`. They were passed to the inner modal, where React Aria ignores them. `isKeyboardDismissDisabled` still defaults to `!isDismissable`, but can now be overridden.

The deprecated `UNSTABLE_portalContainer` is removed from `ModalProps`. It never had any effect. Use `UNSAFE_PortalProvider` from react-aria-components instead.

`className` on `Modal` now supports the function form, and `Dialog` supports render-function children (`{({ close }) => ...}`).
