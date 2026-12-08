---
"@obosbbl/grunnmuren-react": patch
---

FileUpload: add `UNSAFE_FileUploadDropZone` for drag and drop

Put it inside `UNSAFE_FileUpload`, above or below the button. Dropped files end up in the same list as files picked with the button, and `acceptedFileTypes` and `allowsMultiple` apply to them as well. Files that get left out show an error under the box.

```tsx
<UNSAFE_FileUpload allowsMultiple>
  <Label>Last opp filer</Label>
  <UNSAFE_FileUploadDropZone />
  <Button>Velg filer</Button>
</UNSAFE_FileUpload>
```
