import { BrandMark } from "./brand-mark";
import { brandColors, brandFont } from "./brand-tokens";
import { Wordmark } from "./wordmark";

import type { Meta, StoryObj } from "@storybook/react-vite";

/**
 * kintrae — brand identity. This is the source of truth for the identity in the
 * design system: the canonical Wordmark and BrandMark components, tokens, and
 * usage. Presentation chrome below uses inline styles (consistent with other
 * design-system stories); the brand pieces themselves are the real components.
 */
const { ink, coral, overlap, coralDeep, paper, white } = brandColors;
const uiFont = 'Inter, "Avenir Next", system-ui, sans-serif';

const meta = {
  title: "Design System/Brand",
  parameters: {
    layout: "fullscreen",
    backgrounds: {
      default: "neutral",
      values: [
        { name: "neutral", value: "#FDFDFC" },
        { name: "white", value: "#FFFFFF" },
      ],
    },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj;

function Label({ children }: { children: string }) {
  return (
    <code style={{ fontFamily: "ui-monospace, monospace", fontSize: 11, color: ink, opacity: 0.5 }}>
      {children}
    </code>
  );
}

function SectionTitle({ children, num }: { children: string; num: string }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 12, margin: "0 0 18px" }}>
      <span style={{ fontFamily: brandFont, fontWeight: 600, fontSize: 15, color: coral }}>
        {num}
      </span>
      <h2 style={{ margin: 0, fontFamily: uiFont, fontSize: 18, fontWeight: 700, color: ink }}>
        {children}
      </h2>
    </div>
  );
}

