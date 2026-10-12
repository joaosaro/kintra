import { illustrationTones as tones, palette } from "~/styles/theme.css";

import * as styles from "./discovery-onboarding.css";

import type { ReactNode } from "react";

type DiscoveryOnboardingIllustrationProps = {
  step: number;
};

// Everyday association life in Lisbon and Coimbra, drawn as photo-like scenes
// with a layer of connection shapes on top.
export function DiscoveryOnboardingIllustration({ step }: DiscoveryOnboardingIllustrationProps) {
  if (step === 0) {
    return <LisbonAssemblyScene />;
  }

  if (step === 1) {
    return <CoimbraGardenScene />;
  }

  return <BikeWorkshopScene />;
}

type HairStyle =
  | "short"
  | "buzz"
  | "loose"
  | "ponytail"
  | "curly"
  | "curlyLong"
  | "topknot"
  | "afro";

type PersonProps = {
  x: number;
  y: number;
  size?: number;
  skin: string;
  shirt: string;
  hair: string;
  hairStyle: HairStyle;
  // Standing people have full legs, seated people bent ones. Without `legs`
  // the person is cut off by something in front of them.
  legs?: string;
  sitting?: boolean;
  beanie?: string;
  overalls?: string;
  stripes?: boolean;
  glasses?: boolean;
  beard?: boolean;
  children?: ReactNode;
};

const curlsTop = [
  [-9, -6],
  [-4, -10],
  [2, -11],
  [8, -7],
  [11, -1],
  [-11, 0],
] as const;

const curlsSide = [
  [-12, 7],
  [12, 7],
  [-13, 14],
  [13, 14],
  [-11, 20],
  [11, 20],
] as const;

// (x, y) is the centre of the head.
function Person({
  x,
  y,
  size = 1,
  skin,
  shirt,
  hair,
  hairStyle,
  legs,
  sitting = false,
  beanie,
  overalls,
  stripes = false,
  glasses = false,
  beard = false,
  children,
}: PersonProps) {
  const legColor = overalls ?? legs;
  const sidePart = "M-11.5 1C-12-8-5-12.5 1-12.5 8-12.5 12-7 11.5 1 9-5 3-8-3-6-6-5-9-2-11.5 1Z";

  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {legColor && !sitting ? <path d="M-12 50h10v44h-10ZM2 50h10v44H2Z" fill={legColor} /> : null}
      {legColor && sitting ? (
        <>
          <path d="M-13 50h11v26h-11ZM2 50h11v26H2Z" fill={legColor} />
          <path d="M-15 74h14v5h-14ZM1 74h14v5H1Z" fill={palette.ink} />
        </>
      ) : null}
      {hairStyle === "afro" ? <circle cy="-3" r="15" fill={hair} /> : null}
      {hairStyle === "loose" ? <path d="M-13 2a13 13 0 0 1 26 0v16h-26Z" fill={hair} /> : null}
      {hairStyle === "ponytail" ? (
        <path d="M6-9c11-2 16 9 14 24-3-6-7-11-13-14Z" fill={hair} />
      ) : null}
      <path d="M-17 54V28a17 17 0 0 1 34 0v26Z" fill={shirt} />
      {stripes ? (
        <path
          d="M-15 22h30M-17 30h34M-17 38h34M-17 46h34"
          stroke={palette.white}
          strokeWidth="2.5"
          opacity=".75"
        />
      ) : null}
      {overalls ? (
        <path
          d="M-10 32h20v22h-20ZM-10 33-12 15M10 33l2-18"
          fill={overalls}
          stroke={overalls}
          strokeWidth="3"
        />
      ) : null}
      <circle r="11" fill={skin} />
      {beard ? <path d="M-9 2c0 10 5 13 9 13s9-3 9-13c-3 4-15 4-18 0Z" fill={hair} /> : null}
      {hairStyle === "short" || hairStyle === "loose" || hairStyle === "ponytail" ? (
        <path d={sidePart} fill={hair} />
      ) : null}
      {hairStyle === "loose" ? (
        <path d="M6-6c8 3 10 13 9 27-1 6-4 10-8 11 2-10 2-22-4-31Z" fill={hair} />
      ) : null}
      {hairStyle === "buzz" ? (
        <path d="M-11-1a11 11 0 0 1 22 0c-5-3-17-3-22 0Z" fill={hair} opacity=".8" />
      ) : null}
      {hairStyle === "topknot" ? (
        <>
          <circle cy="-15" r="5.5" fill={hair} />
          <path d="M-11-1a11 11 0 0 1 22 0c-5-5-17-5-22 0Z" fill={hair} />
        </>
      ) : null}
      {hairStyle === "curly" || hairStyle === "curlyLong"
        ? curlsTop.map(([cx, cy]) => (
            <circle cx={cx} cy={cy} fill={hair} key={`${cx}-${cy}`} r="5.5" />
          ))
        : null}
      {hairStyle === "curlyLong"
        ? curlsSide.map(([cx, cy]) => (
            <circle cx={cx} cy={cy} fill={hair} key={`${cx}-${cy}`} r="5" />
          ))
        : null}
      {beanie ? (
        <>
          <path d="M-12-1c0-11 6-16 12-16s12 5 12 16Z" fill={beanie} />
          <rect x="-12.5" y="-5" width="25" height="6" rx="2" fill={beanie} />
          <rect x="-12.5" y="-5" width="25" height="6" rx="2" fill={palette.ink} opacity=".18" />
        </>
      ) : null}
      {glasses ? (
        <path
          d="M-8.2 2a3.6 3.6 0 1 0 7.2 0 3.6 3.6 0 1 0-7.2 0ZM1 2a3.6 3.6 0 1 0 7.2 0A3.6 3.6 0 1 0 1 2ZM-1 2h2"
          fill="none"
          stroke={palette.ink}
          strokeWidth="1.6"
        />
      ) : null}
      {children}
    </g>
  );
}

