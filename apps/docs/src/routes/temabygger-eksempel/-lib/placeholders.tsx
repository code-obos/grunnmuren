import { cx } from 'cva';

/*
 * Drawn placeholders for the pictures we don't have yet. They're drawn in the neutral role's
 * tokens instead of fixed greys, so they follow the theme like the rest of the page.
 */

const svgProps = {
  xmlns: 'http://www.w3.org/2000/svg',
  preserveAspectRatio: 'xMidYMid slice',
  'aria-hidden': true,
  className: 'block size-full',
} as const;

const BLOCKS = [
  [0.02, 0.26, 0.24, 'fill-neutral-border-default/35'],
  [0.22, 0.38, 0.16, 'fill-neutral-border-default/55'],
  [0.4, 0.2, 0.28, 'fill-neutral-border-default/25'],
  [0.66, 0.14, 0.34, 'fill-neutral-border-default/70'],
] as const;

/** Building facades against the sky, for the hero */
export const Facade = ({ seed = 1 }: { seed?: number }) => {
  const [w, h] = [1600, 900];
  return (
    <svg {...svgProps} viewBox={`0 0 ${w} ${h}`}>
      <rect width={w} height={h} className="fill-neutral-background-tinted" />
      {BLOCKS.map(([x, y, width, fill], block) => {
        const [X, Y, W] = [x * w, y * h, width * w];
        const H = h - Y;
        const columns = Math.max(3, Math.round(W / 46));
        const rows = Math.round(H / 52);
        return (
          <g key={block}>
            <rect x={X} y={Y} width={W} height={H} className={fill} />
            {Array.from({ length: rows * columns }, (_, index) => {
              const [row, column] = [Math.floor(index / columns), index % columns];
              if ((row * 7 + column * 3 + seed + block) % 5 === 0) {
                return null;
              }
              return (
                <rect
                  key={index}
                  x={X + 12 + (column * (W - 24)) / columns}
                  y={Y + 16 + row * 52}
                  width={(W - 24) / columns - 12}
                  height={30}
                  className="fill-neutral-background-default/55"
                />
              );
            })}
          </g>
        );
      })}
      <rect y={h * 0.86} width={w} height={h * 0.14} className="fill-neutral-border-strong/60" />
      {Array.from({ length: 9 }, (_, index) => (
        <circle
          key={index}
          cx={((index + 0.4) * w) / 9}
          cy={h * 0.86}
          r={h * 0.07}
          className="fill-neutral-border-default/70"
        />
      ))}
    </svg>
  );
};

/** A roof terrace or a park, for the stories */
export const Scene = ({ kind }: { kind: 'tak' | 'park' }) => {
  const [w, h] = [900, 600];
  return kind === 'tak' ? (
    <svg {...svgProps} viewBox={`0 0 ${w} ${h}`}>
      <rect width={w} height={h} className="fill-neutral-surface-hover" />
      <path
        d={`M0 ${h * 0.55} L${w * 0.2} ${h * 0.5} L${w * 0.45} ${h * 0.53} L${w * 0.7} ${h * 0.47} L${w} ${h * 0.52} V${h} H0Z`}
        className="fill-neutral-border-default/55"
      />
      <rect y={h * 0.66} width={w} height={h * 0.34} className="fill-neutral-border-default/70" />
      {[0.22, 0.4, 0.58].map((x) => (
        <circle
          key={x}
          cx={w * x}
          cy={h * 0.6}
          r={h * 0.06}
          className="fill-neutral-border-strong/60"
        />
      ))}
    </svg>
  ) : (
    <svg {...svgProps} viewBox={`0 0 ${w} ${h}`}>
      <rect width={w} height={h} className="fill-neutral-background-tinted" />
      <rect
        x={w * 0.55}
        y={h * 0.05}
        width={w * 0.45}
        height={h * 0.7}
        className="fill-neutral-border-default/55"
      />
      <circle cx={w * 0.25} cy={h * 0.42} r={h * 0.3} className="fill-neutral-border-default/35" />
      <rect
        x={w * 0.24}
        y={h * 0.6}
        width={w * 0.02}
        height={h * 0.25}
        className="fill-neutral-border-strong/60"
      />
      <rect y={h * 0.8} width={w} height={h * 0.2} className="fill-neutral-border-default/70" />
    </svg>
  );
};

/** A placeholder with a small label on top, so nobody takes it for the real picture */
export const Placeholder = ({
  children,
  label,
  className,
}: {
  children: React.ReactNode;
  label: string;
  className?: string;
}) => (
  <span className={cx('ph-wrap relative block h-full', className)}>
    {children}
    <span
      aria-hidden="true"
      className="bg-scrim text-neutral-base-contrast-default absolute top-1/2 left-1/2 -translate-1/2 rounded-full px-2.5 py-1 text-sm tracking-wide whitespace-nowrap"
    >
      {label}
    </span>
  </span>
);
