---
"@obosbbl/grunnmuren-react": minor
---

Toggletip: out of BETA 🚀

The `UNSAFE_` prefix has been removed from `Toggletip`, `ToggletipTrigger` and `ToggletipContent` (and their props types). Update your imports:

### Before
``` tsx
import {
  UNSAFE_Toggletip as Toggletip,
  UNSAFE_ToggletipTrigger as ToggletipTrigger,
  UNSAFE_ToggletipContent as ToggletipContent,
} from '@obosbbl/grunnmuren-react';
```

### Now
``` tsx
import { Toggletip, ToggletipTrigger, ToggletipContent } from '@obosbbl/grunnmuren-react';
```

`offset` on `ToggletipContent` can now be overridden. It was always 8px before, whatever you passed.
