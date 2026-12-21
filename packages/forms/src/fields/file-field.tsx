'use client';
import {
  Button,
  Description,
  Label,
  UNSAFE_FileUpload,
  UNSAFE_FileUploadDropZone,
} from '@obosbbl/grunnmuren-react';
import { type ReactFormField, getFormHookHelpers } from '@tanstack/react-form';
import type { ComponentProps, ReactNode } from 'react';

import { firstErrorMessage } from '../first-error-message';
import { fieldTranslations } from '../translations';
import { useFormsLocale } from '../use-forms-locale';
import type { StrictFieldComponent } from './field-component';
import { optionalLabel } from './optional-label';

type FileUploadProps = ComponentProps<typeof UNSAFE_FileUpload>;

export type FileFieldProps = Omit<
  FileUploadProps,
  'files' | 'errorMessage' | 'validationBehavior' | 'children' | 'name' | 'onChange'
> & {
  /** Called with the new list of files, after the form value is updated. */
  onChange?: (files: File[]) => void;
  label?: ReactNode;
  description?: ReactNode;
  /** Text on the upload button. */
  buttonText?: ReactNode;
  /** Adds a box files can be dragged into, above the upload button. */
  dropZone?: boolean;
  /** Overrides the default text in the drop zone. */
  dropZoneText?: ReactNode;
};

export function FileInput({
  field,
  label,
  description,
  buttonText,
  dropZone,
  dropZoneText,
  onChange,
  isRequired,
  ...props
}: FileFieldProps & { field: ReactFormField<File[]> }) {
  const locale = useFormsLocale();
  const translations = fieldTranslations[locale].file;
  return (
    <UNSAFE_FileUpload
      {...props}
      validationBehavior="aria"
      isRequired={isRequired}
      name={field.name}
      files={field.value}
      onChange={(next) => {
        const files = typeof next === 'function' ? next(field.value) : next;
        field.handleChange(files);
        // FileUpload has no onBlur, so mark the field as touched on every change.
        field.handleBlur();
        onChange?.(files);
      }}
      errorMessage={firstErrorMessage(field) ?? undefined}
    >
      <Label>{optionalLabel(label ?? translations.label, isRequired)}</Label>
      {description && <Description>{description}</Description>}
      {dropZone && <UNSAFE_FileUploadDropZone>{dropZoneText}</UNSAFE_FileUploadDropZone>}
      <Button className="w-fit" variant="secondary">
        {buttonText ?? translations.buttonText}
      </Button>
    </UNSAFE_FileUpload>
  );
}

export const FileField: StrictFieldComponent<FileFieldProps, File[]> =
  getFormHookHelpers().fieldComponent.strict()({
    component: FileInput,
    replaceProperty: 'field',
  });
