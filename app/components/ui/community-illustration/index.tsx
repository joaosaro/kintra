import { useId } from "react";

import { getCategory } from "~/lib/organizations/fixtures";

import * as styles from "./community-illustration.css";

import type { CSSProperties } from "react";
import type { CategoryKey } from "~/lib/organizations/types";

const WIDTH = 1200;
const HEIGHT = 400;
const GROUND = 352;

// Lisbon-ish row of houses: [width, wall height, pitched roof].
const HOUSES: [number, number, boolean][] = [
  [86, 70, true],
  [64, 104, false],
  [96, 62, true],
  [72, 92, true],
  [110, 56, false],
  [68, 84, true],
  [90, 112, false],
  [76, 66, true],
  [104, 88, true],
  [62, 58, false],
  [92, 98, true],
  [80, 72, false],
  [70, 90, true],
  [100, 64, true],
];

// People gathered around the middle, so narrow crops keep the whole group.
const PEOPLE: [number, number][] = [
  [-188, 0.86],
  [-124, 1.06],
  [-60, 0.8],
  [4, 1.14],
  [68, 0.92],
  [130, 1.04],
  [190, 0.84],
];

const FILLS = [styles.ink, styles.text, styles.accent, styles.overlap, styles.deep];

function hash(value: string) {
  let result = 0;

  for (const char of value) {
    result = (result * 31 + char.charCodeAt(0)) >>> 0;
  }

  return result;
}

function rooftopsPath() {
  let x = -20;
  let path = "";
  let index = 0;

  while (x < WIDTH + 20) {
    const [width, height, pitched] = HOUSES[index % HOUSES.length];
    const top = GROUND - height;
    path += `M${x} ${GROUND}V${top}`;
    path += pitched
      ? `L${x + width / 2} ${top - width * 0.32}L${x + width} ${top}`
      : `H${x + width}`;
    path += `V${GROUND}Z`;
    x += width + 6;
    index += 1;
  }

  return path;
}

function windowRects() {
  const rects: { x: number; y: number }[] = [];
  let x = -20;
  let index = 0;

  while (x < WIDTH + 20) {
    const [width, height] = HOUSES[index % HOUSES.length];

    for (let y = GROUND - height + 16; y < GROUND - 26; y += 28) {
      for (let wx = x + 14; wx < x + width - 22; wx += 26) {
        rects.push({ x: wx, y });
      }
    }

    x += width + 6;
    index += 1;
  }

  return rects;
}

// Festival bunting along a sagging string (quadratic curve).
function buntingFlags() {
  const [x0, y0, cx, cy, x1, y1] = [140, 64, 600, 168, 1060, 64];
  const count = 17;

  return Array.from({ length: count }, (_, index) => {
    const t = (index + 0.5) / count;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;

    return `M${x - 13} ${y}L${x + 13} ${y}L${x} ${y + 30}Z`;
  });
}

const ROOFTOPS = rooftopsPath();
const WINDOWS = windowRects();
const FLAGS = buntingFlags();

function personPath(centerX: number, scale: number) {
  const radius = 28 * scale;
  const shoulders = GROUND - 70 * scale + radius;

  return `M${centerX - radius} ${GROUND + 2}V${shoulders}A${radius} ${radius} 0 0 1 ${centerX + radius} ${shoulders}V${GROUND + 2}Z`;
}

/**
 * Fallback artwork for organizations without a photo: neighbours gathered
 * under festival bunting in front of a row of houses, over the brand's two
 * overlapping circles (common ground). Tinted by category, and `seed` (e.g.
 * the slug) varies the colours so neighbouring profiles do not look identical.
 */
export function CommunityIllustration({
  category,
  seed = "",
}: {
  category: CategoryKey;
  seed?: string;
}) {
  const color = getCategory(category);
  const clipId = `ci-${useId().replace(/:/g, "")}`;
  const offset = hash(seed);
  const center = WIDTH / 2 + ((offset % 5) - 2) * 6;

  return (
    <svg
      className={styles.root}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      style={{ "--ci-tone": color.tone, "--ci-text": color.text } as CSSProperties}
    >
      <clipPath id={clipId}>
        <circle cx="500" cy="168" r="172" />
      </clipPath>
      <rect className={styles.sky} width={WIDTH} height={HEIGHT} />
      <circle className={styles.groundCircle} cx="500" cy="168" r="172" />
      <circle className={styles.accentCircle} cx="742" cy="206" r="124" />
      <circle
        className={styles.commonGround}
        cx="742"
        cy="206"
        r="124"
        clipPath={`url(#${clipId})`}
      />
      <path className={styles.rooftops} d={ROOFTOPS} />
      {WINDOWS.map(({ x, y }) => (
        <rect
          className={styles.windows}
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="9"
          height="13"
          rx="2"
        />
      ))}
      <rect className={styles.ground} y={GROUND} width={WIDTH} height={HEIGHT - GROUND} />
      <path className={styles.string} d="M140 64Q600 168 1060 64" />
      {FLAGS.map((d, index) => (
        <path className={FILLS[(index + offset) % FILLS.length]} d={d} key={d} />
      ))}
      {PEOPLE.map(([dx, scale], index) => {
        const x = center + dx;
        const fill = FILLS[(index + offset) % FILLS.length];

        return (
          <g className={fill} key={dx}>
            <path d={personPath(x, scale)} />
            <circle cx={x} cy={GROUND - 70 * scale - 22 * scale} r={17 * scale} />
          </g>
        );
      })}
    </svg>
  );
}
