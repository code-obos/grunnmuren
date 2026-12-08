import { cx } from 'cva';
import { createContext, type ReactNode, useContext, useRef } from 'react';
import { type DropItem, isDirectoryDropItem, isFileDropItem, useDrop } from 'react-aria/useDrop';

import { ErrorMessage } from '../label';
import { type Locale, useLocale } from '../use-locale';

type FileUploadDropZoneContextValue = {
  addFiles: (files: File[]) => void;
  openFileDialog: () => void;
  /** Why the last drop left files out. Cleared whenever files are added. */
  dropError?: string;
  setDropError: (error: string | undefined) => void;
  acceptedFileTypes?: readonly string[];
  allowsMultiple?: boolean;
  acceptDirectory?: boolean;
};

export const FileUploadDropZoneContext = createContext<FileUploadDropZoneContextValue | null>(null);

type FileUploadDropZoneProps = {
  /** Overrides the default "drag files here" text */
  children?: ReactNode;
  className?: string;
};

const translations: Record<'single' | 'multiple', Record<Locale, string>> = {
  single: {
    nb: 'Dra filen over denne boksen for å laste opp',
    sv: 'Dra filen till den här rutan för att ladda upp',
    en: 'Drag the file into this box to upload',
  },
  multiple: {
    nb: 'Dra filene over denne boksen for å laste opp',
    sv: 'Dra filerna till den här rutan för att ladda upp',
    en: 'Drag the files into this box to upload',
  },
};

const errorTranslations: Record<'fileType' | 'onlyOne', Record<Locale, string>> = {
  fileType: {
    nb: 'Filtypen støttes ikke:',
    sv: 'Filtypen stöds inte:',
    en: 'File type not supported:',
  },
  onlyOne: {
    nb: 'Du kan bare laste opp én fil.',
    sv: 'Du kan bara ladda upp en fil.',
    en: 'You can only upload one file.',
  },
};

/**
 * Matches a file against the same kind of list the native `accept` attribute takes:
 * extensions (".pdf"), exact MIME types ("application/pdf") and wildcards ("image/*").
 * A drop doesn't go through the file input, so the browser won't do this for us.
 */
function isAccepted(file: File, acceptedFileTypes?: readonly string[]) {
  if (!acceptedFileTypes || acceptedFileTypes.length === 0) {
    return true;
  }

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  return acceptedFileTypes.some((acceptedType) => {
    const type = acceptedType.trim().toLowerCase();
    if (type.startsWith('.')) {
      return fileName.endsWith(type);
    }
    if (type.endsWith('/*')) {
      return fileType.startsWith(type.slice(0, -1));
    }
    return fileType === type;
  });
}

async function getFiles(items: DropItem[], acceptDirectory?: boolean): Promise<File[]> {
  const files: File[] = [];
  for (const item of items) {
    if (isFileDropItem(item)) {
      files.push(await item.getFile());
    } else if (acceptDirectory && isDirectoryDropItem(item)) {
      const entries: DropItem[] = [];
      for await (const entry of item.getEntries()) {
        entries.push(entry);
      }
      files.push(...(await getFiles(entries, acceptDirectory)));
    }
  }
  return files;
}

/**
 * A drop target for files, for use inside `FileUpload`. Dropped files end up in the same list as
 * files picked with the button. Clicking it opens the file dialog.
 *
 * Built on react-aria's `useDrop` and not RAC's `DropZone`, since `DropZone` adds a hidden button:
 * an extra tab stop next to the real one, and it steals clicks on the box. The button in
 * `FileUpload` is the way in for keyboard and screen reader users, so the box is mouse only.
 */
const FileUploadDropZone = ({ children, className }: FileUploadDropZoneProps) => {
  const context = useContext(FileUploadDropZoneContext);
  const locale = useLocale();
  const ref = useRef<HTMLDivElement>(null);

  if (!context) {
    throw new Error('FileUploadDropZone must be used inside FileUpload');
  }

  const {
    addFiles,
    openFileDialog,
    dropError,
    setDropError,
    acceptedFileTypes,
    allowsMultiple,
    acceptDirectory,
  } = context;

  const { dropProps, isDropTarget } = useDrop({
    ref,
    onDrop: async (event) => {
      const files = await getFiles(event.items, acceptDirectory);
      const accepted = files.filter((file) => isAccepted(file, acceptedFileTypes));
      const rejected = files.filter((file) => !isAccepted(file, acceptedFileTypes));

      // A folder is many files, just like when it's picked through the file dialog
      const keepsAll = allowsMultiple || acceptDirectory;
      const added = keepsAll ? accepted : accepted.slice(0, 1);

      if (added.length > 0) {
        addFiles(added);
      }

      // The file dialog won't let you pick these, so tell the user why they didn't show up
      const errors: string[] = [];
      if (rejected.length > 0) {
        errors.push(
          `${errorTranslations.fileType[locale]} ${rejected.map((file) => file.name).join(', ')}`,
        );
      }
      if (accepted.length > added.length) {
        errors.push(errorTranslations.onlyOne[locale]);
      }
      setDropError(errors.length > 0 ? errors.join(' ') : undefined);
    },
  });

  return (
    <div className="grid gap-1">
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the button in FileUpload does the same for keyboard users */}
      <div
        {...dropProps}
        ref={ref}
        data-slot="file-upload-drop-zone"
        data-drop-target={isDropTarget || undefined}
        onClick={openFileDialog}
        className={cx(
          className,
          'border-success-border-default bg-neutral-surface-tinted grid min-h-36 cursor-pointer items-center rounded-lg border border-dashed p-6 transition-colors',
          'data-drop-target:bg-success-surface-tinted',
        )}
      >
        <span className="description">
          {children ?? translations[allowsMultiple ? 'multiple' : 'single'][locale]}
        </span>
      </div>
      {/* Always rendered, so screen readers announce the error when it shows up */}
      <div aria-live="polite">
        {dropError && (
          // Block, so the background is one box when a long file name wraps
          <ErrorMessage className="block wrap-anywhere">{dropError}</ErrorMessage>
        )}
      </div>
    </div>
  );
};

export {
  FileUploadDropZone as UNSAFE_FileUploadDropZone,
  type FileUploadDropZoneProps as UNSAFE_FileUploadDropZoneProps,
};
