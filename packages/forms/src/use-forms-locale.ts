'use client';
import { useLocale } from '@obosbbl/grunnmuren-react';

import { type Locale, toLocale } from './locale';

/** The locale set on GrunnmurenProvider. */
export function useFormsLocale(): Locale {
  return toLocale(useLocale());
}
