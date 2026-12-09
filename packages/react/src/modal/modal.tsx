import { Close } from '@obosbbl/grunnmuren-icons-react';
import { cx } from 'cva';
import { useContext } from 'react';
import { ButtonContext as RACButtonContext } from 'react-aria-components/Button';
import {
  Dialog as RACDialog,
  type DialogProps as RACDialogProps,
  DialogTrigger as RACDialogTrigger,
  type DialogTriggerProps as RACDialogTriggerProps,
} from 'react-aria-components/Dialog';
import { HeadingContext as RACHeadingContext } from 'react-aria-components/Heading';
import {
  Modal as RACModal,
  ModalOverlay as RACModalOverlay,
  type ModalOverlayProps as RACModalOverlayProps,
} from 'react-aria-components/Modal';
import { SheetContent as RACSheetContent } from 'react-aria-components/Sheet';
import { DEFAULT_SLOT, Provider, useSlottedContext } from 'react-aria-components/slots';

import { ButtonContext } from '../button';
import { HeaderContext, HeadingContext } from '../content';
import { _DrawerContext } from '../drawer/drawer';
import { translations } from '../translations';
import { useLocale } from '../use-locale';

type DialogTriggerProps = RACDialogTriggerProps;

const DialogTrigger = (props: DialogTriggerProps) => <RACDialogTrigger {...props} />;

type ModalOverlayProps = Omit<
  RACModalOverlayProps,
  | 'isDismissable'
  | 'isKeyboardDismissDisabled'
  | 'style'
  // Unstable overlay props are left out on purpose. UNSTABLE_portalContainer is deprecated, use a parent UNSAFE_PortalProvider instead
  | 'UNSTABLE_portalContainer'
  | 'UNSTABLE_deferUntilEntered'
> & {
  /** Additional style properties for the modal element. */
  style?: React.CSSProperties;
  /** @default 10 Controls the z-index of the modal overlay */
  zIndex?: number;
  /** @default true Makes the modal dismissable by clicking outside it */
  isDismissable?: boolean;
  /** Whether pressing the escape key to close the modal should be disabled. Defaults to `!isDismissable`. */
  isKeyboardDismissDisabled?: boolean;
  /** @default false When true, the modal takes up the full screen */
  fullscreen?: boolean;
};

type _ModalOverlayProps = Omit<ModalOverlayProps, 'className' | 'style'>;

const _ModalOverlay = ({ zIndex = 10, fullscreen, ...restProps }: _ModalOverlayProps) => (
  <RACModalOverlay
    {...restProps}
    className={({ isEntering, isExiting }) =>
      cx(
        'bg-scrim fixed inset-0 flex min-h-full items-center justify-center overflow-y-auto text-center backdrop-blur-sm',
        !fullscreen && 'p-4',
        isEntering && 'fade-in animate-in duration-300 ease-out',
        isExiting && 'fade-out animate-out duration-200 ease-in',
        // Using the motion-safe class does not work, so we use motion-reduce to overwrite instead
        'motion-reduce:animate-none',
      )
    }
    style={{ zIndex }}
  />
);

type ModalProps = ModalOverlayProps;

const Modal = ({
  // Props that only take effect on the overlay. React Aria ignores them on a Modal nested in a ModalOverlay.
  isDismissable = true,
  isKeyboardDismissDisabled = !isDismissable,
  isOpen,
  onOpenChange,
  defaultOpen,
  shouldCloseOnInteractOutside,
  restoreFocus,
  isEntering,
  isExiting,
  zIndex,
  fullscreen = false,
  className,
  ...restProps
}: ModalProps) => (
  <_ModalOverlay
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    defaultOpen={defaultOpen}
    isDismissable={isDismissable}
    isKeyboardDismissDisabled={isKeyboardDismissDisabled}
    shouldCloseOnInteractOutside={shouldCloseOnInteractOutside}
    restoreFocus={restoreFocus}
    isEntering={isEntering}
    isExiting={isExiting}
    zIndex={zIndex}
    fullscreen={fullscreen}
  >
    <RACModal
      {...restProps}
      className={(renderProps) =>
        cx(
          typeof className === 'function' ? className(renderProps) : className,
          'bg-neutral-surface-default overflow-auto text-start shadow-xl',
          fullscreen ? 'fixed inset-0' : 'w-full max-w-md rounded-2xl align-middle',
          renderProps.isEntering && 'zoom-in-95 animate-in duration-300 ease-out',
          renderProps.isExiting && 'zoom-out-95 animate-out duration-200 ease-in',
          // Using the motion-safe class does not work, so we use motion-reduce to overwrite instead
          'motion-reduce:animate-none',
        )
      }
    />
  </_ModalOverlay>
);

