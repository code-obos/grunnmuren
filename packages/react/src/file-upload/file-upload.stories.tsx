import type { Meta } from '@storybook/react-vite';
import { useState } from 'react';
import { Form as RACForm, FormContext } from 'react-aria-components/Form';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button';
import { Description, Label } from '../label';
import { UNSAFE_FileUpload as FileUpload } from './file-upload';
import { UNSAFE_FileUploadDropZone as FileUploadDropZone } from './file-upload-drop-zone';

const meta = {
  title: 'FileUpload',
  component: FileUpload,
  parameters: {
    // disable built in padding in story, because we provide our own
    layout: 'fullscreen',
  },
  args: {
    allowsMultiple: false,
    acceptDirectory: false,
    isRequired: false,
    isInvalid: false,
    errorMessage: '',
  },
  render: (props) => {
    return (
      <div className="container p-4">
        <FileUpload {...props}>
          <Label>Last opp fil</Label>
          <Description>Du kan laste opp én fil.</Description>
          <Button>Velg fil</Button>
        </FileUpload>
      </div>
    );
  },
} satisfies Meta<typeof FileUpload>;

export default meta;

export const FileUploadStory = {
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');

    if (!input) {
      throw new Error('FileUpload did not render a file input');
    }

    // Stub the click, so the test doesn't open an actual file dialog we can't close
    const click = fn();
    input.click = click;

    // The label is connected to the button, so that's the button's accessible name
    await userEvent.click(canvas.getByRole('button', { name: 'Last opp fil' }));

    // The button reaches the input through ButtonContext. That has broken silently before,
    // so it's worth asserting on.
    await expect(click).toHaveBeenCalled();
  },
};

export const AllowsMultiple = {
  render: () => {
    return (
      <div className="container p-4">
        <FileUpload allowsMultiple>
          <Label>Last opp filer</Label>
          <Description>Du kan laste opp flere filer. Du kan laste de opp samtidig.</Description>
          <Button>Velg filer</Button>
        </FileUpload>
      </div>
    );
  },
};

export const LimitFileTypes = {
  render: () => {
    return (
      <div className="w-72 max-w-full p-4">
        <FileUpload acceptedFileTypes={['.pdf']}>
          <Label>Last opp PDF</Label>
          <Description>Du kan kun laste opp én PDF.</Description>
          <Button>Velg PDF</Button>
        </FileUpload>
      </div>
    );
  },
};

export const AcceptDirectory = {
  render: () => {
    return (
      <div className="w-72 max-w-full p-4">
        <FileUpload acceptDirectory>
          <Label>Last opp mappe</Label>
          <Description>Du kan laste opp en mappe.</Description>
          <Button>Velg mappe</Button>
        </FileUpload>
      </div>
    );
  },
};

/**
 * Fires the events a browser sends when files are dragged onto an element and dropped
 */
function fireDragEvents(
  target: Element,
  types: ('dragenter' | 'dragover' | 'dragleave' | 'drop')[],
  dataTransfer: DataTransfer,
) {
  for (const type of types) {
    target.dispatchEvent(
      new DragEvent(type, {
        dataTransfer,
        bubbles: true,
        cancelable: true,
        clientX: 1,
        clientY: 1,
      }),
    );
  }
}

function filesToDataTransfer(files: File[]) {
  const dataTransfer = new DataTransfer();
  for (const file of files) {
    dataTransfer.items.add(file);
  }
  return dataTransfer;
}

/**
 * Fires the events a browser sends when files are dragged onto an element and dropped
 */
function dropFiles(target: Element, files: File[]) {
  // react-aria reads dropped files through webkitGetAsEntry, which returns null for files
  // that don't come from the file system. Pretend they do while the events fire.
  const original = Object.getOwnPropertyDescriptor(DataTransferItem.prototype, 'webkitGetAsEntry');
  DataTransferItem.prototype.webkitGetAsEntry = () =>
    ({ isFile: true, isDirectory: false }) as FileSystemEntry;

  try {
    fireDragEvents(target, ['dragenter', 'dragover', 'drop'], filesToDataTransfer(files));
  } finally {
    if (original) {
      Object.defineProperty(DataTransferItem.prototype, 'webkitGetAsEntry', original);
    }
  }
}

