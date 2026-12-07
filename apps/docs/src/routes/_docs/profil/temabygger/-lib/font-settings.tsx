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
  neededWeights,
  OBOS_WEIGHTS,
  WEIGHT_LABELS,
  WEIGHT_TOKENS,
  type WeightToken,
} from './fonts';
import type { ThemeBuilder } from './theme-state';

const ROLE_DESCRIPTIONS: Record<FontRole, string> = {
  text: 'Brødtekst, knapper, skjemaer og de minste overskriftene.',
  display: 'De store overskriftene, fra heading-xl til heading-s.',
};

const STEP_OPTIONS = Object.entries(WEIGHT_LABELS).map(([weight, label]) => ({
  id: weight,
  label: `${weight} ${label}`,
}));

const WEIGHT_OPTIONS = [...STEP_OPTIONS, { id: 'variable', label: 'Variabel, alle vekter' }];

const OBOS_FONT_NAMES: Record<FontRole, string> = {
  text: 'OBOS Text',
  display: 'OBOS Display',
};

const TOKEN_LABELS: Record<WeightToken, { label: string; description: string }> = {
  regular: { label: 'Regular', description: 'font-normal og brødtekst' },
  medium: {
    label: 'Medium',
    description: 'font-medium, fet tekst, knapper, ingress og de minste overskriftene',
  },
  semibold: { label: 'Semibold', description: 'font-semibold og de store overskriftene' },
  bold: { label: 'Bold', description: 'font-bold' },
};

const weightList = (weights: Array<number>) =>
  weights.map((weight) => `${weight} ${WEIGHT_LABELS[weight] ?? ''}`.trim()).join(' og ');

const FontRoleSettings = ({ builder, role }: { builder: ThemeBuilder; role: FontRole }) => {
  const font = builder.fonts[role];
  const familyFiles = builder.familyFiles(role);
  // Without files of its own the role uses OBOS Text or OBOS Display, which only have a few weights
  const missing = font
    ? missingWeights(role, familyFiles, builder.weights)
    : neededWeights(role, builder.weights).filter((weight) => !OBOS_WEIGHTS[role].includes(weight));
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

      {!font && missing.length > 0 && (
        <p className="description text-warning-text-default">
          {OBOS_FONT_NAMES[role]} har ikke {weightList(missing)}. Da bruker nettleseren den nærmeste
          vekten den har, eller lager en falsk fet.
        </p>
      )}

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
              Mangler {weightList(missing)}. Da bruker nettleseren den nærmeste vekten den har,
              eller lager en falsk fet.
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

/** What `font-normal`, `font-medium` and so on are in the theme, `--gm-font-weight-*` */
const WeightSettings = ({ builder }: { builder: ThemeBuilder }) => (
  <section className="grid gap-4">
    <div className="grid gap-1">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="heading-xs">Vekter</h3>
        {builder.hasChangedWeights && (
          <button
            type="button"
            className="focus-visible:outline-focus cursor-pointer text-sm underline underline-offset-2 hover:no-underline"
            onClick={builder.resetWeights}
          >
            Tilbakestill
          </button>
        )}
      </div>
      <p className="description">
        Hvor fet hver vekt er. Fonten må ha vekten, ellers blir den falsk.
      </p>
    </div>
    {WEIGHT_TOKENS.map((token) => (
      <Select
        key={token}
        label={TOKEN_LABELS[token].label}
        description={TOKEN_LABELS[token].description}
        selectedKey={String(builder.weights[token])}
        onSelectionChange={(key) => builder.setWeight(token, Number(key))}
      >
        {STEP_OPTIONS.map(({ id, label }) => (
          <SelectItem key={id} id={id}>
            {label}
          </SelectItem>
        ))}
      </Select>
    ))}
  </section>
);

/** The Font tab: a text and a display font, each from the files you pick, and the weights */
export const FontSettings = ({ builder }: { builder: ThemeBuilder }) => (
  <>
    <p className="description">
      Filene blir i nettleseren din og lastes ikke opp noe sted. De er borte når du lukker siden.
    </p>
    {FONT_ROLES.map((role) => (
      <FontRoleSettings key={role} builder={builder} role={role} />
    ))}
    <WeightSettings builder={builder} />
  </>
);
