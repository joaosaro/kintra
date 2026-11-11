import { createContext, useContext, useId } from "react";

import { mockOrganizations } from "../fixtures/mock-organizations";

import type { Meta, StoryObj } from "@storybook/react-vite";
import type { OrganizationSummary } from "~/lib/organizations/types";

/**
 * Landing concept — Storybook only. A small hero that says what Kintrae is, a
 * prominent search, then a hybrid list + a wide inset map (rounded, sticky).
 * Parameterised by palette so it can be viewed in the current (coral) and the
 * sober Cobalt direction. Nothing here is wired into the app.
 */

const BRAND = '"Jost", "Futura", "Avenir Next", Inter, system-ui, sans-serif';
const UI = 'Inter, "Avenir Next", system-ui, sans-serif';

type Palette = {
  ink: string;
  muted: string;
  paper: string;
  surface: string;
  soft: string;
  line: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  overlap: string;
  map: string;
  onAccent: string;
};

const coral: Palette = {
  ink: "#181818",
  muted: "#6B6B6B",
  paper: "#FDFDFC",
  surface: "#FFFFFF",
  soft: "#F2F0EB",
  line: "rgba(24,24,24,0.12)",
  accent: "#F0533C",
  accentStrong: "#C23D2A",
  accentSoft: "#FDECE8",
  overlap: "#5A241A",
  map: "#ECE8E1",
  onAccent: "#FFFFFF",
};

const cobalt: Palette = {
  ink: "#1C2A42",
  muted: "#6B7589",
  paper: "#F3F5F8",
  surface: "#FFFFFF",
  soft: "#E8ECF2",
  line: "rgba(28,42,66,0.13)",
  accent: "#3C5E92",
  accentStrong: "#2C476E",
  accentSoft: "#E6EBF3",
  overlap: "#17233A",
  map: "#DBE2EA",
  onAccent: "#FFFFFF",
};

const PaletteContext = createContext<Palette>(cobalt);
const useC = () => useContext(PaletteContext);

function Mark({ size }: { size: number }) {
  const c = useC();
  const raw = useId().replace(/:/g, "");

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <clipPath id={`lm${raw}`}>
          <circle cx="23" cy="31" r="16.5" />
        </clipPath>
      </defs>
      <g transform="translate(32 32) scale(1.08) translate(-30.5 -31)">
        <circle cx="23" cy="31" r="16.5" style={{ fill: c.ink }} />
        <circle cx="43" cy="35" r="11.5" style={{ fill: c.accent }} />
        <circle cx="43" cy="35" r="11.5" style={{ fill: c.overlap }} clipPath={`url(#lm${raw})`} />
      </g>
    </svg>
  );
}

function Wordmark({ size }: { size: number }) {
  const c = useC();

  return (
    <span
      style={{
        fontFamily: BRAND,
        fontWeight: 600,
        fontSize: size,
        letterSpacing: "-0.02em",
        color: c.ink,
        lineHeight: 1,
      }}
    >
      kintra
      <span style={{ color: c.accent, marginLeft: -size * 0.16 }}>e</span>
    </span>
  );
}

function Pin({ size, strong }: { size: number; strong?: boolean }) {
  const c = useC();

  return (
    <svg width={size} height={size} viewBox="0 0 32 40" aria-hidden="true">
      <path
        d="M16 1C8 1 2 7 2 15c0 9 14 22 14 22s14-13 14-22C30 7 24 1 16 1Z"
        fill={strong ? c.accentStrong : c.accent}
      />
      <circle cx="16" cy="15" r="5.5" fill="#fff" />
    </svg>
  );
}

const categories = ["Cultura", "Alimentação", "Ambiente", "Mobilidade", "Educação"];

function typeLabel(org: OrganizationSummary) {
  const kind =
    org.organizationType === "initiative"
      ? "Iniciativa"
      : org.organizationType === "umbrella_organization"
        ? "Comunidade"
        : "Espaço comunitário";

  return `${kind} · ${org.neighborhood}`;
}

