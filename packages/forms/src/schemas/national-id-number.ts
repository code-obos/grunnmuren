import { validateNationalIdentityNumber as isValidNorwegianId } from '@obosbbl/validation/no';
import { validateNationalIdentityNumber as isValidSwedishId } from '@obosbbl/validation/se';
import { z } from 'zod';

import { type Locale, marketFor } from '../locale';
import { schemaMessages } from './messages';
import { stripWhitespace } from './strip-whitespace';

// The validator accepts fødselsnummer and d-nummer alike. A d-nummer has 40 added to the day.
const isDNumber = (value: string) => Number(value.slice(0, 2)) > 40;

/**
 * Norwegian fødselsnummer (d-nummer opt-in) or Swedish personnummer, whitespace stripped.
 * `allowDNumber` only affects the Norwegian market (nb).
 */
export function nationalIdNumber({
  locale,
  allowDNumber = false,
}: {
  locale: Locale;
  allowDNumber?: boolean;
}) {
  const messages = schemaMessages[locale].nationalIdNumber;
  const invalid = allowDNumber ? messages.invalidWithDNumber : messages.invalid;

  return z
    .string({ error: messages.required })
    .transform(stripWhitespace)
    .pipe(
      z
        .string()
        .min(1, { error: messages.required, abort: true })
        .refine(
          (value) =>
            marketFor(locale) === 'se'
              ? isValidSwedishId(value, { allowFormatting: true })
              : isValidNorwegianId(value) && (allowDNumber || !isDNumber(value)),
          { error: invalid },
        ),
    );
}
