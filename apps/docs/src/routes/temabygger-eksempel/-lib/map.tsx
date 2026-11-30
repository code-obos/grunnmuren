// A grid of blocks, with an opening for the square and a few gaps so it doesn't look like a chessboard
const BUILDINGS = Array.from({ length: 6 * 9 }, (_, index) => {
  const [row, column] = [Math.floor(index / 9), index % 9];
  const isGap = (column > 3 && column < 6 && row > 1 && row < 4) || (row * column) % 7 === 3;
  return isGap
    ? null
    : {
        key: index,
        x: 20 + column * 70 + (row % 2) * 14,
        y: 18 + row * 62,
        width: 46 + ((row + column) % 3) * 6,
      };
}).filter((building) => building !== null);

/**
 * A map of Vollebekk, drawn in the neutral role with the pin in the primary role, so it follows
 * the theme. An illustration, not to scale.
 */
export const VollebekkMap = () => (
  <figure
    className="kart m-0"
    aria-label="Kart over visningssenteret på Vollebekkveien 4G. Illustrasjon."
  >
    <svg
      viewBox="0 0 640 380"
      aria-hidden="true"
      className="bg-neutral-background-tinted block h-auto w-full rounded-lg"
    >
      <rect width="640" height="380" className="fill-neutral-background-tinted" />
      <path
        d="M0 300 C120 290 170 240 260 250 S420 330 640 300 V380 H0Z"
        className="fill-neutral-surface-hover"
      />
      <path
        d="M430 0 C410 60 440 120 400 190 S330 300 360 380"
        className="stroke-neutral-border-default/40 fill-none stroke-16 [stroke-linecap:round]"
      />
      {BUILDINGS.map(({ key, x, y, width }) => (
        <rect
          key={key}
          x={x}
          y={y}
          width={width}
          height="38"
          rx="2"
          className="fill-neutral-border-default/30"
        />
      ))}
      <g className="stroke-neutral-background-default fill-none">
        <path d="M-10 120 L650 40" className="k-draw stroke-18" />
        <path d="M-10 230 L650 200" className="k-draw stroke-9" />
        <path d="M150 -10 L190 390" className="k-draw stroke-9" />
        <path d="M330 -10 L300 390" className="k-draw stroke-9" />
        <path d="M520 -10 L560 390" className="k-draw stroke-9" />
      </g>
      <path
        d="M-10 170 C200 150 380 120 650 90"
        className="k-tbane stroke-neutral-base-default fill-none stroke-3 [stroke-dasharray:10_6]"
      />
      <g className="k-label fill-neutral-text-subtle text-[11px] tracking-[0.08em]">
        <text x="40" y="104" transform="rotate(-7 40 104)">
          TRONDHEIMSVEIEN
        </text>
        <text x="200" y="222" transform="rotate(-2.5 200 222)">
          Vollebekkveien
        </text>
        <text x="338" y="358" transform="rotate(-85 338 358)">
          Brobekkveien
        </text>
        <text x="60" y="345" className="tracking-[0.02em] italic">
          Lunden hageby
        </text>
      </g>
      <g className="k-stasjon fill-neutral-base-default text-xs font-medium">
        <circle cx="236" cy="144" r="8" />
        <text x="222" y="126">
          Vollebekk T
        </text>
      </g>
      <g transform="translate(318 218)">
        <circle r="22" className="k-puls fill-primary-base-default opacity-15" />
        <g className="k-nal">
          <path
            d="M0 0 C-3 -9 -15 -17 -15 -29 A15 15 0 1 1 15 -29 C15 -17 3 -9 0 0Z"
            className="fill-primary-base-default"
          />
          <circle cy="-29" r="5.5" className="fill-primary-base-contrast-default" />
        </g>
      </g>
    </svg>
    <figcaption className="description text-neutral-text-subtle mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1">
      Visningssenter · Vollebekkveien 4G <span>Illustrasjon, ikke i målestokk</span>
    </figcaption>
  </figure>
);
