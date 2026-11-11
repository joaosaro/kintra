import { useId } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

/**
 * Colour explorations — Storybook only. Nothing here touches the app, the brand
 * components, or theme.css.ts.
 *
 * Round 2: the first round skewed entirely warm/terracotta (five oranges). This
 * round is deliberately hue-diverse and orange-free — a neutral Hinge-style
 * monochrome plus genuinely different directions (green, blue, violet, berry).
 * Each is shown on the mark, the wordmark, and a mini UI in context.
 */

const BRAND = '"Jost", "Futura", "Avenir Next", Inter, system-ui, sans-serif';
const UI = 'Inter, "Avenir Next", system-ui, sans-serif';

type Palette = {
  id: string;
  name: string;
  note: string;
  paper: string;
  surface: string;
  ink: string;
  line: string;
  accent: string;
  accentStrong: string;
  onAccent: string;
  secondary: string;
  secondarySoft: string;
  /** Mark's second circle + overlap; default to accent / accentStrong. */
  mark2?: string;
  markOv?: string;
};

const palettes: Palette[] = [
  {
    id: "current",
    name: "Current — Ink + Coral",
    note: "The baseline you have now. Here only for comparison.",
    paper: "#FDFDFC",
    surface: "#FFFFFF",
    ink: "#181818",
    line: "rgba(24,24,24,.12)",
    accent: "#F0533C",
    accentStrong: "#C23D2A",
    onAccent: "#FFFFFF",
    secondary: "#6B6B6B",
    secondarySoft: "#EFEFEC",
  },
  {
    id: "mono",
    name: "Mono (Hinge)",
    note: "Neutral and editorial: warm cream, near-black, no colour. The mark carries a tonal grey.",
    paper: "#F5F1E9",
    surface: "#FCFAF4",
    ink: "#1A1917",
    line: "rgba(26,25,23,.12)",
    accent: "#1A1917",
    accentStrong: "#000000",
    onAccent: "#F5F1E9",
    secondary: "#8C847A",
    secondarySoft: "#EAE4D9",
    mark2: "#BBB1A4",
    markOv: "#1A1917",
  },
  {
    id: "forest",
    name: "Forest",
    note: "Civic green: deep green-black and emerald on a soft green-white, with a mustard second.",
    paper: "#F1F2EC",
    surface: "#FBFCF7",
    ink: "#19231C",
    line: "rgba(25,35,28,.13)",
    accent: "#2F6B45",
    accentStrong: "#214F33",
    onAccent: "#F6FAF4",
    secondary: "#9A8A3E",
    secondarySoft: "#ECEBD8",
  },
  {
    id: "cobalt",
    name: "Cobalt",
    note: "Trust and clarity: deep navy with a confident cobalt accent on cool paper, teal second.",
    paper: "#EFF2F7",
    surface: "#FAFBFD",
    ink: "#14203A",
    line: "rgba(20,32,58,.14)",
    accent: "#2D5FD0",
    accentStrong: "#1F48A6",
    onAccent: "#FAFBFD",
    secondary: "#3E8E8A",
    secondarySoft: "#DCEDEC",
  },
  {
    id: "plum",
    name: "Plum",
    note: "Cultural and warm-cool: deep aubergine with a violet accent, a dusty-rose second.",
    paper: "#F4F0F3",
    surface: "#FCFAFC",
    ink: "#241A2A",
    line: "rgba(36,26,42,.14)",
    accent: "#7A3B86",
    accentStrong: "#5E2A6A",
    onAccent: "#FCFAFC",
    secondary: "#A96A86",
    secondarySoft: "#F0E4EB",
  },
  {
    id: "berry",
    name: "Berry",
    note: "Energetic and modern: berry-black with a raspberry accent, an indigo second.",
    paper: "#F7F0F2",
    surface: "#FEFBFC",
    ink: "#2A1A20",
    line: "rgba(42,26,32,.14)",
    accent: "#C23A63",
    accentStrong: "#9E2A4E",
    onAccent: "#FEFBFC",
    secondary: "#3E6DA3",
    secondarySoft: "#DCE4F1",
  },
];

function Mark({ size, p }: { size: number; p: Palette }) {
  const raw = useId().replace(/:/g, "");
  const second = p.mark2 ?? p.accent;
  const over = p.markOv ?? p.accentStrong;

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="kintrae">
      <defs>
        <clipPath id={`m${raw}`}>
          <circle cx="23" cy="31" r="16.5" />
        </clipPath>
      </defs>
      <g transform="translate(32 32) scale(1.08) translate(-30.5 -31)">
        <circle cx="23" cy="31" r="16.5" style={{ fill: p.ink }} />
        <circle cx="43" cy="35" r="11.5" style={{ fill: second }} />
        <circle cx="43" cy="35" r="11.5" style={{ fill: over }} clipPath={`url(#m${raw})`} />
      </g>
    </svg>
  );
}