type Point = {
  x: number;
  y: number;
  size: number;
};

function headTop({ x, y, size }: Point) {
  return { x, y: y - 18 * size };
}

// A dashed line that hops from one person's head to the next.
function chainPath(people: readonly Point[]) {
  const tops = people.map(headTop);

  return tops.reduce((path, to, index) => {
    if (index === 0) {
      return path;
    }

    const from = tops[index - 1];

    return `${path}Q${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 26} ${to.x} ${to.y}`;
  }, `M${tops[0].x} ${tops[0].y}`);
}

function HeadRings({ people }: { people: readonly Point[] }) {
  return people.map(({ x, y, size }) => (
    <circle className={styles.overlayRing} cx={x} cy={y} key={`${x}-${y}`} r={18 * size} />
  ));
}

type BadgeProps = {
  x: number;
  y: number;
  icon: string;
};

function Badge({ x, y, icon }: BadgeProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={styles.overlayBadge}>
        <circle r="16" fill={palette.white} stroke={palette.accent} strokeWidth="2" />
        <path d={icon} fill={palette.accent} />
      </g>
    </g>
  );
}

const leafIcon = "M-7 7c0-9 6-14 14-14 0 9-5 14-14 14Z";
const heartIcon = "M0 7-7 0a4.2 4.2 0 0 1 7-5 4.2 4.2 0 0 1 7 5Z";
const chatIcon =
  "M-8-7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4h-5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z";

type SceneFrameProps = {
  id: string;
  children: ReactNode;
  overlay: ReactNode;
};

function SceneFrame({ id, children, overlay }: SceneFrameProps) {
  return (
    <svg className={styles.illustrationSvg} viewBox="0 0 520 400" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x="20" y="20" width="480" height="360" rx="28" />
        </clipPath>
        <radialGradient id={`${id}-vignette`} cx=".5" cy=".45" r=".75">
          <stop offset=".62" stopColor={palette.ink} stopOpacity="0" />
          <stop offset="1" stopColor={palette.ink} stopOpacity=".2" />
        </radialGradient>
        <pattern id={`${id}-tiles`} width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M7 2 12 7 7 12 2 7Z" fill={palette.info} opacity=".28" />
        </pattern>
        <pattern id={`${id}-tiles-warm`} width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M7 2 12 7 7 12 2 7Z" fill={palette.accent} opacity=".22" />
        </pattern>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        {children}
        <rect x="20" y="20" width="480" height="360" fill={`url(#${id}-vignette)`} />
        {overlay}
      </g>
      <rect
        x="20"
        y="20"
        width="480"
        height="360"
        rx="28"
        fill="none"
        stroke={palette.white}
        strokeWidth="8"
      />
    </svg>
  );
}