/**
 * Rendered inside RACDialog (where React Aria exposes the generated title id via
 * its HeadingContext). Builds the contexts the header content needs and hands them
 * to `Header` through `HeaderContext`, so `Header` only has to render a `Provider`
 * around its own children — no knowledge of the dialog, close icon or locale.
 * Outside a `Header`, `<Heading slot="title">` gets the title id, like in React Aria.
 * Use one or the other: both get the same id.
 */
const HeaderTitle = ({ children }: { children: React.ReactNode }) => {
  const racTitle = useSlottedContext(RACHeadingContext, 'title');
  const locale = useLocale();
  return (
    <Provider
      values={[
        [
          HeadingContext,
          {
            // Same look as a Heading in Header
            slots: { [DEFAULT_SLOT]: {}, title: { className: 'heading-s', id: racTitle?.id } },
          },
        ],
        [
          HeaderContext,
          {
            _providerValues: [
              [HeadingContext, { className: 'heading-s', id: racTitle?.id }],
              [
                ButtonContext,
                {
                  slots: {
                    [DEFAULT_SLOT]: {},
                    // Appearance for a bare `<Button slot="close" />`; the close
                    // behaviour (onPress) comes from the Dialog's ButtonContext below.
                    close: {
                      variant: 'tertiary',
                      'aria-label': translations.close[locale],
                      className: 'data-focus-visible:outline-focus-inset px-2.5!',
                      children: <Close />,
                    },
                  },
                },
              ],
            ],
          },
        ],
      ]}
    >
      {children}
    </Provider>
  );
};

type DialogProps = RACDialogProps & {
  /**
   * The dialog's content. Give it one title, either a `Heading` in a `Header` or a
   * `<Heading slot="title">`, since both get the id the dialog is labelled by.
   */
  children: NonNullable<RACDialogProps['children']>;
};

const renderChildren = (children: DialogProps['children'], close: () => void) =>
  typeof children === 'function' ? children({ close }) : children;

const Dialog = ({ className, children, ...restProps }: DialogProps) => {
  // Inside a Drawer the dialog is the sheet's content and its scroll container. The padding then
  // moves to an inner wrapper, since sticky headers and footers stop at the scroll container's padding.
  const isInDrawer = useContext(_DrawerContext);
  const DialogElement = isInDrawer ? RACSheetContent : RACDialog;
  const layout = 'flex flex-col gap-y-5 p-4';
  return (
    <DialogElement
      {...restProps}
      className={cx(
        className,
        'relative outline-none',
        isInDrawer ? 'overflow-y-auto' : layout,
        // Header
        '**:data-[slot=header]:flex **:data-[slot=header]:items-center **:data-[slot=header]:justify-between **:data-[slot=header]:gap-x-2',
        // Footer
        '**:data-[slot=footer]:flex **:data-[slot=footer]:gap-x-2',
      )}
    >
      {({ close }) => (
        <Provider
          values={[
            [
              RACButtonContext,
              {
                // This is necessary to support multiple close buttons
                slots: {
                  // We need to define default slot in order to also support non-slotted buttons (i.e. buttons without slot prop)
                  [DEFAULT_SLOT]: {
                    className: 'w-fit',
                  },
                  close: {
                    onPress: close,
                    className: 'w-fit',
                  },
                },
              },
            ],
          ]}
        >
          <HeaderTitle>
            {isInDrawer ? (
              <div className={layout}>{renderChildren(children, close)}</div>
            ) : (
              renderChildren(children, close)
            )}
          </HeaderTitle>
        </Provider>
      )}
    </DialogElement>
  );
};

export { Dialog, DialogTrigger, Modal, type DialogProps, type DialogTriggerProps, type ModalProps };