function Wordmark({ size, p }: { size: number; p: Palette }) {
  return (
    <span
      style={{
        fontFamily: BRAND,
        fontWeight: 600,
        fontSize: size,
        letterSpacing: "-0.02em",
        color: p.ink,
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      kintra
      <span style={{ color: p.accent, marginLeft: -size * 0.16 }}>e</span>
    </span>
  );
}

function Swatches({ p }: { p: Palette }) {
  const items: [string, string][] = [
    ["ink", p.ink],
    ["accent", p.accent],
    ["second", p.secondary],
    ["paper", p.paper],
  ];

  return (
    <div style={{ display: "flex", gap: 8 }}>
      {items.map(([label, hex]) => (
        <div key={label} style={{ display: "grid", gap: 4, justifyItems: "center" }}>
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: hex,
              border: `1px solid ${p.line}`,
            }}
          />
          <code
            style={{
              fontFamily: "ui-monospace, monospace",
              fontSize: 9,
              color: p.ink,
              opacity: 0.55,
            }}
          >
            {label}
          </code>
        </div>
      ))}
    </div>
  );
}

/** A small in-context sample so the palette is judged in use, not as swatches. */
function MiniUI({ p }: { p: Palette }) {
  return (
    <div
      style={{
        border: `1px solid ${p.line}`,
        borderRadius: 14,
        overflow: "hidden",
        background: p.surface,
        fontFamily: UI,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 14px",
          borderBottom: `1px solid ${p.line}`,
        }}
      >
        <Wordmark size={19} p={p} />
        <span
          style={{
            background: p.accent,
            color: p.onAccent,
            padding: "7px 13px",
            borderRadius: 999,
            fontSize: 12.5,
            fontWeight: 650,
          }}
        >
          Adicionar
        </span>
      </div>

      <div style={{ padding: 14, display: "grid", gap: 10 }}>
        <div style={{ display: "flex", gap: 11, alignItems: "flex-start" }}>
          <span
            style={{
              flex: "0 0 auto",
              display: "grid",
              placeItems: "center",
              width: 40,
              height: 40,
              borderRadius: 10,
              background: p.paper,
              border: `1px solid ${p.line}`,
            }}
          >
            <Mark size={24} p={p} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: p.ink }}>
              Cozinha Popular da Mouraria
            </div>
            <div style={{ fontSize: 12.5, color: p.ink, opacity: 0.62, marginTop: 2 }}>
              Mouraria · Lisboa
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span
            style={{
              background: p.secondarySoft,
              color: p.secondary,
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 650,
            }}
          >
            Cultura
          </span>
          <span
            style={{
              border: `1px solid ${p.line}`,
              color: p.ink,
              opacity: 0.8,
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 600,
            }}
          >
            Aberto a novos membros
          </span>
          <span style={{ marginLeft: "auto", color: p.accent, fontSize: 13, fontWeight: 650 }}>
            Ver comunidade →
          </span>
        </div>
      </div>
    </div>
  );
}

function PaletteCard({ p }: { p: Palette }) {
  return (
    <article
      style={{
        background: p.paper,
        border: `1px solid ${p.line}`,
        borderRadius: 20,
        overflow: "hidden",
        fontFamily: UI,
      }}
    >
      <div style={{ padding: "18px 20px 0" }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 750, color: p.ink }}>{p.name}</h3>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: 12.5,
            lineHeight: 1.45,
            color: p.ink,
            opacity: 0.68,
          }}
        >
          {p.note}
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 20px" }}>
        <Mark size={62} p={p} />
        <Wordmark size={44} p={p} />
      </div>

      <div style={{ padding: "0 20px 18px", display: "grid", gap: 16 }}>
        <MiniUI p={p} />
        <Swatches p={p} />
      </div>
    </article>
  );
}

const meta = {
  title: "Brand/Color Explorations",
  parameters: {
    layout: "fullscreen",
    backgrounds: { default: "stage", values: [{ name: "stage", value: "#E7E5DF" }] },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Gallery: Story = {
  render: () => (
    <div style={{ padding: 36, fontFamily: UI, background: "#E7E5DF", minHeight: "100vh" }}>
      <div style={{ maxWidth: 820, marginBottom: 28 }}>
        <h1
          style={{
            margin: 0,
            fontSize: 25,
            fontWeight: 800,
            color: "#1b1b1b",
            letterSpacing: "-0.02em",
          }}
        >
          kintrae — colour explorations (round 2)
        </h1>
        <p
          style={{
            margin: "10px 0 0",
            fontSize: 14.5,
            lineHeight: 1.55,
            color: "#1b1b1b",
            opacity: 0.72,
          }}
        >
          No orange this time. A neutral, Hinge-style <strong>Mono</strong> option, plus four
          genuinely different hues — <strong>Forest</strong> (green), <strong>Cobalt</strong>{" "}
          (blue),
          <strong> Plum</strong> (violet) and <strong>Berry</strong> (pink). Judge them by the mini
          UI.
          <strong> Storybook only — the app is untouched.</strong>
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
          gap: 20,
          alignItems: "start",
        }}
      >
        {palettes.map((p) => (
          <PaletteCard key={p.id} p={p} />
        ))}
      </div>
    </div>
  ),
};
