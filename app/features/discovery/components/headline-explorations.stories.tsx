import { useEffect, useState } from "react";

import "@fontsource/caveat/latin-700.css";

import { title } from "./discovery-hero.css";
import * as styles from "./headline-explorations.css";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { palette } from "~/styles/theme.css";

/**
 * Rotating-headline highlight explorations — Storybook only. Ways to draw the
 * eye to the rotating word in "Communities near you", next to the plain
 * version the app ships today. The words are listed here because Storybook
 * has no i18n provider.
 */

type Language = "en" | "pt";
type Variant = "current" | "letters" | "tones" | "pencil";

const words: Record<Language, string[]> = {
  en: ["Associations", "Collectives", "Cooperatives", "Mutual aid", "Communities"],
  pt: ["Associações", "Coletivos", "Cooperativas", "Entreajuda", "Comunidades"],
};

const suffixes: Record<Language, string> = { en: "near you", pt: "perto de si" };

const variantLabels: Record<Variant, string> = {
  current: "Current · Plain slide",
  letters: "3 · Letters dropping in",
  tones: "4 · A colour per word",
  pencil: "5 · Coloured pencil, a colour per word",
};

// One tone per word, ending on the brand coral for "Communities".
const tones = [palette.accent, palette.info, palette.positive, palette.warning, palette.accent];

const slotClassNames: Record<Variant, string> = {
  current: styles.slot,
  letters: styles.slot,
  tones: styles.slot,
  pencil: styles.slot,
};

const stepMs = 2200;
const loopPauseMs = 3000;

type HeadlineExplorationProps = {
  variant: Variant;
  language: Language;
  loop: boolean;
};

function HeadlineExploration({ variant, language, loop }: HeadlineExplorationProps) {
  const list = words[language];
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const isLast = index === list.length - 1;
  const current = list[index] ?? "";

  useEffect(() => {
    if (isLast && !loop) {
      return;
    }

    const timeout = window.setTimeout(
      () => setIndex(isLast ? 0 : index + 1),
      isLast ? loopPauseMs : stepMs,
    );

    return () => window.clearTimeout(timeout);
  }, [index, isLast, loop]);

  return (
    <div className={styles.exploration}>
      <span className={styles.label}>{variantLabels[variant]}</span>
      <h1 className={title}>
        <span
          className={slotClassNames[variant]}
          style={{
            color: variant === "tones" ? tones[index] : undefined,
          }}
        >
          {list.map((ghostWord) => (
            <span aria-hidden="true" className={styles.ghost} key={ghostWord}>
              {ghostWord}
            </span>
          ))}
          {variant === "letters" ? (
            <span className={styles.cell} key={`${run}-${index}`}>
              {Array.from(current).map((character, position) => (
                <span
                  className={styles.letter}
                  // Letters repeat, so position is the only stable identity.
                  // eslint-disable-next-line react/no-array-index-key
                  key={position}
                  style={{ animationDelay: `${position * 35}ms` }}
                >
                  {character}
                </span>
              ))}
            </span>
          ) : variant === "pencil" ? (
            <span
              className={styles.pencil}
              key={`${run}-${index}`}
              style={{ backgroundColor: tones[index] }}
            >
              {current}
            </span>
          ) : (
            <span className={styles.word} key={`${run}-${index}`}>
              {current}
            </span>
          )}
        </span>{" "}
        <span style={{ whiteSpace: "nowrap" }}>{suffixes[language]}</span>
      </h1>
      <button
        className={styles.replay}
        onClick={() => {
          setIndex(0);
          setRun(run + 1);
        }}
        type="button"
      >
        Replay
      </button>
    </div>
  );
}

const meta = {
  title: "Explorations/Rotating Headline",
  component: HeadlineExploration,
  args: { variant: "pencil", language: "en", loop: true },
  argTypes: {
    variant: { control: "inline-radio", options: Object.keys(variantLabels) },
    language: { control: "inline-radio", options: ["en", "pt"] },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof HeadlineExploration>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Compare: Story = {
  argTypes: { variant: { table: { disable: true } } },
  render: ({ language, loop }) => (
    <div className={styles.stack}>
      {(Object.keys(variantLabels) as Variant[]).map((variant) => (
        <HeadlineExploration key={variant} language={language} loop={loop} variant={variant} />
      ))}
    </div>
  ),
};

export const Current: Story = { args: { variant: "current" } };

export const Letters: Story = { args: { variant: "letters" } };

export const Tones: Story = { args: { variant: "tones" } };

export const Pencil: Story = { args: { variant: "pencil" } };