function Pill({ children }: { children: string }) {
  const c = useC();

  return (
    <span
      style={{
        padding: "8px 15px",
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 500,
        background: c.surface,
        color: c.ink,
        border: `1px solid ${c.line}`,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function Tag({ children, soft }: { children: string; soft?: boolean }) {
  const c = useC();

  return (
    <span
      style={{
        padding: "4px 11px",
        borderRadius: 999,
        fontSize: 11.5,
        fontWeight: soft ? 650 : 600,
        background: soft ? c.accentSoft : "transparent",
        color: soft ? c.accent : c.muted,
        border: soft ? "none" : `1px solid ${c.line}`,
      }}
    >
      {children}
    </span>
  );
}

function Card({ org }: { org: OrganizationSummary }) {
  const c = useC();

  return (
    <article
      style={{
        display: "flex",
        gap: 14,
        padding: 18,
        background: c.surface,
        border: `1px solid ${c.line}`,
        borderRadius: 14,
      }}
    >
      <span
        style={{
          flex: "0 0 auto",
          display: "grid",
          placeItems: "center",
          width: 52,
          height: 52,
          borderRadius: 13,
          background: c.soft,
        }}
      >
        <Mark size={30} />
      </span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: 15.5, fontWeight: 700, color: c.ink }}>{org.name}</div>
        <div style={{ fontSize: 12.5, color: c.muted, marginTop: 2 }}>{typeLabel(org)}</div>
        <div
          style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, flexWrap: "wrap" }}
        >
          <Tag soft>{org.categories[0] ?? "Comunidade"}</Tag>
          <Tag>Aberto a novos membros</Tag>
        </div>
        <div style={{ marginTop: 10, color: c.accent, fontSize: 12.5, fontWeight: 650 }}>
          Ver comunidade →
        </div>
      </div>
    </article>
  );
}

const pinSpots: Array<{ top: string; left: string; size: number; strong?: boolean }> = [
  { top: "16%", left: "22%", size: 38, strong: true },
  { top: "12%", left: "58%", size: 30 },
  { top: "36%", left: "44%", size: 34 },
  { top: "40%", left: "72%", size: 30 },
  { top: "62%", left: "30%", size: 30 },
  { top: "68%", left: "66%", size: 28 },
];

function MapPane() {
  const c = useC();

  return (
    <div
      style={{
        position: "sticky",
        top: 88,
        height: "calc(100vh - 120px)",
        minHeight: 560,
        borderRadius: 16,
        border: `1px solid ${c.line}`,
        background: c.map,
        backgroundImage: `linear-gradient(${c.line} 1px, transparent 1px), linear-gradient(90deg, ${c.line} 1px, transparent 1px)`,
        backgroundSize: "54px 54px",
        overflow: "hidden",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          padding: "7px 14px",
          borderRadius: 999,
          background: c.surface,
          border: `1px solid ${c.line}`,
          fontSize: 12.5,
          color: c.ink,
          fontWeight: 600,
        }}
      >
        Mapa · Lisboa
      </span>
      {pinSpots.map((s) => (
        <span key={`${s.top}-${s.left}`} style={{ position: "absolute", top: s.top, left: s.left }}>
          <Pin size={s.size} strong={s.strong} />
        </span>
      ))}
    </div>
  );
}

function SearchBar() {
  const c = useC();

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        width: "min(620px, 92%)",
        margin: "0 auto",
        background: c.surface,
        border: `1px solid ${c.line}`,
        borderRadius: 999,
        padding: "7px 8px 7px 20px",
        boxShadow: `0 10px 30px ${c.line}`,
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        aria-hidden="true"
        style={{ flex: "0 0 auto" }}
      >
        <circle cx="11" cy="11" r="7" fill="none" stroke={c.muted} strokeWidth="2" />
        <line x1="16.5" y1="16.5" x2="21" y2="21" stroke={c.muted} strokeWidth="2" />
      </svg>
      <span style={{ flex: 1, marginLeft: 10, fontSize: 14.5, color: c.muted }}>
        Procurar por nome ou interesse
      </span>
      <span style={{ width: 1, height: 28, background: c.line, margin: "0 14px" }} />
      <Pin size={18} />
      <span style={{ fontSize: 14.5, color: c.ink, marginLeft: 6, marginRight: 12 }}>Lisboa</span>
      <span
        style={{
          background: c.accent,
          color: c.onAccent,
          fontSize: 14,
          fontWeight: 650,
          padding: "11px 22px",
          borderRadius: 999,
        }}
      >
        Procurar
      </span>
    </div>
  );
}

