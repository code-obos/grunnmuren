---
'@obosbbl/grunnmuren-react': minor
---

Table: out of BETA 🚀

The `UNSAFE_` prefix has been removed from `Table` and its related components and types (`TableHeader`, `TableColumn`, `TableBody`, `TableRow`, `TableCell`, `TableColumnResizer`, `ResizableTableContainer`, `SortDescriptor`). Update your imports, for example `import { Table } from '@obosbbl/grunnmuren-react';`. The deprecated `UNSAFE_TableContainer` and `UNSAFE_TableContainerProps` are removed, use `ResizableTableContainer` and `ResizableTableContainerProps` instead.