type WindowProps = {
  x: number;
  y: number;
  width?: number;
  height?: number;
};

function Window({ x, y, width = 36, height = 46 }: WindowProps) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx="3" fill={palette.white} />
      <rect
        x={x + 4}
        y={y + 4}
        width={width - 8}
        height={height - 8}
        rx="2"
        fill={palette.ink}
        opacity=".72"
      />
    </g>
  );
}

function Crate({ x, y, width = 42 }: { x: number; y: number; width?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height="30" rx="2" fill={palette.accentStrong} />
      <path
        d={`M${x} ${y + 10}h${width}M${x} ${y + 20}h${width}`}
        stroke={palette.overlap}
        strokeWidth="2"
        opacity=".45"
      />
    </g>
  );
}

const lisbonPeople = [
  { x: 88, y: 236, size: 1.02 },
  { x: 160, y: 276, size: 0.95 },
  { x: 232, y: 272, size: 0.95 },
  { x: 304, y: 236, size: 1.05 },
  { x: 374, y: 278, size: 0.92 },
  { x: 446, y: 234, size: 1.04 },
] as const;

// A neighbourhood assembly on the street outside a local association, people on
// crates and folding chairs, posters pasted on the walls.
function LisbonAssemblyScene() {
  const id = "onboarding-lisbon";

  return (
    <SceneFrame
      id={id}
      overlay={
        <>
          <path className={styles.overlayLink} d={chainPath(lisbonPeople)} />
          <path className={styles.overlayLink} d="M88 216Q260 120 446 215" opacity=".7" />
          <HeadRings people={lisbonPeople} />
          <Badge x={196} y={160} icon={chatIcon} />
        </>
      }
    >
      <rect x="20" y="20" width="480" height="360" fill={palette.accentSoft} />

      <rect x="20" y="52" width="150" height="270" fill={palette.paper} />
      <rect x="20" y="52" width="150" height="270" fill={`url(#${id}-tiles)`} />
      <rect x="20" y="52" width="150" height="8" fill={palette.ink} opacity=".08" />
      <Window x={44} y={84} />
      <Window x={110} y={84} />
      <Window x={44} y={162} />
      <Window x={110} y={162} />
      <rect x="104" y="208" width="48" height="4" fill={palette.ink} />
      <path d="M36 138h126" stroke={palette.muted} strokeWidth="1.5" />
      <rect x="50" y="138" width="12" height="16" fill={palette.accent} />
      <rect x="70" y="138" width="10" height="20" fill={palette.info} />
      <rect x="92" y="138" width="14" height="13" fill={palette.positive} />
      <rect x="126" y="138" width="11" height="17" fill={palette.white} />

      <rect x="170" y="92" width="160" height="230" fill={palette.soft} />
      <rect x="170" y="92" width="160" height="8" fill={palette.ink} opacity=".08" />
      <Window x={196} y={116} />
      <Window x={268} y={116} />
      <path d="M226 322v-62h48v62Z" fill={palette.overlap} />
      <path d="M212 236h76l-8 16h-60Z" fill={palette.accent} />
      <path
        d="M228 236h10l-2 16h-8ZM252 236h10l1 16h-9ZM276 236h8l-4 16h-6Z"
        fill={palette.white}
        opacity=".85"
      />
      <rect
        x="178"
        y="246"
        width="22"
        height="30"
        fill={palette.accent}
        opacity=".85"
        transform="rotate(-3 189 261)"
      />
      <rect x="182" y="282" width="18" height="24" fill={palette.white} />
      <rect
        x="292"
        y="250"
        width="24"
        height="30"
        fill={palette.positive}
        opacity=".7"
        transform="rotate(2 304 265)"
      />
      <rect x="296" y="284" width="20" height="22" fill={palette.info} opacity=".7" />

      <rect x="330" y="40" width="170" height="282" fill={palette.paper} />
      <rect x="330" y="40" width="170" height="282" fill={`url(#${id}-tiles-warm)`} />
      <rect x="330" y="40" width="170" height="8" fill={palette.ink} opacity=".08" />
      <Window x={352} y={72} width={38} height={48} />
      <Window x={420} y={72} width={38} height={48} />
      <Window x={352} y={146} width={38} height={48} />
      <Window x={420} y={146} width={38} height={48} />
      <rect x="346" y="198" width="124" height="4" fill={palette.ink} />
      <rect x="356" y="186" width="12" height="12" fill={palette.accentStrong} />
      <circle cx="362" cy="182" r="8" fill={palette.positive} />
      <rect x="436" y="186" width="12" height="12" fill={palette.accentStrong} />
      <circle cx="442" cy="181" r="9" fill={palette.positive} />

      <path
        d="M20 76 60 86l40 10 40 6 40 2 40-4 40-8 40-14 30-12"
        fill="none"
        stroke={palette.muted}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M53 86h14l-7 13Z M133 102h14l-7 13Z M213 100h14l-7 13Z M293 78h14l-7 13Z"
        fill={palette.accent}
      />
      <path d="M93 96h14l-7 13Z M173 104h14l-7 13Z M253 92h14l-7 13Z" fill={palette.info} />

      <rect x="20" y="322" width="480" height="58" fill={palette.paper} />
      <path
        d="M20 340q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0M20 362q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0"
        fill="none"
        stroke={palette.lineStrong}
        strokeWidth="2"
      />

      <Crate x={139} y={322} />
      <path d="M214 352 250 322M250 352l-36-30" stroke={palette.muted} strokeWidth="3" />
      <rect x="211" y="318" width="42" height="5" rx="2" fill={palette.muted} />
      <Crate x={353} y={322} />
      <rect x="262" y="336" width="16" height="18" rx="2" fill={palette.overlap} opacity=".7" />
      <circle cx="270" cy="330" r="10" fill={palette.positive} />
      <path
        d="M410 334a22 22 0 1 0 .1 0ZM478 334a22 22 0 1 0 .1 0Z"
        fill="none"
        stroke={palette.ink}
        strokeWidth="3"
      />
      <path
        d="M410 334l26-28h30l12 28M436 306l10 28h-36M446 334l20-28M430 298h12M466 306l-3-10h10"
        fill="none"
        stroke={palette.accent}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.5"
      />

      <Person
        x={88}
        y={236}
        size={1.02}
        skin={tones.skin.fair}
        shirt={palette.warning}
        hair={tones.hair.blonde}
        hairStyle="ponytail"
        legs={palette.ink}
      >
        <path d="M13 28 22 50" stroke={palette.ink} strokeWidth="2" />
        <rect
          x="14"
          y="46"
          width="16"
          height="18"
          rx="2"
          fill={palette.paper}
          stroke={palette.ink}
          strokeWidth="1.5"
        />
      </Person>
      <Person
        x={160}
        y={276}
        size={0.95}
        skin={tones.skin.brown}
        shirt={palette.positive}
        hair={tones.hair.black}
        hairStyle="curlyLong"
        legs={palette.ink}
        sitting
      />
      <Person
        x={232}
        y={272}
        size={0.95}
        skin={tones.skin.light}
        shirt={palette.info}
        hair={tones.hair.brown}
        hairStyle="loose"
        legs={palette.ink}
        sitting
        glasses
      />
      <Person
        x={304}
        y={236}
        size={1.05}
        skin={tones.skin.lightMedium}
        shirt={palette.accent}
        hair={tones.hair.darkBrown}
        hairStyle="short"
        overalls={palette.info}
        beard
      >
        <rect
          x="-30"
          y="26"
          width="18"
          height="22"
          rx="1"
          fill={palette.white}
          transform="rotate(-6 -21 37)"
        />
      </Person>
      <Person
        x={374}
        y={278}
        size={0.92}
        skin={tones.skin.porcelain}
        shirt={palette.ink}
        hair={tones.hair.darkBlonde}
        hairStyle="topknot"
        legs={palette.info}
        sitting
        stripes
      />
      <Person
        x={446}
        y={234}
        size={1.04}
        skin={tones.skin.deep}
        shirt={palette.muted}
        hair={tones.hair.black}
        hairStyle="short"
        legs={palette.ink}
        beanie={palette.accent}
      />
    </SceneFrame>
  );
}

