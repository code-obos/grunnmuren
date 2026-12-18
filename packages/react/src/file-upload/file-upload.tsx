import { Trash } from '@obosbbl/grunnmuren-icons-react';
import { cx } from 'cva';
import {
  type ReactNode,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { ButtonContext } from 'react-aria-components/Button';
import { FieldErrorContext } from 'react-aria-components/FieldError';
import { FormContext } from 'react-aria-components/Form';
import { InputContext } from 'react-aria-components/Input';
import { LabelContext } from 'react-aria-components/Label';
import { Provider, useSlottedContext } from 'react-aria-components/slots';
import { useFormValidation } from 'react-aria/private/form/useFormValidation';
import { useFormReset } from 'react-aria/private/utils/useFormReset';
import { useUpdateEffect } from 'react-aria/private/utils/useUpdateEffect';
import { useField } from 'react-aria/useField';
import {
  FormValidationContext,
  useFormValidationState,
} from 'react-stately/private/form/useFormValidationState';
import { useControlledState } from 'react-stately/useControlledState';

import { ErrorMessage } from '../label';
import { ErrorMessageOrFieldError } from '../label/error-messsage-or-field-error';
import { type Locale, useLocale } from '../use-locale';
import { FileTrigger, type FileTriggerProps } from './file-trigger';
import { FileUploadDropZoneContext } from './file-upload-drop-zone';

type FileUploadProps = Omit<
  FileTriggerProps,
  // FileUpload sets these on the hidden input itself, and defaultValue is replaced by our own
  'onSelect' | 'onFocus' | 'tabIndex' | 'aria-hidden' | 'aria-invalid' | 'defaultValue'
> & {
  children: ReactNode;
  /** The files, when the component is controlled */
  value?: File[];
  /** The files to start with, when the component is uncontrolled. A form reset goes back to these. */
  defaultValue?: File[];
  /** Called with the new list of files when one is added or removed */
  onChange?: (files: File[]) => void;
  /** Runs once per file. Return an error message to mark that file as invalid. */
  validate?: (file: File) => true | string;
  isRequired?: boolean;
  isInvalid?: boolean;
  errorMessage?: string;
};

type Translation = {
  [key in Locale]: string;
};

type Translations = {
  [x: string]: Translation;
};

const translations: Translations = {
  remove: {
    nb: 'Fjern',
    sv: 'Ta bort',
    en: 'Remove',
  },
  added: {
    nb: 'lagt til',
    sv: 'tillagd',
    en: 'added',
  },
  removed: {
    nb: 'fjernet',
    sv: 'borttagen',
    en: 'removed',
  },
};

/**
 * Extracts a simple file extension from a file name or converts MIME type to extension
 * @param file The file object
 * @returns A simple file extension (e.g., "pdf", "jpg", "svg")
 */
function getFileExtension(file: File): string {
  const match = file.name.match(/\.([^.]+)$/);
  if (match) {
    return match[1].toUpperCase();
  }

  const mimeType = file.type;
  if (!mimeType) {
    return '';
  }

  const parts = mimeType.split('/');
  if (parts.length === 2) {
    const subtype = parts[1].split('+')[0]; // Handle cases like "svg+xml"
    return subtype.toUpperCase();
  }

  return '';
}

/**
 * Formats a file size in bytes to a human-readable string (B, KB, MB, GB, etc.)
 * @param bytes The file size in bytes
 * @returns A formatted string with the appropriate unit
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const base = 1024;
  const unitIndex = Math.floor(Math.log(bytes) / Math.log(base));
  const size = bytes / base ** unitIndex;

  return `${size.toFixed(2).replace(/\.?0+$/, '')} ${units[unitIndex]}`;
}

/**
 * Converts an array of files to a DataTransfer object which can be used as a FileList.
 * This is necessary for setting the files on a native file input.
 * @param files An array of files
 * @returns The files as a DataTransfer object which can be used as a FileList
 */
function filesToDataTransfer(files: File[]) {
  const dataTransfer = new DataTransfer();
  for (const file of files) {
    dataTransfer.items.add(file);
  }
  return dataTransfer.files;
}

/**
 * Generates unique file names for files with the same original name.
 * Any duplicate files will have a number in parentheses appended to their name.
 * @param files An array of files
 * @returns An array of files with unique names
 */
function uniqueFileNames(files: File[]) {
  const fileNameCounts: { [key: string]: number } = {};
  return files.map((file) => {
    const fileName = file.name;
    // Filter out the extension and any trailing numbers in parentheses
    const baseName = fileName.replace(/\s*\(\d+\)|(\.[^.]+)$/g, '');
    // Extract the file extension
    const extension = fileName.match(/(\.[^.]+)$/)?.[0] || '';

    if (!fileNameCounts[baseName]) {
      // Extract any number from the file name (if any, otherwise default to 0)
      const baseNameCount = Number.parseInt(fileName.match(/\((\d+)\)/)?.[1] ?? '0', 10);
      fileNameCounts[baseName] = baseNameCount;
    }

    fileNameCounts[baseName]++;

    if (fileNameCounts[baseName] > 1) {
      return new File(
        [file],
        // Follow the pattern of adding a number in parentheses to the base name (e.g. "file (1).txt")
        `${baseName} (${fileNameCounts[baseName] - 1})${extension}`,
        {
          type: file.type,
        },
      );
    }

    return file;
  });
}

const FileUploadField = ({
  children,
  value,
  defaultValue,
  onChange,
  validate,
  isInvalid: _isInvalid,
  errorMessage,
  isRequired,
  allowsMultiple,
  ref,
  validationBehavior: _validationBehavior,
  ...fileTriggerProps
}: FileUploadProps) => {
  const isInvalid = !!errorMessage || _isInvalid;

  const id = useId();
  const labelId = useId();
  const locale = useLocale();

  const _inputRef = useRef<HTMLInputElement | null>(null);
  const inputRef = ref ?? _inputRef;

  const slottedContext = useSlottedContext(FormContext) || {};
  const validationBehavior = _validationBehavior ?? slottedContext.validationBehavior ?? 'native';

  // Captured once, so a form reset goes back to what the component started with
  const [initialFiles] = useState(() => defaultValue ?? []);

  // One source of truth for the list, the native input and form reset
  const [files, setFiles] = useControlledState<File[]>(value, initialFiles, onChange);

  const validateFiles = useCallback(
    (files: File[]) => {
      if (validate === undefined) {
        return true;
      }

      const errors = [] as string[];
      for (const file of files) {
        if (!validate) {
          continue;
        }
        const validation = validate(file);
        if (typeof validation === 'string') {
          errors.push(validation);
        }
      }
      if (errors.length === 0) {
        return true;
      }

      return errors;
    },
    [validate],
  );

  const validationState = useFormValidationState({
    ...fileTriggerProps,
    validationBehavior,
    validate: validateFiles,
    isRequired,
    isInvalid,
    value: files,
  });

  // A layout effect, so the input has its files before useFormValidation reads its validity
  useLayoutEffect(() => {
    // Keep the native file input in sync with the internal file state
    if (inputRef.current) {
      inputRef.current.files = filesToDataTransfer(files);
    }
  }, [files, inputRef]);

  const { fieldProps } = useField({
    ...fileTriggerProps,
    // The visible <Label> gets its id through LabelContext, so react-aria doesn't know about it otherwise
    'aria-labelledby': fileTriggerProps['aria-labelledby'] ?? labelId,
    validate: validateFiles,
    validationBehavior,
    isInvalid,
    errorMessage,
  });

  // useFormReset hands this value to setFiles on reset, so it has to be the starting files,
  // not the current ones (which would leave the list as it was)
  useFormReset(inputRef, initialFiles, setFiles);

  useFormValidation(
    {
      ...fileTriggerProps,
      validationBehavior,
      validate: validateFiles,
      isRequired,
      isInvalid,
    },
    validationState,
    inputRef,
  );

  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const [dropError, setDropError] = useState<string>();

  // Text for the live region, so screen reader users hear what changed in the list
  const [announcement, setAnnouncement] = useState('');

  // Matches the name shown in the list
  const getDisplayName = (file: File) =>
    fileTriggerProps.acceptDirectory && file.webkitRelativePath !== ''
      ? file.webkitRelativePath
      : file.name;

  // Used by the button, and by the drop zone when it's clicked
  const openFileDialog = () => {
    // Reset the value first, so picking the same file twice still fires onChange
    if (inputRef.current?.value) {
      inputRef.current.value = '';
    }
    inputRef.current?.click();
  };

  // Shared by the file dialog and the drop zone, so both end up in the same list
  const addFiles = (newFiles: File[]) => {
    // Any rejected drop is old news once new files are in. A drop sets a new error right after.
    setDropError(undefined);

    setAnnouncement(`${newFiles.map(getDisplayName).join(', ')} ${translations.added[locale]}`);

    setFiles((prevFiles) =>
      allowsMultiple ? uniqueFileNames(prevFiles.concat(newFiles)) : newFiles,
    );

    // The file dialog fires a native change event that updates the validation, a drop doesn't
    validationState.commitValidation();
  };

  const { displayValidation } = validationState;

  useUpdateEffect(() => {
    // Fixes a bug where validation state is not reset after being set to customError
    // This happens if the file upload ends up in an invalid state and then is emptied: the old valdiations is still lingering
    if (files.length === 0 && validationState.displayValidation.validationDetails.customError) {
      validationState.commitValidation();
    }
  }, [files]);

  return (
    <Provider values={[[FieldErrorContext, displayValidation]]}>
      <div data-slot="file-upload" className="group grid gap-2" data-required={isRequired}>
        <Provider
          values={[
            [
              LabelContext,
              {
                id: labelId,
                htmlFor: id,
              },
            ],
            [
              ButtonContext,
              {
                // The button acts as the trigger for the file input, which is why we connect the label to the button id
                id,
                // Needed for RAC auto-focusing behavior to work
                ref: buttonRef,
                className: 'w-fit',
                // Opens the file dialog. Not react-aria's PressResponder, since that breaks
                // silently if an app has two react-aria copies. useContextProps merges with
                // mergeProps, so a consumer's own onPress on the button still runs.
                onPress: openFileDialog,
              },
            ],
            [InputContext, fieldProps],
            [
              FileUploadDropZoneContext,
              {
                addFiles,
                openFileDialog,
                dropError,
                setDropError,
                acceptedFileTypes: fileTriggerProps.acceptedFileTypes,
                allowsMultiple,
                acceptDirectory: fileTriggerProps.acceptDirectory,
              },
            ],
          ]}
        >
          <FileTrigger
            {...fileTriggerProps}
            isRequired={isRequired}
            allowsMultiple={allowsMultiple}
            onSelect={(selectedFiles) => {
              if (selectedFiles === null) {
                return;
              }

              addFiles(Array.from(selectedFiles));
            }}
            isInvalid={isInvalid || validationState.displayValidation.isInvalid}
            ref={inputRef}
            // Delegate focus to the button when the hidden file input is focused (for RAC auto-focusing behavior)
            onFocus={() => buttonRef.current?.focus()}
          >
            {children}
          </FileTrigger>
        </Provider>
        {files.length > 0 && (
          <ul className="mt-4 grid max-w-fit gap-y-2">
            {files.map((file, fileIndex) => {
              const fileName = getDisplayName(file);

              const validation = validate?.(file) ?? true;
              const hasError = validation !== true;

              return (
                <li key={fileName}>
                  <div
                    className={cx(
                      'flex items-center justify-between gap-3 rounded-lg border p-1.5',
                      hasError
                        ? 'border-danger-border-default bg-danger-surface-tinted'
                        : 'border-neutral-border-default',
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="description border-neutral-border-subtle bg-neutral-surface-tinted rounded-md border px-2.5 py-2">
                        {getFileExtension(file)}
                      </div>
                      <div className="flex flex-col">
                        <span className="description truncate font-medium">{fileName}</span>
                        <span className="description text-neutral-text-subtle">
                          {formatFileSize(file.size)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`${translations.remove[locale]} ${fileName}`}
                      className={cx(
                        '-m-2 grid min-h-[44px] min-w-[44px] shrink-0 cursor-pointer place-items-center rounded-xl',
                        // Focus styles
                        'focus-visible:outline-focus focus-visible:-outline-offset-8',
                      )}
                      onClick={() => {
                        setAnnouncement(`${fileName} ${translations.removed[locale]}`);

                        setFiles((prevFiles) =>
                          prevFiles.filter((_, index) => index !== fileIndex),
                        );

                        // Removing doesn't fire a native change event, so without this a
                        // removed invalid file keeps the field invalid
                        validationState.commitValidation();

                        // Make sure screen readers doesn't loose track of focus
                        // (without this, the focus will be set to the top of the page for screen readers)
                        buttonRef.current?.focus();
                      }}
                    >
                      <Trash />
                    </button>
                  </div>
                  {hasError && (
                    <ErrorMessage className="mt-1 block w-full">{validation}</ErrorMessage>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {/* Always rendered, since a live region added together with its text isn't reliably announced */}
        <div aria-live="polite" className="sr-only">
          {announcement}
        </div>
        {/*
          This is necessary since we want to display individual errors for each file based on the validate prop.
          But the FieldErrorContext is used to display the general error message for the entire component
          (this is the best way to leverage the built-in RAC form validation)
          We also want to enable the display of the general error message when there are no files selected (e.g. required but empty).
        */}
        {(files.length === 0 || !!errorMessage) && (
          <ErrorMessageOrFieldError errorMessage={errorMessage} />
        )}
      </div>
    </Provider>
  );
};

// RAC's Form provides server errors on its own react-stately copy, which may not be ours.
// Its FormContext carries the same validationErrors, so pass them on to our copy from there.
const FileUpload = (props: FileUploadProps) => {
  const formContext = useSlottedContext(FormContext);
  const validationErrors = useContext(FormValidationContext);

  return (
    <FormValidationContext.Provider value={formContext?.validationErrors ?? validationErrors}>
      <FileUploadField {...props} />
    </FormValidationContext.Provider>
  );
};

export { FileUpload as UNSAFE_FileUpload, type FileUploadProps as UNSAFE_FileUploadProps };
