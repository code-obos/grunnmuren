import { validatePhoneNumber as isValidNorwegianPhone } from '@obosbbl/validation/no';
import { validatePhoneNumber as isValidSwedishPhone } from '@obosbbl/validation/se';
import { z } from 'zod';

import { type Locale, type Market, marketFor } from '../locale';
import { schemaMessages } from './messages';
import { stripWhitespace } from './strip-whitespace';

const validators: Record<Market, typeof isValidNorwegianPhone> = {
  no: isValidNorwegianPhone,
  se: isValidSwedishPhone,
};

/** Mobile number without whitespace. Norway (nb): 8 digits starting with 4 or 9. Sweden (sv): 10 digits starting with 07. */
export function mobileNumber({ locale }: { locale: Locale }) {
  const messages = schemaMessages[locale].mobileNumber;

  return z
    .string({ error: messages.required })
    .transform(stripWhitespace)
    .pipe(
      z
        .string()
        .min(1, { error: messages.required, abort: true })
        .refine((value) => validators[marketFor(locale)](value, { mobileOnly: true }), {
          error: messages.invalid,
        }),
    );
}
