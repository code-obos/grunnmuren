'use client';
import { Button, type ButtonProps } from '@obosbbl/grunnmuren-react';
import { getFormHookHelpers, type ReactForm } from '@tanstack/react-form';
import type { ComponentProps, ReactNode } from 'react';

export type FormProps = Omit<ComponentProps<'form'>, 'noValidate' | 'children' | 'className'> & {
  children: ReactNode;
  /** Replaces the default layout classes (single column, max 500px) on the inner div, not the `<form>`. */
  className?: string;
};

export type SubmitButtonProps = Omit<ButtonProps, 'type' | 'isPending' | 'href'>;

const { formComponent } = getFormHookHelpers();

function FormComponent({
  form,
  children,
  className = 'grid max-w-[500px] gap-6',
  onSubmit,
  ...props
}: FormProps & { form: ReactForm }) {
  return (
    <form
      {...props}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(event);
        void form.handleSubmit();
      }}
    >
      <div className={className}>{children}</div>
    </form>
  );
}

// w-fit keeps the button from stretching across the Form's grid
function SubmitButtonComponent({ form, ...props }: SubmitButtonProps & { form: ReactForm }) {
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(isSubmitting) => (
        <Button
          {...({ ...props, className: props.className ?? 'w-fit' } as ButtonProps)}
          type="submit"
          isPending={isSubmitting}
        />
      )}
    </form.Subscribe>
  );
}

/** Registered as `form.Form` and `form.SubmitButton`: the form API is injected into the `form` prop. */
export const Form = formComponent.create({ component: FormComponent, replaceProperty: 'form' });
export const SubmitButton = formComponent.create({
  component: SubmitButtonComponent,
  replaceProperty: 'form',
});