function LandingConcept({ palette }: { palette: Palette }) {
  return (
    <PaletteContext.Provider value={palette}>
      <div
        style={{
          fontFamily: UI,
          background: palette.paper,
          color: palette.ink,
          minHeight: "100vh",
        }}
      >
        {/* header */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 32px",
            height: 64,
            background: `color-mix(in srgb, ${palette.surface} 92%, transparent)`,
            backdropFilter: "blur(14px)",
            borderBottom: `1px solid ${palette.line}`,
          }}
        >
          <Wordmark size={25} />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              fontSize: 13.5,
              color: palette.muted,
            }}
          >
            <span>Descobrir</span>
            <span>Sobre</span>
            <span
              style={{
                background: palette.accent,
                color: palette.onAccent,
                fontWeight: 650,
                padding: "9px 16px",
                borderRadius: 999,
              }}
            >
              Adicionar
            </span>
          </div>
        </header>

        {/* hero */}
        <section style={{ textAlign: "center", padding: "46px 24px 34px" }}>
          <h1
            style={{
              fontFamily: BRAND,
              fontWeight: 700,
              fontSize: 34,
              letterSpacing: "-0.02em",
              color: palette.ink,
              margin: 0,
            }}
          >
            Comunidades e iniciativas perto de si
          </h1>
          <p
            style={{
              fontSize: 15.5,
              color: palette.muted,
              margin: "10px auto 0",
              maxWidth: 620,
              lineHeight: 1.5,
            }}
          >
            Associações, cooperativas, coletivos e espaços comunitários — revistos e no mapa.
          </p>
          <div style={{ marginTop: 26 }}>
            <SearchBar />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 10,
              marginTop: 20,
              flexWrap: "wrap",
            }}
          >
            {categories.map((cat) => (
              <Pill key={cat}>{cat}</Pill>
            ))}
          </div>
        </section>

        {/* discovery */}
        <section style={{ borderTop: `1px solid ${palette.line}`, padding: "22px 32px 40px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 18,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: BRAND,
                fontWeight: 700,
                fontSize: 18,
                color: palette.ink,
              }}
            >
              128 comunidades em Lisboa
            </h2>
            <div
              style={{
                display: "flex",
                gap: 4,
                background: palette.soft,
                padding: 4,
                borderRadius: 999,
              }}
            >
              {["Lista", "Mapa", "Ambos"].map((v) => (
                <span
                  key={v}
                  style={{
                    padding: "7px 15px",
                    borderRadius: 999,
                    fontSize: 12.5,
                    fontWeight: v === "Ambos" ? 650 : 500,
                    background: v === "Ambos" ? palette.accent : "transparent",
                    color: v === "Ambos" ? palette.onAccent : palette.muted,
                  }}
                >
                  {v}
                </span>
              ))}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(360px, 0.78fr) minmax(0, 1.22fr)",
              gap: 24,
              alignItems: "start",
            }}
          >
            <div style={{ display: "grid", gap: 16 }}>
              {mockOrganizations.map((org) => (
                <Card key={org.id} org={org} />
              ))}
            </div>
            <MapPane />
          </div>
        </section>
      </div>
    </PaletteContext.Provider>
  );
}

const meta = {
  title: "Layout/Landing Concept",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const CurrentPalette: Story = {
  parameters: {
    backgrounds: { default: "paper", values: [{ name: "paper", value: coral.paper }] },
  },
  render: () => <LandingConcept palette={coral} />,
};

export const SoberCobalt: Story = {
  parameters: {
    backgrounds: { default: "paper", values: [{ name: "paper", value: cobalt.paper }] },
  },
  render: () => <LandingConcept palette={cobalt} />,
};
