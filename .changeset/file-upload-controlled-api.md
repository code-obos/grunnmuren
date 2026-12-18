---
"@obosbbl/grunnmuren-react": patch
---

UNSAFE_FileUpload: the API now follows react-aria's conventions for controlled fields. Breaking, but it's still `UNSAFE_`.

- `files` is renamed to `value`
- new `defaultValue` for the files to start with. A form reset goes back to these.
- `onChange` gets the new list of files (`File[]`), not a state updater function

### Before
```tsx
<UNSAFE_FileUpload files={files} onChange={setFiles}>
```

### Now
```tsx
<UNSAFE_FileUpload value={files} onChange={setFiles}>
```

The props type no longer accepts `onFocus`, `tabIndex`, `aria-hidden` and `aria-invalid` for the hidden input, since FileUpload sets those itself.
