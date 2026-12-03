import type { Locale } from './use-locale';

type Translation = {
  [key in Locale]: string;
};

type Translations = {
  [x: string]: Translation;
};

const translations: Translations = {
  close: {
    nb: 'Lukk',
    sv: 'Stäng',
    en: 'Close',
  },
  pending: {
    nb: 'venter',
    sv: 'väntar',
    en: 'pending',
  },
  showMore: {
    nb: 'Les mer',
    sv: 'Läs mer',
    en: 'Read more',
  },
  showLess: {
    nb: 'Vis mindre',
    sv: 'Dölj',
    en: 'Show less',
  },
  previous: {
    nb: 'Forrige',
    sv: 'Föregående',
    en: 'Previous',
  },
  next: {
    nb: 'Neste',
    sv: 'Nästa',
    en: 'Next',
  },
  pagination: {
    nb: 'Paginering',
    sv: 'Paginering',
    en: 'Pagination',
  },
  previousPage: {
    nb: 'Forrige side',
    sv: 'Föregående sida',
    en: 'Previous page',
  },
  nextPage: {
    nb: 'Neste side',
    sv: 'Nästa sida',
    en: 'Next page',
  },
  carousel: {
    nb: 'Karusell',
    sv: 'Karusell',
    en: 'Carousel',
  },
  externalLink: {
    nb: '(ekstern lenke)',
    sv: '(extern länk)',
    en: '(external link)',
  },
  stepper: {
    nb: 'Steg',
    sv: 'Steg',
    en: 'Steps',
  },
  completed: {
    nb: 'Fullført',
    sv: 'Slutförd',
    en: 'Completed',
  },
  playAnimation: {
    nb: 'Spill av animasjon',
    sv: 'Spela upp animation',
    en: 'Play animation',
  },
  pauseAnimation: {
    nb: 'Pause animasjon',
    sv: 'Pausa animation',
    en: 'Pause animation',
  },
  optional: {
    nb: 'valgfritt',
    sv: 'valfritt',
    en: 'optional',
  },
};

export { translations, type Translation, type Translations };
