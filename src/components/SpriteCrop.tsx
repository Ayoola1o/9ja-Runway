import { SHEET_H, SHEET_W, type SpriteBox } from '../data/runway';

interface SpriteCropProps {
  sprite: SpriteBox;
  className?: string;
  label?: string;
}

export function SpriteCrop({ sprite, className, label }: SpriteCropProps) {
  const { sheet, x0, y0, x1, y1 } = sprite;
  const w = x1 - x0;
  const h = y1 - y0;
  const box = `${x0} ${y0} ${w} ${h}`;

  return (
    <svg
      viewBox={box}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      preserveAspectRatio="xMidYMid meet"
    >
      <svg x={x0} y={y0} width={w} height={h} viewBox={box}>
        <image href={sheet} width={SHEET_W} height={SHEET_H} />
      </svg>
    </svg>
  );
}