const coimbraHouses = [
  [268, 92, 40, 34],
  [304, 80, 46, 40],
  [346, 66, 38, 40],
  [380, 58, 50, 44],
  [426, 50, 40, 40],
  [462, 44, 40, 48],
  [300, 118, 52, 30],
  [350, 104, 46, 34],
  [398, 96, 50, 34],
  [446, 90, 54, 36],
] as const;

const plantRow = Array.from({ length: 17 }, (_, index) => 36 + index * 28);

// A community vegetable garden on the terraces below Coimbra's hillside houses.
function CoimbraGardenScene() {
  const id = "onboarding-coimbra";

  return (
    <SceneFrame
      id={id}
      overlay={
        <>
          <path className={styles.overlayLink} d="M146 254Q210 184 284 214Q350 170 426 214" />
          <circle className={styles.overlayRing} cx="112" cy="306" r="48" />
          <circle className={styles.overlayRing} cx="244" cy="264" r="50" />
          <ellipse className={styles.overlayRing} cx="382" cy="274" rx="62" ry="56" />
          <Badge x={146} y={254} icon={leafIcon} />
          <Badge x={284} y={214} icon={heartIcon} />
          <Badge x={426} y={214} icon={chatIcon} />
        </>
      }
    >
      <rect x="20" y="20" width="480" height="360" fill={palette.soft} />
      <path d="M20 150c100-20 180-30 260-58s150-42 220-48v336H20Z" fill={palette.positiveSoft} />
      <ellipse cx="236" cy="112" rx="7" ry="22" fill={palette.positive} />
      <ellipse cx="252" cy="104" rx="6" ry="20" fill={palette.positive} opacity=".8" />
      {coimbraHouses.map(([x, y, width, height]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={width} height={height} fill={palette.white} />
          <path
            d={`M${x - 3} ${y}L${x + width / 2} ${y - 12}L${x + width + 3} ${y}Z`}
            fill={palette.accentStrong}
          />
          <rect
            x={x + width / 2 - 4}
            y={y + height / 3}
            width="8"
            height="10"
            fill={palette.ink}
            opacity=".7"
          />
        </g>
      ))}

      <path d="M20 190c140-14 300-22 480-40v230H20Z" fill={palette.positive} opacity=".28" />
      <path d="M20 190c140-14 300-22 480-40" fill="none" stroke={palette.paper} strokeWidth="4" />
      <path d="M20 250c160-10 310-18 480-28v158H20Z" fill={palette.positive} opacity=".4" />
      <path d="M20 250c160-10 310-18 480-28" fill="none" stroke={palette.paper} strokeWidth="4" />
      <path d="M20 312c160-8 320-12 480-18v86H20Z" fill={palette.overlap} opacity=".3" />
      <path d="M20 312c160-8 320-12 480-18" fill="none" stroke={palette.paper} strokeWidth="4" />
      {plantRow.map((x, index) => (
        <circle
          cx={x}
          cy={204 - (x - 20) * 0.06}
          fill={index % 3 === 1 ? palette.accent : palette.positive}
          key={`row-1-${x}`}
          r="6"
        />
      ))}
      {plantRow.map((x) => (
        <path
          d={`M${x + 10} ${264 - (x - 20) * 0.045}l-6-11m6 11 6-11m-6 11v-13`}
          fill="none"
          key={`row-2-${x}`}
          stroke={palette.positive}
          strokeLinecap="round"
          strokeWidth="3"
        />
      ))}
      <rect x="430" y="196" width="58" height="46" fill={palette.info} opacity=".85" />
      <path d="M424 198 459 182l35 16Z" fill={palette.ink} opacity=".75" />
      <rect x="452" y="214" width="14" height="28" fill={palette.paper} opacity=".7" />
      <rect x="408" y="218" width="18" height="24" rx="3" fill={palette.ink} />

      <Person
        x={110}
        y={286}
        size={0.95}
        skin={tones.skin.fair}
        shirt={palette.info}
        hair={tones.hair.blonde}
        hairStyle="loose"
        stripes
      >
        <path d="M-16 48h38v12h-38Z" fill={palette.ink} />
        <path d="M14 34 32 50" stroke={palette.info} strokeLinecap="round" strokeWidth="7" />
        <path
          d="M34 62c0-8 4-12 10-14-1 7-4 12-10 14Zm0 0c0-7-3-11-9-12 1 6 4 10 9 12Z"
          fill={palette.positive}
        />
      </Person>
      <Person
        x={236}
        y={232}
        size={1.02}
        skin={tones.skin.medium}
        shirt={palette.accent}
        hair={tones.hair.black}
        hairStyle="curlyLong"
        overalls={palette.positive}
      >
        <path d="M14 30 24 44" stroke={palette.accent} strokeLinecap="round" strokeWidth="7" />
        <rect x="18" y="40" width="22" height="16" rx="3" fill={palette.info} />
        <path d="M38 44 54 34" stroke={palette.info} strokeLinecap="round" strokeWidth="4" />
        <circle cx="58" cy="42" r="2" fill={palette.info} />
        <circle cx="62" cy="50" r="2" fill={palette.info} />
      </Person>
      <Person
        x={360}
        y={232}
        size={1.04}
        skin={tones.skin.light}
        shirt={palette.ink}
        hair={tones.hair.auburn}
        hairStyle="short"
        legs={palette.info}
        beanie={palette.warning}
        beard
      >
        <circle cx="-12" cy="28" r="6" fill={palette.positive} />
        <circle cx="0" cy="26" r="6" fill={palette.accent} />
        <circle cx="12" cy="28" r="6" fill={palette.positive} />
        <rect x="-20" y="30" width="40" height="20" rx="2" fill={palette.accentStrong} />
      </Person>
      <Person
        x={410}
        y={268}
        size={0.68}
        skin={tones.skin.lightMedium}
        shirt={palette.positive}
        hair={tones.hair.brown}
        hairStyle="curly"
        legs={palette.ink}
      />
    </SceneFrame>
  );
}

