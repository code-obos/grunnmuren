---
"@obosbbl/grunnmuren-react": minor
---

ToggleButtonGroup: out of BETA 🚀

The `UNSAFE_` prefix has been removed from `ToggleButtonGroup` and `ToggleButton` (and their props types). Update your imports:

### Before
``` tsx
import {
  UNSAFE_ToggleButtonGroup as ToggleButtonGroup,
  UNSAFE_ToggleButton as ToggleButton,
} from '@obosbbl/grunnmuren-react';
```

### Now
``` tsx
import { ToggleButtonGroup, ToggleButton } from '@obosbbl/grunnmuren-react';
```

`id` on `ToggleButton` now accepts `Key` (`string | number`), same as `selectedKeys` on the group.