export const DropZone = {
  render: () => {
    return (
      <div className="w-72 max-w-full p-4">
        <FileUpload allowsMultiple acceptedFileTypes={['.pdf', 'image/*']}>
          <Label>Last opp filer</Label>
          <Description>Maks størrelse på filer er 500MB.</Description>
          <FileUploadDropZone />
          <Button>Velg filer</Button>
        </FileUpload>
      </div>
    );
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dropZone = canvas.getByText('Dra filene over denne boksen for å laste opp');

    // No hidden drop button: the real button is the only one, so there's just one tab stop
    await expect(canvas.getAllByRole('button')).toHaveLength(1);

    // Clicking the box opens the file dialog, same as the button
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) {
      throw new Error('FileUpload did not render a file input');
    }
    const click = fn();
    input.click = click;
    await userEvent.click(dropZone);
    await expect(click).toHaveBeenCalled();

    // Dragging over the box highlights it
    const dropZoneRoot = dropZone.closest('[data-slot="file-upload-drop-zone"]');
    fireDragEvents(dropZone, ['dragenter', 'dragover'], filesToDataTransfer([]));
    await waitFor(() => expect(dropZoneRoot).toHaveAttribute('data-drop-target'));
    fireDragEvents(dropZone, ['dragleave'], filesToDataTransfer([]));

    dropFiles(dropZone, [
      new File(['pdf'], 'kontrakt.pdf', { type: 'application/pdf' }),
      new File(['txt'], 'budsjett-for-styremote-i-borettslaget-mars-2026-endelig-versjon-v3.txt', {
        type: 'text/plain',
      }),
    ]);

    // The .txt file isn't in acceptedFileTypes, so only the PDF should make it through
    await expect(await canvas.findByText('kontrakt.pdf')).toBeInTheDocument();
    await expect(
      canvas.queryByText('budsjett-for-styremote-i-borettslaget-mars-2026-endelig-versjon-v3.txt'),
    ).not.toBeInTheDocument();
    // ...and the user is told why
    await expect(
      canvas.getByText(
        'Filtypen støttes ikke: budsjett-for-styremote-i-borettslaget-mars-2026-endelig-versjon-v3.txt',
      ),
    ).toBeInTheDocument();

    // Dropped files must reach the native input, or they won't be submitted with the form
    await waitFor(() => expect(input.files?.[0]?.name).toBe('kontrakt.pdf'));

    // The remove button says which file it removes, and the change is announced
    const liveRegion = await canvas.findByText('kontrakt.pdf lagt til');
    await expect(liveRegion).toHaveAttribute('aria-live', 'polite');
    await userEvent.click(canvas.getByRole('button', { name: 'Fjern kontrakt.pdf' }));
    await expect(liveRegion).toHaveTextContent('kontrakt.pdf fjernet');
    await expect(canvas.queryByText('kontrakt.pdf')).not.toBeInTheDocument();

    // Restore the state the screenshot is taken in: the same drop again, so the PDF is listed,
    // the .txt error shows, and nothing has focus
    dropFiles(dropZone, [
      new File(['pdf'], 'kontrakt.pdf', { type: 'application/pdf' }),
      new File(['txt'], 'budsjett-for-styremote-i-borettslaget-mars-2026-endelig-versjon-v3.txt', {
        type: 'text/plain',
      }),
    ]);
    await canvas.findByText('kontrakt.pdf');
    await canvas.findByText(
      'Filtypen støttes ikke: budsjett-for-styremote-i-borettslaget-mars-2026-endelig-versjon-v3.txt',
    );
    (document.activeElement as HTMLElement | null)?.blur();
  },
};

export const DropZoneRequired = {
  render: () => {
    return (
      <form className="flex w-72 max-w-full flex-col items-start gap-4 p-4">
        <FileUpload isRequired name="file">
          <Label>Last opp medlemsbevis</Label>
          <FileUploadDropZone />
          <Button variant="secondary">Velg fil</Button>
        </FileUpload>
        <Button type="submit">Send inn</Button>
      </form>
    );
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const form = canvasElement.querySelector('form');
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');

    form?.addEventListener('submit', (event) => event.preventDefault());
    await userEvent.click(canvas.getByRole('button', { name: 'Send inn' }));
    await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));

    // Dropping a file should clear the error, the same way picking one does
    dropFiles(canvas.getByText('Dra filen over denne boksen for å laste opp'), [
      new File(['pdf'], 'medlemsbevis.pdf', { type: 'application/pdf' }),
    ]);
    await canvas.findByText('medlemsbevis.pdf');
    await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid', 'true'));
  },
};

