import {
  Button,
  Description,
  UNSAFE_FileUpload as FileUpload,
  Label,
  Select,
  SelectItem,
  TextField,
} from '@obosbbl/grunnmuren-react';

import {
  FONT_FILE_TYPES,
  FONT_ROLE_LABELS,
  FONT_ROLES,
  type FontRole,
  missingWeights,
  WEIGHT_LABELS,
} from './fonts';
import type { ThemeBuilder } from './theme-state';

const ROLE_DESCRIPTIONS: Record<FontRole, string> = {
  text: 'Brødtekst, knapper, skjemaer og de minste overskriftene.',
  display: 'De store overskriftene, fra heading-xl til heading-s.',
};

const WEIGHT_OPTIONS = [
  ...Object.entries(WEIGHT_LABELS).map(([weight, label]) => ({
    id: weight,
    label: `${weight} ${label}`,
  })),
  { id: 'variable', label: 'Variabel, alle vekter' },
];

const FontRoleSettings = ({ builder, role }: { builder: ThemeBuilder; role: FontRole }) => {
  const font = builder.fonts[role];
  const familyFiles = builder.familyFiles(role);
  const missing = font ? missingWeights(role, familyFiles) : [];
  // Two files for the same weight and style in one family: the last @font-face wins
  const clashes = [
    ...new Set(
      familyFiles
        .filter((one, index) =>
          familyFiles.some(
            (other, otherIndex) =>
              otherIndex < index && other.weight === one.weight && other.italic === one.italic,
          ),
        )
        .map(({ weight, italic }) => `${weight}${italic ? ' kursiv' : ''}`),
    ),
  ];

  return (
    <section className="grid gap-4">
      <div className="grid gap-1">
        <h3 className="heading-xs">{FONT_ROLE_LABELS[role]}</h3>
        <p className="description">{ROLE_DESCRIPTIONS[role]}</p>
      </div>
      <FileUpload
        files={builder.fontFiles[role]}
        onChange={(files) => builder.setFontFiles(role, files)}
        acceptedFileTypes={FONT_FILE_TYPES}
        allowsMultiple
      >
        <Label>Fontfiler</Label>
        <Description>woff2, woff, ttf eller otf, én fil per vekt.</Description>
        <Button variant="secondary">Velg filer</Button>
      </FileUpload>

      {font && (
        <>
          <TextField
            label="Navn på fonten"
            description="Det appen kaller fonten. Gjettet fra filnavnet."
            value={builder.fontFamilies[role] ?? font.family}
            onChange={(family) => builder.setFontFamily(role, family)}
          />
          <ul className="grid gap-4">
            {font.files.map(({ file, weight, italic }) => (
              <li key={`${file.name}:${file.lastModified}`}>
                <Select
                  label={file.name}
                  description={italic ? 'Kursiv' : undefined}
                  selectedKey={String(weight)}
                  onSelectionChange={(key) =>
                    builder.setFontWeight(file, key === 'variable' ? 'variable' : Number(key))
                  }
                >
                  {WEIGHT_OPTIONS.map(({ id, label }) => (
                    <SelectItem key={id} id={id}>
                      {label}
                    </SelectItem>
                  ))}
                </Select>
              </li>
            ))}
          </ul>
          {missing.length > 0 && (
            <p className="description text-warning-text-default">
              Mangler {missing.map((weight) => `${weight} ${WEIGHT_LABELS[weight]}`).join(' og ')}.
              Da bruker nettleseren den nærmeste vekten den har, eller lager en falsk fet.
            </p>
          )}
          {clashes.length > 0 && (
            <p className="description text-warning-text-default">
              {font.family} har flere filer med vekt {clashes.join(' og ')}, også fra den andre
              fonten om de heter det samme. Bare den siste brukes.
            </p>
          )}
        </>
      )}
    </section>
  );
};

/** The Font tab: a text and a display font, each from the files you pick */
export const FontSettings = ({ builder }: { builder: ThemeBuilder }) => (
  <>
    <p className="description">
      Filene blir i nettleseren din og lastes ikke opp noe sted. De er borte når du lukker siden.
    </p>
    {FONT_ROLES.map((role) => (
      <FontRoleSettings key={role} builder={builder} role={role} />
    ))}
  </>
);
