---
"@obosbbl/grunnmuren-react": patch
---

Modal: fix props that were silently ignored

`isKeyboardDismissDisabled`, `shouldCloseOnInteractOutside`, `restoreFocus`, `isEntering` and `isExiting` now work on `Modal`. They were passed to the inner modal, where React Aria ignores them. `isKeyboardDismissDisabled` still defaults to `!isDismissable`, but can now be overridden.

The deprecated `UNSTABLE_portalContainer` and `UNSTABLE_deferUntilEntered` are removed from `ModalProps`. They never had any effect. Use `UNSAFE_PortalProvider` from react-aria-components to set the portal container.

`className` on `Modal` now supports the function form, and `Dialog` supports render-function children (`{({ close }) => ...}`).

`<Heading slot="title">` now labels the `Dialog` when it's not inside a `Header`, like in React Aria. Before, the dialog got its name from the trigger button.

Button: slots you set up through our `ButtonContext` (like Carousel's `prev` / `next`, or your own) no longer crash with "Invalid slot" inside a `Dialog`, `Drawer` or other React Aria components that limit button slots. `slot="close"` and other slots React Aria knows about work as before, and typos in slots still throw.

Carousel: a `<Button slot="close">` on a slide now closes the surrounding `Dialog` instead of throwing.