export const DropZoneSecondary = {
  render: () => {
    return (
      <div className="w-72 max-w-full p-4">
        <FileUpload>
          <Label>Last opp fil</Label>
          <Description>Maks størrelse på filer er 500MB.</Description>
          <Button variant="secondary">Velg fil</Button>
          <FileUploadDropZone />
        </FileUpload>
      </div>
    );
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const dropZone = canvas.getByText('Dra filen over denne boksen for å laste opp');

    // Without allowsMultiple, only the first file is kept
    dropFiles(dropZone, [
      new File(['a'], 'a.png', { type: 'image/png' }),
      new File(['b'], 'b.png', { type: 'image/png' }),
    ]);

    await expect(await canvas.findByText('a.png')).toBeInTheDocument();
    await expect(canvas.queryByText('b.png')).not.toBeInTheDocument();
    await expect(canvas.getByText('Du kan bare laste opp én fil.')).toBeInTheDocument();

    // A drop with nothing wrong clears the error
    dropFiles(dropZone, [new File(['c'], 'c.png', { type: 'image/png' })]);
    await canvas.findByText('c.png');
    await expect(canvas.queryByText('Du kan bare laste opp én fil.')).not.toBeInTheDocument();
  },
};

export const Controlled = {
  render: () => {
    const [files, setFiles] = useState<File[]>([]);
    return (
      <div className="w-72 max-w-full p-4">
        <FileUpload value={files} onChange={setFiles} allowsMultiple>
          <Label>Last opp filer</Label>
          <Description>Du kan laste opp flere filer.</Description>
          <Button>Velg filer</Button>
        </FileUpload>
        Filer: {files?.map((file) => file.name).join(', ')}
      </div>
    );
  },
};

export const Required = {
  render: () => {
    return (
      <form
        encType="multipart/form-data"
        className="flex w-72 max-w-full flex-col items-start gap-4 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.target as HTMLFormElement);
          const files = formData
            .getAll('files')
            .filter((file) => file instanceof File && file.size > 0 && file.name);

          alert(`Lastet opp ${files.map((file) => (file as File).name).join(', ')}`);
        }}
      >
        <FileUpload isRequired name="file">
          <Label>Last opp medlemsbevis</Label>
          <Description>Du må laste opp medlemsbevis.</Description>
          <Button variant="secondary">Velg fil</Button>
        </FileUpload>
        <Button type="submit">Send inn</Button>
      </form>
    );
  },
};

export const Validation = {
  render: () => {
    return (
      <div className="w-72 max-w-full p-4">
        <FileUpload validate={(file) => file.size < 1000000 || 'Filen er for stor'}>
          <Label>Last opp fil</Label>
          <Description>Du kan laste opp en fil på maksimalt 1 MB.</Description>
          <Button>Velg fil</Button>
        </FileUpload>
      </div>
    );
  },
};

export const InForm = () => (
  <form
    className="flex w-72 max-w-full flex-col items-start gap-4 p-4"
    encType="multipart/form-data"
    onSubmit={(e) => {
      e.preventDefault();
      const formData = new FormData(e.target as HTMLFormElement);
      const files = formData
        .getAll('files')
        .filter((file) => file instanceof File && file.size > 0 && file.name);

      alert(`Lastet opp ${files.map((file) => (file as File).name).join(', ')}`);
    }}
  >
    <FileUpload
      validate={(file) => file.size < 1000000 || 'Filen er for stor'}
      allowsMultiple
      name="files"
    >
      <Label>Last opp filer</Label>
      <Description>
        Du må laste opp minst én fil, du kan laste opp flere. Filene kan ikke være større enn 1 MB.
      </Description>
      <Button variant="secondary">Velg fil</Button>
    </FileUpload>
    <Button type="submit">Send inn</Button>
  </form>
);

export const ServerValidation = {
  render: () => (
    <RACForm
      className="flex w-72 max-w-full flex-col items-start gap-4 p-4"
      validationErrors={{ file: 'The membership card has expired' }}
    >
      <FileUpload name="file">
        <Label>Upload membership card</Label>
        <Button variant="secondary">Choose file</Button>
      </FileUpload>
    </RACForm>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(within(canvasElement).getByText('The membership card has expired')).toBeVisible();
  },
};

