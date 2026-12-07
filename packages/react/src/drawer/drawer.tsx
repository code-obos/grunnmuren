import { cva, type VariantProps } from 'cva';
import { createContext } from 'react';
import {
  Sheet as RACSheet,
  SheetBackdrop as RACSheetBackdrop,
  SheetOverlay as RACSheetOverlay,
  type SheetOverlayProps as RACSheetOverlayProps,
  type SheetProps as RACSheetProps,
} from 'react-aria-components/Sheet';

/**
 * Lets `Dialog` render React Aria's `SheetContent` instead of a plain `Dialog`
 * when it sits inside a `Drawer`. The sheet needs that element to know when it
 * has been swiped off screen, so consumers keep writing `<Drawer><Dialog>`.
 */
export const _DrawerContext = createContext(false);

const drawerVariants = cva({
  base: [
    'bg-neutral-surface-default flex flex-col text-left shadow-xl outline-none',
    // Lets the dialog inside shrink to the max height and scroll on its own
    '*:min-h-0',
  ],
  variants: {
    placement: {
      right: 'h-dvh w-full max-w-md rounded-l-2xl',
      left: 'h-dvh w-full max-w-md rounded-r-2xl',
      top: 'max-h-[80dvh] w-full rounded-b-2xl',
      bottom: 'max-h-[80dvh] w-full rounded-t-2xl',
    },
  },
});

type DrawerProps = Omit<
  RACSheetOverlayProps,
  'preventDismissal' | 'position' | 'style' | 'className' | 'children'
> &
  Pick<RACSheetProps, 'children'> &
  Pick<VariantProps<typeof drawerVariants>, 'placement'> & {
    /** Additional CSS className for the drawer panel. */
    className?: string;
    /** Additional style properties for the element. */
    style?: React.CSSProperties;
    /** @default 10 Controls the z-index of the drawer overlay */
    zIndex?: number;
    /** @default true Makes the drawer dismissable by swiping, pressing Escape or clicking outside */
    isDismissable?: boolean;
  };

const Drawer = ({
  isDismissable = true,
  className,
  zIndex = 10,
  placement = 'right',
  style = {},
  children,
  ...restProps
}: DrawerProps) => (
  <RACSheetOverlay
    {...restProps}
    position={placement ?? 'right'}
    preventDismissal={!isDismissable}
    style={{ zIndex, ...style }}
  >
    <RACSheetBackdrop
      className="bg-scrim backdrop-blur-sm"
      // Fades the backdrop in step with the sheet, also while the user swipes it away
      swipeAnimation="gm-drawer-backdrop"
    />
    <RACSheet className={drawerVariants({ placement, className })}>
      {(renderProps) => (
        <_DrawerContext.Provider value={true}>
          {typeof children === 'function' ? children(renderProps) : children}
        </_DrawerContext.Provider>
      )}
    </RACSheet>
  </RACSheetOverlay>
);

export { Drawer as UNSAFE_Drawer, type DrawerProps as UNSAFE_DrawerProps };