function Card({
  children,
  bg = white,
  pad = "32px 36px",
}: {
  children: React.ReactNode;
  bg?: string;
  pad?: string;
}) {
  return (
    <div
      style={{
        background: bg,
        border: "1px solid rgba(17,24,39,0.1)",
        borderRadius: 18,
        padding: pad,
      }}
    >
      {children}
    </div>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <section style={{ marginBottom: 40 }}>{children}</section>;
}

function Tile({
  size,
  bg,
  fg,
  accent,
  ov,
}: {
  size: number;
  bg: string;
  fg: string;
  accent: string;
  ov: string;
}) {
  return (
    <span
      style={{
        display: "grid",
        placeItems: "center",
        width: size,
        height: size,
        borderRadius: size * 0.22,
        background: bg,
        border: bg === white ? "1px solid rgba(17,24,39,0.1)" : "none",
      }}
    >
      <BrandMark size={size * 0.62} fg={fg} accent={accent} overlap={ov} />
    </span>
  );
}

function Swatch({ name, hex, note }: { name: string; hex: string; note: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <span
        style={{
          height: 64,
          borderRadius: 12,
          background: hex,
          border: "1px solid rgba(17,24,39,0.12)",
        }}
      />
      <div>
        <div style={{ fontFamily: uiFont, fontSize: 13, fontWeight: 650, color: ink }}>{name}</div>
        <Label>{hex}</Label>
        <div style={{ fontFamily: uiFont, fontSize: 12, color: ink, opacity: 0.6, marginTop: 2 }}>
          {note}
        </div>
      </div>
    </div>
  );
}

export const Brand: Story = {
  render: () => (
    <div
      style={{
        padding: "48px 44px 64px",
        fontFamily: uiFont,
        background: paper,
        minHeight: "100vh",
      }}
    >
      {/* Masthead */}
      <div style={{ maxWidth: 820, marginBottom: 44 }}>
        <Wordmark size={34} />
        <h1
          style={{
            margin: "20px 0 0",
            fontFamily: brandFont,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: ink,
          }}
        >
          Brand identity
        </h1>
        <p
          style={{
            margin: "12px 0 0",
            fontSize: 15.5,
            lineHeight: 1.55,
            color: ink,
            opacity: 0.72,
          }}
        >
          A bilingual directory for discovering local civic communities, associations and
          initiatives in Lisbon. The identity is built on one idea — <strong>common ground</strong>:
          two communities overlapping. It lives in the name itself, where the final coral <em>e</em>{" "}
          overlaps the <em>a</em>, and abstracts into the mark.
        </p>
      </div>

      {/* 01 — Primary lockup */}
      <Section>
        <SectionTitle num="01">Primary lockup</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <Card pad="56px 40px">
            <Wordmark size={76} />
          </Card>
          <Card bg={ink} pad="56px 40px">
            <Wordmark size={76} tone="inverse" />
          </Card>
        </div>
      </Section>

      {/* 02 — The mark */}
      <Section>
        <SectionTitle num="02">The mark</SectionTitle>
        <Card>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 44, flexWrap: "wrap" }}>
            <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
              <BrandMark size={96} />
              <Label>primary</Label>
            </div>
            <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
              <Tile size={88} bg={white} fg={ink} accent={coral} ov={overlap} />
              <Label>app icon · light</Label>
            </div>
            <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
              <Tile size={88} bg={ink} fg={paper} accent={coral} ov={coralDeep} />
              <Label>app icon · ink</Label>
            </div>
            <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
              <BrandMark size={32} />
              <Label>32px</Label>
            </div>
            <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
              <BrandMark size={16} />
              <Label>16px favicon</Label>
            </div>
          </div>
        </Card>
      </Section>

      {/* 03 — Colour */}
      <Section>
        <SectionTitle num="03">Colour</SectionTitle>
        <Card>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 20 }}>
            <Swatch name="Ink" hex="#181818" note="Text, letters, primary" />
            <Swatch name="Coral" hex="#F0533C" note="Accent — community" />
            <Swatch name="Overlap" hex="#5A241A" note="Intersection only" />
            <Swatch name="Paper" hex="#FDFDFC" note="Page background" />
            <Swatch name="White" hex="#FFFFFF" note="Surfaces, cards" />
          </div>
        </Card>
      </Section>

      {/* 04 — Typography */}
      <Section>
        <SectionTitle num="04">Typography</SectionTitle>
        <Card>
          <div
            style={{
              fontFamily: brandFont,
              fontWeight: 600,
              fontSize: 44,
              letterSpacing: "-0.01em",
              color: ink,
              lineHeight: 1.1,
            }}
          >
            ABCDEFGHIJKLM
            <br />
            abcdefghijklm
            <br />
            0123456789
          </div>
          <div style={{ marginTop: 22, display: "flex", gap: 40, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontFamily: uiFont, fontSize: 13, fontWeight: 650, color: ink }}>
                Jost
              </div>
              <div
                style={{
                  fontFamily: uiFont,
                  fontSize: 12.5,
                  color: ink,
                  opacity: 0.6,
                  maxWidth: 360,
                  marginTop: 4,
                }}
              >
                Open-source (OFL) geometric sans — the production face to self-host. Futura is the
                local macOS preview proxy.
              </div>
            </div>
            <div>
              <div style={{ fontFamily: uiFont, fontSize: 13, fontWeight: 650, color: ink }}>
                Wordmark spec
              </div>
              <div
                style={{
                  fontFamily: uiFont,
                  fontSize: 12.5,
                  color: ink,
                  opacity: 0.6,
                  maxWidth: 360,
                  marginTop: 4,
                }}
              >
                Lowercase, weight 600, tracking −0.02em. The coral <em>e</em> overlaps the{" "}
                <em>a</em> by 0.16em. Plain <em>i</em>.
              </div>
            </div>
          </div>
        </Card>
      </Section>

      {/* 05 — Clear space & minimum size */}
      <Section>
        <SectionTitle num="05">Clear space &amp; minimum size</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 18 }}>
          <Card>
            <div
              style={{
                display: "inline-block",
                padding: 28,
                border: "1px dashed rgba(240,83,60,0.5)",
                borderRadius: 10,
              }}
            >
              <Wordmark size={48} />
            </div>
            <div style={{ marginTop: 14, fontSize: 12.5, color: ink, opacity: 0.6 }}>
              Keep clear space of at least the cap height on every side.
            </div>
          </Card>
          <Card>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 28 }}>
              <div style={{ display: "grid", gap: 10, justifyItems: "start" }}>
                <Wordmark size={16} />
                <Label>wordmark · 16px min</Label>
              </div>
              <div style={{ display: "grid", gap: 10, justifyItems: "center" }}>
                <BrandMark size={16} />
                <Label>mark · 16px min</Label>
              </div>
            </div>
          </Card>
        </div>
      </Section>

      {/* 06 — In context */}
      <Section>
        <SectionTitle num="06">In context</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
          <Card pad="0">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "18px 24px",
                borderBottom: "1px solid rgba(17,24,39,0.08)",
              }}
            >
              <Wordmark size={24} />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  fontSize: 13.5,
                  color: ink,
                }}
              >
                <span style={{ opacity: 0.7 }}>Descobrir</span>
                <span style={{ opacity: 0.7 }}>Sobre</span>
                <span
                  style={{
                    background: coral,
                    color: white,
                    padding: "8px 14px",
                    borderRadius: 999,
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  Adicionar
                </span>
              </div>
            </div>
            <div style={{ padding: "26px 24px", color: ink, opacity: 0.45, fontSize: 13 }}>
              Site header
            </div>
          </Card>

          <Card>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: paper,
                border: "1px solid rgba(17,24,39,0.12)",
                borderRadius: "10px 10px 0 0",
                padding: "9px 14px",
                maxWidth: 220,
              }}
            >
              <BrandMark size={16} />
              <span style={{ fontSize: 13, color: ink, whiteSpace: "nowrap" }}>
                kintrae — Lisboa
              </span>
            </div>
            <div style={{ marginTop: 14, fontSize: 12.5, color: ink, opacity: 0.6 }}>
              Favicon in a browser tab.
            </div>
          </Card>
        </div>
      </Section>

      {/* 07 — Rationale */}
      <Section>
        <SectionTitle num="07">Why it works</SectionTitle>
        <Card>
          <ul
            style={{
              margin: 0,
              paddingLeft: 20,
              fontSize: 14,
              lineHeight: 1.7,
              color: ink,
              opacity: 0.8,
            }}
          >
            <li>
              <strong>One idea, honestly placed.</strong> Common ground lives in the name — the
              overlapping a/e — not as a bolt-on gimmick. The mark is its abstraction.
            </li>
            <li>
              <strong>Clear over busy.</strong> Near-white canvas, ink type, a single coral accent.
              Replaces the old four-colour palette.
            </li>
            <li>
              <strong>Distinct, geometric voice.</strong> Jost/Futura&apos;s circular forms rhyme
              with the overlapping-circles mark.
            </li>
            <li>
              <strong>Scales.</strong> Wordmark and mark hold from a hero down to a 16px favicon.
            </li>
          </ul>
        </Card>
      </Section>
    </div>
  ),
};