// What an app with two react-stately copies looks like to FileUpload: RAC's FormContext has the
// server errors, but our copy's FormValidationContext is empty.
export const ServerValidationWithDuplicateReactStately = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <FormContext.Provider
      value={{
        validationErrors: { file: 'The membership card has expired' },
        validationBehavior: 'native',
      }}
    >
      <div className="w-72 max-w-full p-4">
        <FileUpload name="file">
          <Label>Upload membership card</Label>
          <Button variant="secondary">Choose file</Button>
        </FileUpload>
      </div>
    </FormContext.Provider>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await expect(within(canvasElement).getByText('The membership card has expired')).toBeVisible();
  },
};

/**
 * Picks files the way a browser does after the file dialog closes. userEvent.upload isn't used,
 * since it replaces input.files with a read-only property, which FileUpload can't keep in sync.
 */
function pickFiles(input: HTMLInputElement, files: File[]) {
  input.files = filesToDataTransfer(files).files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

export const FormReset = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <RACForm className="flex w-72 max-w-full flex-col items-start gap-4 p-4">
      <FileUpload name="file">
        <Label>Last opp fil</Label>
        <Button variant="secondary">Velg fil</Button>
      </FileUpload>
      <Button type="reset">Nullstill</Button>
    </RACForm>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) {
      throw new Error('FileUpload did not render a file input');
    }

    pickFiles(input, [new File(['a'], 'a.png', { type: 'image/png' })]);
    await canvas.findByText('a.png');

    await userEvent.click(canvas.getByRole('button', { name: 'Nullstill' }));

    // Both the visible list and the native input (what gets submitted) must be emptied
    await waitFor(() => expect(canvas.queryByText('a.png')).not.toBeInTheDocument());
    await expect(input.files).toHaveLength(0);
  },
};

export const FormResetToDefaultValue = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <RACForm className="flex w-72 max-w-full flex-col items-start gap-4 p-4">
      <FileUpload
        name="file"
        allowsMultiple
        defaultValue={[new File(['a'], 'a.png', { type: 'image/png' })]}
      >
        <Label>Last opp filer</Label>
        <Button variant="secondary">Velg filer</Button>
      </FileUpload>
      <Button type="reset">Nullstill</Button>
    </RACForm>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) {
      throw new Error('FileUpload did not render a file input');
    }

    await canvas.findByText('a.png');
    pickFiles(input, [new File(['b'], 'b.png', { type: 'image/png' })]);
    await canvas.findByText('b.png');

    await userEvent.click(canvas.getByRole('button', { name: 'Nullstill' }));

    // A reset goes back to the files the component started with, not to an empty list
    await waitFor(() => expect(canvas.queryByText('b.png')).not.toBeInTheDocument());
    await expect(canvas.getByText('a.png')).toBeInTheDocument();
    await expect(input.files).toHaveLength(1);
  },
};

export const RemoveInvalidFile = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-72 max-w-full p-4">
      <FileUpload allowsMultiple validate={(file) => file.name !== 'b.png' || 'Ugyldig fil'}>
        <Label>Last opp filer</Label>
        <Button variant="secondary">Velg filer</Button>
      </FileUpload>
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) {
      throw new Error('FileUpload did not render a file input');
    }

    pickFiles(input, [
      new File(['a'], 'a.png', { type: 'image/png' }),
      new File(['b'], 'b.png', { type: 'image/png' }),
    ]);
    await canvas.findByText('Ugyldig fil');
    await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));

    await userEvent.click(canvas.getByRole('button', { name: 'Fjern b.png' }));

    // The only invalid file is gone, so the field must not stay invalid
    await waitFor(() => expect(canvas.queryByText('b.png')).not.toBeInTheDocument());
    await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid', 'true'));
  },
};

export const RemoveKeepsFocus = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-72 max-w-full p-4">
      <FileUpload allowsMultiple>
        <Label>Last opp filer</Label>
        <Button variant="secondary">Velg filer</Button>
      </FileUpload>
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) {
      throw new Error('FileUpload did not render a file input');
    }

    pickFiles(input, [
      new File(['a'], 'a.png', { type: 'image/png' }),
      new File(['b'], 'b.png', { type: 'image/png' }),
    ]);
    await canvas.findByText('a.png');

    await userEvent.click(canvas.getByRole('button', { name: 'Fjern a.png' }));

    await waitFor(() => expect(canvas.queryByText('a.png')).not.toBeInTheDocument());
    // Otherwise focus is lost with the removed button, and screen readers jump to the top
    await expect(canvas.getByRole('button', { name: 'Last opp filer' })).toHaveFocus();
  },
};
