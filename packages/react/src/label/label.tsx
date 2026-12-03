import { cx } from 'cva';
import { createContext, useContext } from 'react';
import { type LabelProps as RACLabelProps, Label as RACLabel } from 'react-aria-components/Label';

import { translations } from '../translations';
import { useLocale } from '../use-locale';

/**
 * Lets a field mark a label it doesn't render itself as optional, like the `<Label>` a consumer passes as a child to `<FileUpload>`.
 */
const LabelOptionalContext = createContext(false);

type LabelProps = RACLabelProps & {
  /** Appends "(valgfritt)" to the label. Form fields set this when they aren't required. */
  isOptional?: boolean;
};

function Label(props: LabelProps) {
  const { children, className, isOptional: _isOptional, ...restProps } = props;
  const isOptionalFromContext = useContext(LabelOptionalContext);
  const isOptional = _isOptional ?? isOptionalFromContext;
  const locale = useLocale();

  return (
    <RACLabel className={cx(className, 'leading-7 font-medium')} {...restProps}>
      {children}
      {isOptional && (
        <>
          {' '}
          <span className="font-normal">({translations.optional[locale]})</span>
        </>
      )}
    </RACLabel>
  );
}

export { Label, LabelOptionalContext, type LabelProps };
