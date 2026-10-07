import { useId } from "react";

import { vars } from "~/styles/theme.css";

export type BrandMarkProps = {
  size?: number;
  /** The larger community circle. */
  fg?: string;
  /** The smaller community circle. */
  accent?: string;
  /** The intersection where they overlap. */
  overlap?: string;
  title?: string;
};

/**
 * The kintrae mark — two communities overlapping (common ground). Unequal
 * circles so it reads as intentional, not a symmetric twin-circle logo. Holds
 * from a hero down to a 16px favicon.
 */
export function BrandMark({
  size = 64,
  fg = vars.color.ink,
  accent = vars.color.accent,
  overlap = vars.color.overlap,
  title = "kintrae",
}: BrandMarkProps) {
  const clipId = `cg-${useId().replace(/:/g, "")}`;

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title}>
      <clipPath id={clipId}>
        <circle cx="23" cy="31" r="16.5" />
      </clipPath>
      <circle cx="23" cy="31" r="16.5" style={{ fill: fg }} />
      <circle cx="43" cy="35" r="11.5" style={{ fill: accent }} />
      <circle cx="43" cy="35" r="11.5" style={{ fill: overlap }} clipPath={`url(#${clipId})`} />
    </svg>
  );
}