const workshopPeople = [
  { x: 96, y: 150, size: 0.95 },
  { x: 176, y: 244, size: 1.02 },
  { x: 262, y: 232, size: 1 },
  { x: 444, y: 268, size: 0.95 },
] as const;

const workshopBulbs = [68, 140, 212, 284, 356, 428] as const;

// A community bike workshop sharing a room with a mural being painted.
function BikeWorkshopScene() {
  const id = "onboarding-workshop";

  return (
    <SceneFrame
      id={id}
      overlay={
        <>
          <path className={styles.overlayLink} d={chainPath(workshopPeople)} />
          <HeadRings people={workshopPeople} />
          <Badge x={352} y={184} icon={heartIcon} />
        </>
      }
    >
      <defs>
        <clipPath id={`${id}-mural`}>
          <path d="M20 30h214l-8 30 10 40-12 46 10 50-8 54H20Z" />
        </clipPath>
      </defs>
      <rect x="20" y="20" width="480" height="360" fill={palette.paper} />
      <g clipPath={`url(#${id}-mural)`}>
        <rect x="20" y="20" width="230" height="240" fill={palette.accentSoft} />
        <circle cx="130" cy="120" r="74" fill={palette.accent} opacity=".85" />
        <path d="M20 210c60-34 120 14 230-22v72H20Z" fill={palette.info} opacity=".75" />
        <path d="M40 180c10-40 50-60 90-50-14 34-50 56-90 50Z" fill={palette.positive} />
        <circle cx="200" cy="70" r="18" fill={palette.warning} opacity=".7" />
      </g>
      <rect x="20" y="256" width="480" height="90" fill={palette.soft} />
      <rect x="20" y="256" width="480" height="90" fill={`url(#${id}-tiles)`} />
      <rect x="20" y="252" width="480" height="5" fill={palette.info} opacity=".4" />
      <rect x="20" y="346" width="480" height="34" fill={palette.soft} />
      <rect x="20" y="346" width="480" height="3" fill={palette.ink} opacity=".08" />

      <rect x="318" y="60" width="164" height="112" rx="6" fill={palette.warning} opacity=".28" />
      <circle cx="326" cy="68" r="3" fill={palette.ink} opacity=".5" />
      <circle cx="420" cy="96" r="3" fill={palette.ink} opacity=".5" />
      <circle cx="446" cy="68" r="3" fill={palette.ink} opacity=".5" />
      <path
        d="M352 72a26 26 0 1 0 .1 0ZM420 104a22 22 0 1 0 .1 0Z"
        fill="none"
        stroke={palette.ink}
        strokeWidth="4"
      />
      <circle cx="352" cy="98" r="4" fill={palette.ink} />
      <circle cx="420" cy="126" r="4" fill={palette.ink} />
      <path
        d="M462 72a7 7 0 0 1 8 10l-2 2 12 52a4 4 0 0 1-8 2l-12-52-3 0a7 7 0 0 1-4-11l4 4 4-1 1-4Z"
        fill={palette.muted}
      />

      <path
        d="M20 40q240 40 480 0"
        fill="none"
        stroke={palette.ink}
        strokeWidth="1.5"
        opacity=".5"
      />
      {workshopBulbs.map((x) => (
        <circle
          cx={x}
          cy={46 + 80 * ((x - 20) / 480) * (1 - (x - 20) / 480)}
          fill={palette.accentSoft}
          key={x}
          r="5"
          stroke={palette.accent}
          strokeWidth="2"
        />
      ))}

      <path
        d="M62 346 80 150M110 346l4-196M66 300h42M70 260h40M74 220h38M78 180h36"
        fill="none"
        stroke={palette.muted}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <rect x="120" y="330" width="22" height="16" rx="2" fill={palette.accent} />
      <rect x="116" y="326" width="30" height="5" rx="2" fill={palette.ink} opacity=".6" />

      <path
        d="M342 268v78M326 346h32"
        stroke={palette.muted}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <path
        d="M300 300a30 30 0 1 0 .1 0ZM384 300a30 30 0 1 0 .1 0Z"
        fill="none"
        stroke={palette.ink}
        strokeWidth="4"
      />
      <path
        d="M300 300l34-38h38l12 38M334 262l12 38h-46M346 300l26-38M328 252h14M372 262l-4-12h12"
        fill="none"
        stroke={palette.positive}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4.5"
      />
      <path
        d="M428 316h32M432 316l-4 30M456 316l4 30"
        fill="none"
        stroke={palette.ink}
        strokeWidth="3"
      />

      <Person
        x={96}
        y={150}
        size={0.95}
        skin={tones.skin.lightBrown}
        shirt={palette.paper}
        hair={tones.hair.darkBrown}
        hairStyle="ponytail"
        overalls={palette.info}
      >
        <path d="M-14 30-38 0" stroke={palette.ink} strokeLinecap="round" strokeWidth="3" />
        <rect
          x="-50"
          y="-10"
          width="18"
          height="9"
          rx="3"
          fill={palette.accent}
          transform="rotate(-40 -41 -5)"
        />
      </Person>
      <Person
        x={176}
        y={244}
        size={1.02}
        skin={tones.skin.fair}
        shirt={palette.positive}
        hair={tones.hair.blonde}
        hairStyle="buzz"
        legs={palette.info}
      >
        <circle cx="-10" cy="26" r="6" fill={palette.positive} />
        <circle cx="4" cy="24" r="7" fill={palette.positive} />
        <rect x="-20" y="30" width="40" height="20" rx="2" fill={palette.warning} />
      </Person>
      <Person
        x={262}
        y={232}
        size={1}
        skin={tones.skin.light}
        shirt={palette.warning}
        hair={tones.hair.brown}
        hairStyle="loose"
        legs={palette.ink}
        glasses
      >
        <path d="M14 30 34 42" stroke={palette.warning} strokeLinecap="round" strokeWidth="7" />
        <path d="M34 42l10-4m-2-4 4 8" stroke={palette.ink} strokeLinecap="round" strokeWidth="3" />
      </Person>
      <Person
        x={444}
        y={268}
        size={0.95}
        skin={tones.skin.brown}
        shirt={palette.accent}
        hair={tones.hair.black}
        hairStyle="loose"
        legs={palette.ink}
        sitting
        stripes
      >
        <path d="M-14 30-34 36" stroke={palette.accent} strokeLinecap="round" strokeWidth="7" />
      </Person>
    </SceneFrame>
  );
}
