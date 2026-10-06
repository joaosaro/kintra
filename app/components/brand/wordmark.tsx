import * as styles from "./wordmark.css";

export type WordmarkProps = {
  /** Font size in px. Holds down to ~16px. */
  size?: number;
  /** `ink` on light surfaces, `inverse` on dark. The `e` stays coral in both. */
  tone?: "ink" | "inverse";
};

/**
 * The kintrae wordmark — lowercase geometric (Jost/Futura), with the coral `e`
 * overlapping the ink `a`: two communities finding common ground, intrinsic to
 * the name. Plain `i`.
 */
export function Wordmark({ size = 32, tone = "ink" }: WordmarkProps) {
  const toneClass = tone === "inverse" ? styles.toneInverse : styles.toneInk;

  return (
    <span className={`${styles.root} ${toneClass}`} style={{ fontSize: size }}>
      kintra<span className={styles.accent}>e</span>
    </span>
  );
}
