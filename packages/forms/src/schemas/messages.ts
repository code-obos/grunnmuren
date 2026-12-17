import type { Locale } from '../locale';

function joinList(items: string[], conjunction: string) {
  return items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} ${conjunction} ${items.at(-1)}`;
}

export type SchemaMessages = {
  mobileNumber: { required: string; invalid: string };
  email: {
    required: string;
    invalid: string;
    tooLong: string;
    specialCharacters: string;
    plusSign: string;
  };
  memberNumber: { required: string; invalid: string };
  phonePrefix: { required: string; tooLong: string };
  file: {
    invalidType: (extensions: string[]) => string;
    tooLarge: (maxSizeInMB: number) => string;
    tooMany: (maxFiles: number) => string;
  };
  nationalIdNumber: { required: string; invalid: string; invalidWithDNumber: string };
  requiredText: { required: string; tooLong: (max: number) => string };
  birthDate: {
    required: string;
    invalid: string;
    inFuture: string;
    before1900: string;
    tooYoung: (minimumAge: number) => string;
  };
};

export const schemaMessages: Record<Locale, SchemaMessages> = {
  nb: {
    mobileNumber: {
      required: 'Du må fylle ut mobilnummer.',
      invalid: 'Du må fylle ut et gyldig mobilnummer.',
    },
    email: {
      required: 'Du må fylle ut e-post.',
      invalid: 'Du må fylle ut en gyldig e-post.',
      tooLong: 'E-posten er for lang. Maks lengde er 102 tegn.',
      specialCharacters: 'E-postadressen kan ikke inneholde spesialtegn, Æ, Ø eller Å.',
      plusSign: "E-postadressen kan ikke inneholde '+'.",
    },
    memberNumber: {
      required: 'Du må fylle ut medlemsnummer.',
      invalid: 'Du må fylle ut et gyldig medlemsnummer.',
    },
    phonePrefix: {
      required: 'Du må fylle ut landskode for mobil.',
      tooLong: 'Landskoden for mobil er for lang. Maks lengde er 10 tegn.',
    },
    file: {
      invalidType: (extensions) => `Kun ${joinList(extensions, 'og')} er tillatt`,
      tooLarge: (maxSizeInMB) => `Maksimal filstørrelse per fil er ${maxSizeInMB}MB`,
      tooMany: (maxFiles) => `Du kan ikke laste opp mer enn ${maxFiles} filer`,
    },
    nationalIdNumber: {
      required: 'Du må fylle ut fødsels- og personnummer.',
      invalid: 'Du må fylle ut et gyldig fødsels- og personnummer.',
      invalidWithDNumber: 'Du må fylle ut et gyldig fødsels- og personnummer eller d-nummer.',
    },
    requiredText: {
      required: 'Du må fylle ut dette feltet.',
      tooLong: (max) => `Maks lengde er ${max} tegn.`,
    },
    birthDate: {
      required: 'Du må fylle ut en dato.',
      invalid: 'Du må fylle ut en gyldig dato.',
      inFuture: 'Du kan ikke velge en dato fram i tid.',
      before1900: 'Du kan ikke velge en dato før 1900.',
      tooYoung: (minimumAge) => `Du må være minst ${minimumAge} år.`,
    },
  },
  sv: {
    mobileNumber: {
      required: 'Du måste fylla i mobilnummer.',
      invalid: 'Du måste fylla i ett giltigt mobilnummer.',
    },
    email: {
      required: 'Du måste fylla i din e-post.',
      invalid: 'Du måste ange en giltig e-postadress.',
      tooLong: 'E-postadressen är för lång. Max längd är 102 tecken.',
      specialCharacters: 'E-postadressen får inte innehålla specialtecken, Å, Ä eller Ö.',
      plusSign: 'E-postadressen får inte innehålla "+".',
    },
    memberNumber: {
      required: 'Du måste fylla i medlemsnummer.',
      invalid: 'Du måste fylla i ett giltigt medlemsnummer.',
    },
    phonePrefix: {
      required: 'Du måste fylla i landskoden för mobil.',
      tooLong: 'Landskoden för mobil är för lång. Max längd är 10 tecken.',
    },
    file: {
      invalidType: (extensions) => `Endast ${joinList(extensions, 'och')} är tillåtna`,
      tooLarge: (maxSizeInMB) => `Maximal filstorlek är ${maxSizeInMB}MB`,
      tooMany: (maxFiles) => `Du kan inte ladda upp fler än ${maxFiles} filer`,
    },
    nationalIdNumber: {
      required: 'Du måste fylla i personnummer.',
      invalid: 'Du måste fylla i ett giltigt personnummer.',
      invalidWithDNumber: 'Du måste fylla i ett giltigt personnummer.',
    },
    requiredText: {
      required: 'Du måste fylla i det här fältet.',
      tooLong: (max) => `Max ${max} tecken.`,
    },
    birthDate: {
      required: 'Du måste fylla i ett datum.',
      invalid: 'Du måste ange ett giltigt datum.',
      inFuture: 'Du kan inte välja ett datum i framtiden.',
      before1900: 'Du kan inte välja ett datum före 1900.',
      tooYoung: (minimumAge) => `Du måste vara minst ${minimumAge} år.`,
    },
  },
};
