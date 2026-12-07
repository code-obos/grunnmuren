import { validateObosMembershipNumber } from '@obosbbl/validation/no';
import { z } from 'zod';

import type { Locale } from '../locale';
import { schemaMessages } from './messages';
import { stripWhitespace } from './strip-whitespace';

/** Member number: exactly 7 digits, whitespace removed. */
export function memberNumber({ locale }: { locale: Locale }) {
  const messages = schemaMessages[locale].memberNumber;

  return z
    .string({ error: messages.required })
    .transform(stripWhitespace)
    .pipe(
      z
        .string()
        .min(1, { error: messages.required, abort: true })
        .refine((value) => validateObosMembershipNumber(value), { error: messages.invalid }),
    );
}
