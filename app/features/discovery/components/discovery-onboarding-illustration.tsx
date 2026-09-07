import * as styles from "./discovery-onboarding.css";

type DiscoveryOnboardingIllustrationProps = {
  step: number;
};

export function DiscoveryOnboardingIllustration({ step }: DiscoveryOnboardingIllustrationProps) {
  if (step === 0) {
    return (
      <svg className={styles.illustrationSvg} viewBox="0 0 520 400" aria-hidden="true">
        <defs>
          <linearGradient id="onboarding-neighborhood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3faf0" />
            <stop offset=".58" stopColor="#dceff2" />
            <stop offset="1" stopColor="#f7e3a8" />
          </linearGradient>
        </defs>
        <rect x="20" y="20" width="480" height="360" rx="28" fill="#fffdfa" />
        <rect x="42" y="45" width="436" height="302" rx="22" fill="url(#onboarding-neighborhood)" />
        <path d="M56 151c86-54 134 12 214-35 64-38 104-55 177-19" className={styles.mapRoad} />
        <path d="M74 317c42-92 94-66 126-143 28-67 70-82 151-108" className={styles.mapRoad} />
        <path d="M63 235c72 10 134-16 179 25 38 35 101 35 179 9" className={styles.mapRoadMinor} />
        <path d="M129 62c-5 64 45 96 106 116 62 20 76 73 78 148" className={styles.mapRoadMinor} />
        <g className={styles.neighborhoodBlock}>
          <rect x="84" y="82" width="58" height="42" rx="8" fill="#fffdfa" />
          <rect x="151" y="78" width="48" height="58" rx="8" fill="#fffdfa" />
          <rect x="353" y="232" width="72" height="54" rx="9" fill="#fffdfa" />
          <rect x="250" y="274" width="65" height="43" rx="8" fill="#fffdfa" />
        </g>
        <g className={styles.communityCluster}>
          <circle cx="184" cy="178" r="30" fill="#3e7c38" />
          <circle cx="161" cy="220" r="22" fill="#2d6f82" />
          <circle cx="218" cy="219" r="24" fill="#e49b5b" />
          <path d="M184 203 164 219M191 204l22 16" className={styles.connectionLine} />
          <circle cx="184" cy="169" r="9" fill="#fffdfa" />
          <path d="M166 189c8-13 29-13 37 0" className={styles.personBodyLight} />
          <circle cx="161" cy="214" r="6" fill="#fffdfa" />
          <path d="M149 230c6-9 19-9 25 0" className={styles.personBodyLight} />
          <circle cx="218" cy="213" r="7" fill="#111827" />
          <path d="M204 231c7-11 22-11 29 0" className={styles.personBodyDark} />
        </g>
        <g className={styles.heroPin}>
          <path d="M387 109c0 25-28 46-28 46s-28-21-28-46a28 28 0 1 1 56 0Z" fill="#111827" />
          <circle cx="359" cy="108" r="10" fill="#f1c96b" />
        </g>
        <circle cx="107" cy="288" r="10" className={styles.mapPinMuted} />
        <circle cx="284" cy="93" r="8" className={styles.mapPinMuted} />
      </svg>
    );
  }

  if (step === 1) {
    return (
      <svg className={styles.illustrationSvg} viewBox="0 0 520 400" aria-hidden="true">
        <rect x="20" y="20" width="480" height="360" rx="28" fill="#fffdfa" />
        <path d="M72 305c75-42 126-34 184-5 63 31 129 25 195-18" className={styles.mapRoad} />
        <path d="M78 113c66 27 112 17 159-20 55-43 119-40 191 8" className={styles.mapRoadMinor} />
        <g className={styles.filterChips}>
          <rect x="58" y="58" width="138" height="42" rx="21" fill="#111827" />
          <circle cx="83" cy="79" r="7" fill="#f1c96b" />
          <rect x="102" y="75" width="62" height="8" rx="4" fill="#fffdfa" />
          <rect x="212" y="58" width="116" height="42" rx="21" fill="#f0f7ef" stroke="#9dc49a" />
          <circle cx="237" cy="79" r="7" fill="#3e7c38" />
          <rect x="256" y="75" width="42" height="8" rx="4" fill="#3e7c38" opacity=".72" />
          <rect x="344" y="58" width="118" height="42" rx="21" fill="#edf8fb" stroke="#91bdc8" />
          <circle cx="369" cy="79" r="7" fill="#2d6f82" />
          <rect x="388" y="75" width="44" height="8" rx="4" fill="#2d6f82" opacity=".72" />
        </g>
        <g className={styles.filteredResultOne}>
          <rect x="68" y="137" width="168" height="152" rx="20" fill="#fff" />
          <rect x="88" y="158" width="128" height="38" rx="12" fill="#dceff2" />
          <circle cx="121" cy="225" r="18" fill="#3e7c38" />
          <circle cx="154" cy="222" r="20" fill="#e49b5b" />
          <circle cx="189" cy="226" r="17" fill="#2d6f82" />
          <rect x="96" y="261" width="92" height="8" rx="4" fill="#111827" />
        </g>
        <g className={styles.filteredResultTwo}>
          <rect x="278" y="137" width="174" height="152" rx="20" fill="#fff" />
          <rect x="300" y="158" width="130" height="38" rx="12" fill="#f7e3a8" />
          <path d="M329 240c17-37 53-37 70 0" fill="#3e7c38" />
          <circle cx="364" cy="216" r="18" fill="#111827" />
          <circle cx="336" cy="224" r="10" fill="#e49b5b" />
          <circle cx="393" cy="224" r="10" fill="#2d6f82" />
          <rect x="316" y="261" width="102" height="8" rx="4" fill="#111827" />
        </g>
        <circle cx="448" cy="318" r="11" fill="#3e7c38" className={styles.searchPulse} />
        <path
          d="m444 318 4 4 8-10"
          fill="none"
          stroke="#fff"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
      </svg>
    );
  }

  return (
    <svg className={styles.illustrationSvg} viewBox="0 0 520 400" aria-hidden="true">
      <rect x="20" y="20" width="480" height="360" rx="28" fill="#fffdfa" />
      <g className={styles.profileCard}>
        <rect x="58" y="58" width="246" height="288" rx="22" fill="#fff" />
        <rect x="78" y="80" width="206" height="92" rx="16" fill="#edf8f1" />
        <rect x="98" y="104" width="54" height="45" rx="10" fill="#fffdfa" />
        <path d="M103 149h44v-28l-22-16-22 16Z" fill="#3e7c38" />
        <rect x="166" y="108" width="82" height="10" rx="5" fill="#111827" />
        <rect x="166" y="128" width="60" height="7" rx="3.5" fill="#77808e" />
        <rect x="78" y="198" width="93" height="9" rx="4.5" fill="#111827" />
        <rect x="78" y="220" width="188" height="7" rx="3.5" fill="#d6d9dd" />
        <rect x="78" y="238" width="156" height="7" rx="3.5" fill="#d6d9dd" />
        <rect x="78" y="272" width="206" height="48" rx="14" fill="#f0f7ef" />
        <circle cx="102" cy="296" r="10" fill="#3e7c38" />
        <path
          d="m98 296 4 4 8-10"
          fill="none"
          stroke="#fff"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        <rect x="122" y="285" width="102" height="8" rx="4" fill="#3e7c38" />
        <rect x="122" y="302" width="74" height="6" rx="3" fill="#83a980" />
      </g>
      <path d="M306 204c42-8 54 26 82 28" className={styles.connectionLine} />
      <g className={styles.ideaCard}>
        <rect x="356" y="147" width="102" height="160" rx="20" fill="#111827" />
        <circle cx="407" cy="194" r="25" fill="#f1c96b" />
        <circle cx="407" cy="187" r="8" fill="#111827" />
        <path d="M391 210c8-14 24-14 32 0" className={styles.personBodyDark} />
        <rect x="381" y="240" width="52" height="8" rx="4" fill="#fffdfa" />
        <rect x="375" y="262" width="64" height="24" rx="12" fill="#3e7c38" />
      </g>
      <g className={styles.communityCluster}>
        <circle cx="361" cy="86" r="15" fill="#2d6f82" />
        <circle cx="410" cy="92" r="12" fill="#e49b5b" />
        <circle cx="456" cy="103" r="14" fill="#3e7c38" />
        <path d="M376 88c8 1 14 2 22 3M423 94c9 2 15 4 22 7" className={styles.connectionLine} />
      </g>
      <path
        d="M350 331h106M371 331v-42l32-24 32 24v42"
        fill="none"
        stroke="#e49b5b"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="8"
      />
    </svg>
  );
}
