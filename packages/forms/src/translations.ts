import type { Locale } from './locale';

/** Default labels and descriptions for the domain fields. Keep this file free of React imports. */
export type FieldTranslations = {
  phone: { label: string };
  email: { label: string };
  firstName: { label: string };
  lastName: { label: string };
  nationalIdNumber: { label: string; description: string };
  birthDate: { label: string; hint: string };
  file: { label: string; buttonText: string };
};

export const fieldTranslations: Record<Locale, FieldTranslations> = {
  nb: {
    phone: { label: 'Mobil' },
    email: { label: 'E-post' },
    firstName: { label: 'Fornavn og mellomnavn' },
    lastName: { label: 'Etternavn' },
    nationalIdNumber: { label: 'Fødsels- og personnummer', description: '11 siffer' },
    birthDate: { label: 'Fødselsdato', hint: 'Datovelger' },
    file: { label: 'Vedlegg', buttonText: 'Last opp' },
  },
  sv: {
    phone: { label: 'Mobilnummer' },
    email: { label: 'E-post' },
    firstName: { label: 'Förnamn' },
    lastName: { label: 'Efternamn' },
    nationalIdNumber: { label: 'Personnummer', description: 'ÅÅÅÅMMDD-XXXX' },
    birthDate: { label: 'Födelsedatum', hint: 'Datumväljare' },
    file: { label: 'Bilagor', buttonText: 'Ladda upp' },
  },
};
