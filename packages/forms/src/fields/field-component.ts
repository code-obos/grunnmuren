import type { FieldComponentHelper } from '@tanstack/react-form';
import type { ReactNode } from 'react';

// TanStack brands field components with a symbol it doesn't export, so the d.ts build can't name
// what `fieldComponent.strict()` returns. The public helper type still carries the key, so reuse it.
// Remove once https://github.com/TanStack/form/issues/2558 is fixed.
type StrictFieldBrandKey = keyof ReturnType<ReturnType<FieldComponentHelper['strict']>>;

/** What `fieldComponent.strict()` returns: a field component offered only for fields of type `TValue`. */
export type StrictFieldComponent<TProps, TValue> = ((props: TProps) => ReactNode) & {
  readonly [K in StrictFieldBrandKey]: TValue;
};
