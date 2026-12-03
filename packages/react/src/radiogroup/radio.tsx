import { cx } from 'cva';
import type { Ref } from 'react';
import {
  type RadioProps as RACRAdioProps,
  Radio as RACRadio,
} from 'react-aria-components/RadioGroup';

import { Description } from '../label';

const defaultClasses = cx([
  'relative -ml-2.5 inline-flex max-w-fit cursor-pointer items-start gap-4 py-2.5 pl-2.5 leading-7',
  // the radio button itself
  'before:border-neutral-border-strong before:flex-none before:rounded-full before:border-2',
  // to vertically align the radio we need to calculate the label's height, which is equal to it's font size multiplied by the line height.
  // For the ::before psuedo element the line height of the label is always 1em.
  // When we know the height of the label we use the height of the radio to push it down to align with the label's first line
  // TODO: 1.75 here is the unit less lineheight, altough we use 1.75rem as the line height, so there is a mismatch here. Revisit this when we've worked on typography in v2. Should this be a CSS custom property instead?
  'before:mt-[calc((1em*1.75-24px)/2)] before:size-[24px]',
  // selected
  'data-selected:before:bg-primary-base-default data-selected:before:border-neutral-border-strong data-selected:before:shadow-[inset_0_0_0_4px_var(--gm-color-neutral-surface-default)]',
  // hover
  'data-hovered:data-selected:before:border-primary-border-strong data-hovered:data-invalid:before:bg-danger-surface-hover data-hovered:data-selected:before:bg-primary-base-hover data-hovered:before:border-primary-border-default data-hovered:before:bg-primary-surface-hover',
  // focus
  'data-focus-visible:before:ring-focus-offset',
  // invalid - The border is 1 px thicker when invalid. We don't actually want to change the border width, as that causes the element's size to change
  // so we use an inner outline to artifically pad the border
  'data-invalid:data-selected:before:bg-danger-base-default! data-invalid:before:border-danger-border-default data-invalid:before:outline-danger-border-default data-invalid:before:outline-3 data-invalid:before:outline-offset-[-3px] data-invalid:before:outline-solid',
]);

type RadioProps = {
  children: React.ReactNode;
  /** Additional CSS className for the element. */
  className?: string;
  /** Class name override for the description. */
  classNames?: { description?: string };
  /** Help text for the form control. */
  description?: React.ReactNode;
  /** Additional style properties for the element. */
  style?: React.CSSProperties;
  /** Ref for the element. */
  ref?: Ref<HTMLLabelElement>;
} & Omit<RACRAdioProps, 'isDisabled' | 'children' | 'style'>;

function Radio(props: RadioProps) {
  const { children, className, classNames, description, ...restProps } = props;
  return (
    <RACRadio {...restProps} className={cx(className, defaultClasses)}>
      <div>
        {children}
        {description && (
          <Description className={cx(classNames?.description, 'mt-2 block')}>
            {description}
          </Description>
        )}
      </div>
    </RACRadio>
  );
}

export { Radio, type RadioProps };
