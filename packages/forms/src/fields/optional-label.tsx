'use client';
import type { ReactNode } from 'react';

import { fieldTranslations } from '../translations';
import { useFormsLocale } from '../use-forms-locale';

function OptionalSuffix() {
  const locale = useFormsLocale();
  return <span className="font-normal">({fieldTranslations[locale].optional})</span>;
}

/**
 * Appends "(valgfritt)" to the label of fields that aren't required, so the user can tell them apart.
 * The suffix is part of the label, so screen readers read it as well.
 */
export function optionalLabel(label: ReactNode, isRequired: boolean | undefined): ReactNode {
  if (isRequired || label == null || label === false || label === '') {
    return label;
  }
  return (
    <>
      {label} <OptionalSuffix />
    </>
  );
}
