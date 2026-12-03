import { cx } from 'cva';
import { FieldError } from 'react-aria-components/FieldError';

import { formFieldError } from '../classes';
import { ErrorMessage } from '../label/error-message';

type Props = {
  errorMessage?: React.ReactNode;
  className?: string;
};

/**
 * This component handles renders a custom error message (if provided), otherwise it falls back to the browser's native validation.
 * In other words, this handles controlled and uncontrolled form errors.
 */
export function ErrorMessageOrFieldError({ errorMessage, className }: Props) {
  return errorMessage ? (
    <ErrorMessage className={className}>{errorMessage}</ErrorMessage>
  ) : (
    <FieldError className={cx(className, formFieldError)} />
  );
}
