import { occasionEngine } from "./occasionEngine";

export interface ThemeConfig {
  id: string;
  name: string;
  category: "occasion" | "season" | "classic";
  dateDisplay?: string;
  badge?: string;
  badgeIcon?: string;
  effect?: "snow" | "confetti" | "bats" | "petals" | "gulal" | "stars" | "sparkles" | "bangla-letters" | "fireworks" | "kites" | "lanterns" | "grains" | "none";
  bg: string;
  accent: string;
  faviconSvg?: string;
  description: string;
}

// Inline SVGs for event favicons
const FAVICONS = {
  victoryDay: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="30" fill="#043927" stroke="#10b981" stroke-width="2"/>
    <circle cx="28" cy="32" r="14" fill="#e63946"/>
    <path d="M42 22 L45 32 L51 32 L46 36 L48 45 L42 39 L36 45 L38 36 L33 32 L39 32 Z" fill="#ffd166" opacity="0.9"/>
  </svg>`,

  christmas: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0a1612"/>
    <!-- Christmas Tree -->
    <polygon points="32,10 40,24 35,24 45,38 38,38 48,50 16,50 26,38 19,38 29,24 24,24" fill="#15803d"/>
    <rect x="29" y="50" width="6" height="8" fill="#92400e" rx="1"/>
    <!-- Top Star -->
    <polygon points="32,5 34,11 40,11 35,15 37,21 32,17 27,21 29,15 24,11 30,11" fill="#facc15"/>
    <!-- Baubles / Lights -->
    <circle cx="32" cy="27" r="2" fill="#ef4444"/>
    <circle cx="27" cy="36" r="2" fill="#38bdf8"/>
    <circle cx="37" cy="36" r="2" fill="#facc15"/>
    <circle cx="24" cy="46" r="2.2" fill="#e11d48"/>
    <circle cx="34" cy="45" r="2.2" fill="#f43f5e"/>
    <circle cx="41" cy="47" r="2.2" fill="#67e8f9"/>
    <!-- Snowflakes -->
    <circle cx="12" cy="14" r="1.5" fill="#ffffff" opacity="0.8"/>
    <circle cx="52" cy="18" r="1.5" fill="#ffffff" opacity="0.8"/>
    <circle cx="50" cy="40" r="1.2" fill="#ffffff" opacity="0.6"/>
    <circle cx="14" cy="42" r="1.2" fill="#ffffff" opacity="0.6"/>
  </svg>`,

  newYear: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#09090f"/>
    <!-- Fireworks burst / Starburst -->
    <circle cx="32" cy="30" r="3" fill="#fde047"/>
    <line x1="32" y1="12" x2="32" y2="20" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="32" y1="40" x2="32" y2="48" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="14" y1="30" x2="22" y2="30" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="42" y1="30" x2="50" y2="30" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="19" y1="17" x2="25" y2="23" stroke="#f43f5e" stroke-width="2" stroke-linecap="round"/>
    <line x1="39" y1="37" x2="45" y2="43" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
    <line x1="45" y1="17" x2="39" y2="23" stroke="#a855f7" stroke-width="2" stroke-linecap="round"/>
    <line x1="25" y1="37" x2="19" y2="43" stroke="#34d399" stroke-width="2" stroke-linecap="round"/>
    <!-- Sparkles -->
    <circle cx="14" cy="48" r="2" fill="#fbbf24"/>
    <circle cx="50" cy="14" r="2" fill="#fbbf24"/>
    <!-- Confetti ribbon -->
    <path d="M12 56 Q 32 46 52 56" fill="none" stroke="#f43f5e" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  halloween: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0c0910"/>
    <!-- Pumpkin Body -->
    <ellipse cx="32" cy="36" rx="22" ry="18" fill="#f97316"/>
    <ellipse cx="32" cy="36" rx="14" ry="18" fill="#ea580c"/>
    <ellipse cx="32" cy="36" rx="6" ry="18" fill="#c2410c"/>
    <!-- Stem -->
    <path d="M30 18 C30 12, 36 10, 38 8 C36 12, 34 16, 33 18 Z" fill="#65a30d"/>
    <!-- Carved Eyes -->
    <polygon points="22,29 27,33 21,35" fill="#181324"/>
    <polygon points="42,29 37,33 43,35" fill="#181324"/>
    <!-- Carved Nose -->
    <polygon points="32,34 30,38 34,38" fill="#181324"/>
    <!-- Carved Smile -->
    <path d="M20 42 Q 32 50 44 42 Q 40 47 36 44 Q 32 48 28 44 Q 24 47 20 42 Z" fill="#181324"/>
  </svg>`,

  languageDay: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0f0f12"/>
    <!-- Red Memorial Sun -->
    <circle cx="32" cy="27" r="15" fill="#dc2626"/>
    <!-- Shaheed Minar Pillars in White/Steel -->
    <!-- Base -->
    <rect x="12" y="52" width="40" height="4" fill="#9ca3af" rx="1"/>
    <!-- Center bent pillar -->
    <rect x="29" y="16" width="6" height="36" fill="#f3f4f6"/>
    <path d="M29 16 C29 12, 35 12, 35 16 Z" fill="#f3f4f6"/>
    <!-- Left vertical pillars -->
    <rect x="22" y="24" width="4" height="28" fill="#d1d5db"/>
    <rect x="16" y="32" width="3.5" height="20" fill="#9ca3af"/>
    <!-- Right vertical pillars -->
    <rect x="38" y="24" width="4" height="28" fill="#d1d5db"/>
    <rect x="44.5" y="32" width="3.5" height="20" fill="#9ca3af"/>
    <!-- Bangla Letter অ symbol overlay subtly -->
    <text x="32" y="58" font-size="8" font-weight="bold" fill="#f87171" text-anchor="middle" font-family="sans-serif">২১</text>
  </svg>`,

  falgun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#171007"/>
    <!-- Marigold / Palash Blooming Flower -->
    <g transform="translate(32,32)">
      <!-- Petals 8-direction -->
      <ellipse cx="0" cy="-16" rx="6" ry="11" fill="#f59e0b"/>
      <ellipse cx="11.3" cy="-11.3" rx="6" ry="11" transform="rotate(45 11.3 -11.3)" fill="#f97316"/>
      <ellipse cx="16" cy="0" rx="6" ry="11" transform="rotate(90 16 0)" fill="#f59e0b"/>
      <ellipse cx="11.3" cy="11.3" rx="6" ry="11" transform="rotate(135 11.3 11.3)" fill="#ef4444"/>
      <ellipse cx="0" cy="16" rx="6" ry="11" fill="#f59e0b"/>
      <ellipse cx="-11.3" cy="11.3" rx="6" ry="11" transform="rotate(225 -11.3 11.3)" fill="#f97316"/>
      <ellipse cx="-16" cy="0" rx="6" ry="11" transform="rotate(270 -16 0)" fill="#f59e0b"/>
      <ellipse cx="-11.3" cy="-11.3" rx="6" ry="11" transform="rotate(315 -11.3 -11.3)" fill="#ef4444"/>
      <!-- Inner Flower Center -->
      <circle cx="0" cy="0" r="8" fill="#fbbf24"/>
      <circle cx="0" cy="0" r="5" fill="#b45309"/>
    </g>
  </svg>`,

  independenceDay: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#041f15"/>
    <!-- Red Sun of Independence -->
    <circle cx="32" cy="28" r="14" fill="#e11d48"/>
    <!-- National Memorial (Jatiyo Smriti Soudho) Pyramid Silhouette -->
    <polygon points="32,10 24,54 40,54" fill="#f0fdf4"/>
    <polygon points="32,10 20,54 24,54" fill="#86efac"/>
    <polygon points="32,10 40,54 44,54" fill="#86efac"/>
    <polygon points="32,18 16,54 20,54" fill="#34d399"/>
    <polygon points="32,18 44,54 48,54" fill="#34d399"/>
    <!-- Base line -->
    <rect x="12" y="54" width="40" height="3" fill="#10b981" rx="1"/>
  </svg>`,

  boishakh: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#180b0c"/>
    <!-- Pohela Boishakh Sun / Mangal Shobhajatra Motif -->
    <circle cx="32" cy="32" r="16" fill="#e11d48" stroke="#fef2f2" stroke-width="2"/>
    <!-- Sun Rays / Alpana -->
    <g stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round">
      <line x1="32" y1="8" x2="32" y2="12"/>
      <line x1="32" y1="52" x2="32" y2="56"/>
      <line x1="8" y1="32" x2="12" y2="32"/>
      <line x1="52" y1="32" x2="56" y2="32"/>
      <line x1="15" y1="15" x2="18" y2="18"/>
      <line x1="46" y1="46" x2="49" y2="49"/>
      <line x1="15" y1="49" x2="18" y2="46"/>
      <line x1="46" y1="18" x2="49" y2="15"/>
    </g>
    <!-- Center Bengali Mask smile / Alpana eye -->
    <path d="M24 30 Q 32 38 40 30" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="26" cy="25" r="2" fill="#ffffff"/>
    <circle cx="38" cy="25" r="2" fill="#ffffff"/>
    <circle cx="32" cy="22" r="2" fill="#fbbf24"/>
  </svg>`,

  holi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0c0817"/>
    <!-- Color Splashes -->
    <circle cx="26" cy="24" r="12" fill="#ec4899" opacity="0.9"/>
    <circle cx="40" cy="26" r="11" fill="#06b6d4" opacity="0.85"/>
    <circle cx="32" cy="40" r="13" fill="#eab308" opacity="0.9"/>
    <circle cx="22" cy="38" r="8" fill="#a855f7" opacity="0.85"/>
    <circle cx="42" cy="38" r="8" fill="#10b981" opacity="0.85"/>
    <!-- Small splatter dots -->
    <circle cx="14" cy="18" r="3" fill="#ec4899"/>
    <circle cx="48" cy="14" r="3.5" fill="#06b6d4"/>
    <circle cx="52" cy="48" r="3" fill="#eab308"/>
    <circle cx="16" cy="48" r="2.5" fill="#10b981"/>
    <circle cx="32" cy="12" r="2" fill="#a855f7"/>
  </svg>`,

  durgaPuja: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#150a11"/>
    <!-- Third Eye (Trinetra) & Sindoor Bindi -->
    <!-- Red Sindoor Crescent & Bindi -->
    <circle cx="32" cy="18" r="4" fill="#e11d48"/>
    <!-- Trinetra vertical eye -->
    <path d="M32 24 C28 29 28 35 32 40 C36 35 36 29 32 24 Z" fill="#f59e0b" stroke="#e11d48" stroke-width="1.5"/>
    <circle cx="32" cy="32" r="2" fill="#78350f"/>
    <!-- Left Eye curved -->
    <path d="M14 34 Q 22 28 28 35 Q 22 40 14 34 Z" fill="#ffffff" stroke="#e11d48" stroke-width="1.5"/>
    <circle cx="21" cy="34" r="2.5" fill="#150a11"/>
    <!-- Right Eye curved -->
    <path d="M50 34 Q 42 28 36 35 Q 42 40 50 34 Z" fill="#ffffff" stroke="#e11d48" stroke-width="1.5"/>
    <circle cx="43" cy="34" r="2.5" fill="#150a11"/>
    <!-- Golden Diya flame below -->
    <path d="M26 48 Q 32 44 38 48 Q 32 54 26 48 Z" fill="#f59e0b"/>
    <ellipse cx="32" cy="45" rx="2" ry="4" fill="#ef4444"/>
  </svg>`,

  eid: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#041612"/>
    <!-- Golden Crescent Moon -->
    <path d="M38 12 C24 14 16 26 18 40 C20 50 30 56 42 52 C32 52 24 44 26 32 C27 22 34 14 38 12 Z" fill="#fbbf24"/>
    <!-- Glowing Star -->
    <polygon points="44,22 46,27 51,27 47,30 49,35 44,32 39,35 41,30 37,27 42,27" fill="#fef08a"/>
    <!-- Small twinkle stars -->
    <circle cx="48" cy="44" r="1.5" fill="#fef08a"/>
    <circle cx="24" cy="18" r="1.2" fill="#34d399"/>
    <circle cx="52" cy="14" r="1.2" fill="#fef08a"/>
  </svg>`,

  winter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0b1320"/>
    <g stroke="#cfe3f5" stroke-width="3" stroke-linecap="round">
      <line x1="32" y1="12" x2="32" y2="52"/>
      <line x1="14.7" y1="22" x2="49.3" y2="42"/>
      <line x1="14.7" y1="42" x2="49.3" y2="22"/>
    </g>
    <g stroke="#9cc3e6" stroke-width="2.2" stroke-linecap="round" fill="none">
      <path d="M26 15 L32 20 L38 15"/><path d="M26 49 L32 44 L38 49"/>
      <path d="M15 29 L22 26 L20 18"/><path d="M49 35 L42 38 L44 46"/>
      <path d="M15 35 L22 38 L20 46"/><path d="M49 29 L42 26 L44 18"/>
    </g>
  </svg>`,

  shakrain: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0b1426"/>
    <polygon points="32,8 50,28 32,46 14,28" fill="#e11d48"/>
    <polygon points="32,8 50,28 32,28" fill="#fbbf24"/>
    <path d="M32 8 V46 M14 28 Q32 20 50 28" stroke="#3b2a14" stroke-width="1.5" fill="none"/>
    <path d="M32 46 q4 4 0 8 q-4 4 0 8" stroke="#fbbf24" stroke-width="2" fill="none"/>
  </svg>`,

  ramadan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0b1020"/>
    <path d="M32 4 V12" stroke="#d6c08a" stroke-width="1.5"/>
    <path d="M26 16 L38 16 L32 10 Z" fill="#b8892f"/>
    <path d="M24 18 H40 L44 34 L38 46 H26 L20 34 Z" fill="#fbbf24"/>
    <path d="M32 18 V46 M20 34 H44" stroke="#92400e" stroke-width="1.5"/>
    <rect x="25" y="46" width="14" height="4" fill="#b8892f"/>
    <path d="M52 10 a7 7 0 1 0 4 12 a5.5 5.5 0 1 1 -4 -12 z" fill="#fde68a"/>
  </svg>`,

  nobanno: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#14110a"/>
    <path d="M32 58 Q30 36 22 14 M32 58 Q34 36 44 12 M32 58 Q32 34 33 10" stroke="#a3a33a" stroke-width="2" fill="none"/>
    <g fill="#e9c46a">
      <ellipse cx="22" cy="16" rx="2" ry="4" transform="rotate(-20 22 16)"/><ellipse cx="24" cy="24" rx="2" ry="4" transform="rotate(-15 24 24)"/>
      <ellipse cx="44" cy="14" rx="2" ry="4" transform="rotate(20 44 14)"/><ellipse cx="41" cy="22" rx="2" ry="4" transform="rotate(18 41 22)"/>
      <ellipse cx="33" cy="12" rx="2" ry="4"/><ellipse cx="33" cy="20" rx="2" ry="4"/>
    </g>
  </svg>`,

  poets: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#130d0d"/>
    <path d="M44 10 C30 18 22 32 18 52 L22 52 C26 36 34 22 44 10 Z" fill="#f8fafc"/>
    <path d="M18 52 L16 58" stroke="#f8fafc" stroke-width="2"/>
    <circle cx="44" cy="44" r="5" fill="#ef4444"/><circle cx="50" cy="40" r="3" fill="#ef4444"/>
  </svg>`,

  buddhaPurnima: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0c0f1c"/>
    <circle cx="32" cy="24" r="14" fill="#fef3c7"/>
    <path d="M14 52 Q32 34 50 52 Z" fill="#f59e0b"/>
    <path d="M20 52 Q32 40 44 52" fill="#fbbf24"/>
  </svg>`,

  default: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0d1b2a"/>
    <path d="M16 24 C20 16, 28 14, 34 20 C40 14, 48 16, 52 24 C56 34, 46 44, 34 52 C22 44, 12 34, 16 24 Z" fill="none" stroke="#778da9" stroke-width="3"/>
    <circle cx="34" cy="32" r="5" fill="#415a77"/>
  </svg>`
};

export const OCCASIONS: ThemeConfig[] = [
  {
    id: "victory-day",
    name: "Victory Day (16 Dec)",
    category: "occasion",
    dateDisplay: "Dec 15 - 16",
    badge: "🇧🇩 16 Dec • Victory Day",
    badgeIcon: "🇧🇩",
    effect: "sparkles",
    bg: "#041c14",
    accent: "#e63946",
    faviconSvg: FAVICONS.victoryDay,
    description: "Honoring the glorious Victory Day of Bangladesh with patriotic deep emerald & red sun.",
  },
  {
    id: "christmas",
    name: "Christmas & Eve",
    category: "occasion",
    dateDisplay: "Dec 24 - 26",
    badge: "🎄 Merry Christmas & Eve",
    badgeIcon: "🎄",
    effect: "snow",
    bg: "#0a1612",
    accent: "#ef4444",
    faviconSvg: FAVICONS.christmas,
    description: "Festive winter evergreen, snowy night, warm Santa crimson and falling snowflakes.",
  },
  {
    id: "new-year",
    name: "New Year & Eve",
    category: "occasion",
    dateDisplay: "Dec 31 - Jan 2",
    badge: "🎆 Happy New Year!",
    badgeIcon: "🎆",
    effect: "fireworks",
    bg: "#09090f",
    accent: "#eab308",
    faviconSvg: FAVICONS.newYear,
    description: "Celebratory champagne gold & midnight noir with joyful confetti celebrations.",
  },
  {
    id: "halloween",
    name: "Halloween",
    category: "occasion",
    dateDisplay: "Oct 30 - 31",
    badge: "🎃 Spooky Halloween",
    badgeIcon: "🎃",
    effect: "bats",
    bg: "#0b0910",
    accent: "#f97316",
    faviconSvg: FAVICONS.halloween,
    description: "Eerie haunted purple, pumpkin orange, glowing embers and nocturnal bats.",
  },
  {
    id: "language-day",
    name: "Mother Language Day",
    category: "occasion",
    dateDisplay: "Feb 20 - 21",
    badge: "🕊️ 21 Feb • Mother Language Day",
    badgeIcon: "🕊️",
    effect: "bangla-letters",
    bg: "#0f0f12",
    accent: "#dc2626",
    faviconSvg: FAVICONS.languageDay,
    description: "Solemn tribute to language martyrs with monument monochrome and subtle floating Bangla letters.",
  },
  {
    id: "falgun",
    name: "Pohela Falgun & Valentine",
    category: "occasion",
    dateDisplay: "Feb 13 - 15",
    badge: "🌸 Pohela Falgun • Shubho Basanta",
    badgeIcon: "🌸",
    effect: "petals",
    bg: "#171007",
    accent: "#f59e0b",
    faviconSvg: FAVICONS.falgun,
    description: "Welcoming the Bengali Spring with Basanti saffron, marigold petals and warm sunshine.",
  },
  {
    id: "independence-day",
    name: "Independence Day (26 Mar)",
    category: "occasion",
    dateDisplay: "Mar 25 - 26",
    badge: "🇧🇩 26 Mar • Independence Day",
    badgeIcon: "🇧🇩",
    effect: "sparkles",
    bg: "#051b12",
    accent: "#e11d48",
    faviconSvg: FAVICONS.independenceDay,
    description: "Celebrating Bangladesh Independence Day with emerald green and radiant red.",
  },
  {
    id: "boishakh",
    name: "Pohela Boishakh (Bengali New Year)",
    category: "occasion",
    dateDisplay: "Apr 13 - 15",
    badge: "🎉 Shubho Noboborsho • Pohela Boishakh",
    badgeIcon: "🎉",
    effect: "confetti",
    bg: "#180b0c",
    accent: "#e11d48",
    faviconSvg: FAVICONS.boishakh,
    description: "Traditional Bengali New Year celebration in vibrant Shada-Lal with festive folk motifs.",
  },
  {
    id: "eid",
    name: "Eid & Chand Raat",
    category: "occasion",
    dateDisplay: "Hijri: 29 Ramadan – 3 Shawwal, 9 – 13 Dhul-Hijjah",
    badge: "🌙 Eid Mubarak!",
    badgeIcon: "🌙",
    effect: "stars",
    bg: "#041612",
    accent: "#10b981",
    faviconSvg: FAVICONS.eid,
    description: "Festive celestial emerald, shimmering golden crescent moon and twinkling night stars.",
  },
  {
    id: "holi",
    name: "Holi (Festival of Colors)",
    category: "occasion",
    dateDisplay: "Phalguna full moon ±1 day (computed)",
    badge: "🎨 Happy Holi • Festival of Colors",
    badgeIcon: "🎨",
    effect: "gulal",
    bg: "#0c0817",
    accent: "#d946ef",
    faviconSvg: FAVICONS.holi,
    description: "Joyful explosion of vivid gulal powders (pink, cyan, yellow) and colorful particle bursts.",
  },
  {
    id: "durga-puja",
    name: "Durga Puja (Sharodotsav)",
    category: "occasion",
    dateDisplay: "Mahalaya new moon +6 → +11 days (computed)",
    badge: "🪔 Shubho Sharodiya • Durga Puja",
    badgeIcon: "🪔",
    effect: "sparkles",
    bg: "#150a11",
    accent: "#f59e0b",
    faviconSvg: FAVICONS.durgaPuja,
    description: "Autumn celebration with divine crimson, golden diya radiance and autumnal Kashful.",
  },
  {
    id: "shakrain",
    name: "Shakrain (Poush Sankranti)",
    category: "occasion",
    dateDisplay: "Jan 13 - 15",
    badge: "🪁 Shakrain",
    badgeIcon: "🪁",
    effect: "kites",
    bg: "#0b1426",
    accent: "#f59e0b",
    faviconSvg: FAVICONS.shakrain,
    description: "Old Dhaka's kite festival: winter dusk sky full of patang tugging on their strings.",
  },
  {
    id: "ramadan",
    name: "Ramadan",
    category: "occasion",
    dateDisplay: "Hijri month 9 (computed)",
    badge: "🏮 Ramadan Kareem",
    badgeIcon: "🏮",
    effect: "lanterns",
    bg: "#0b1020",
    accent: "#fbbf24",
    faviconSvg: FAVICONS.ramadan,
    description: "Deep indigo nights with softly swaying fanous lanterns.",
  },
  {
    id: "nobanno",
    name: "Nobanno (Harvest Festival)",
    category: "occasion",
    dateDisplay: "Nov 15 - 16 (1 Agrahayan)",
    badge: "🌾 Nobanno",
    badgeIcon: "🌾",
    effect: "grains",
    bg: "#14110a",
    accent: "#e9c46a",
    faviconSvg: FAVICONS.nobanno,
    description: "Golden new-rice harvest with drifting paddy grains.",
  },
  {
    id: "rabindra-jayanti",
    name: "Rabindra Jayanti",
    category: "occasion",
    dateDisplay: "May 7 - 8 (25 Boishakh)",
    badge: "🪶 Rabindra Jayanti",
    badgeIcon: "🪶",
    effect: "petals",
    bg: "#130d0d",
    accent: "#ef4444",
    faviconSvg: FAVICONS.poets,
    description: "Tribute to Rabindranath Tagore: white bokul blossoms and krishnachura red.",
  },
  {
    id: "nazrul-jayanti",
    name: "Nazrul Jayanti",
    category: "occasion",
    dateDisplay: "May 24 - 25 (11 Jaishtha)",
    badge: "🪶 Nazrul Jayanti",
    badgeIcon: "🪶",
    effect: "petals",
    bg: "#130d0d",
    accent: "#ef4444",
    faviconSvg: FAVICONS.poets,
    description: "Tribute to the rebel poet Kazi Nazrul Islam.",
  },
  {
    id: "buddha-purnima",
    name: "Buddha Purnima",
    category: "occasion",
    dateDisplay: "Vesak full moon (computed)",
    badge: "🪷 Buddha Purnima",
    badgeIcon: "🪷",
    effect: "lanterns",
    bg: "#0c0f1c",
    accent: "#f59e0b",
    faviconSvg: FAVICONS.buddhaPurnima,
    description: "Full-moon night with sky lanterns drifting upward.",
  },
];

export const SEASON_THEMES: ThemeConfig[] = [
  {
    id: "winter",
    name: "Winter Night",
    category: "season",
    dateDisplay: "Dec 1 – Feb 12 (when no occasion)",
    effect: "snow",
    bg: "#0b1320",
    accent: "#9cc3e6",
    faviconSvg: FAVICONS.winter,
    description: "Dark frosty night sky with soft, depth-layered snowfall.",
  },
];

export const CLASSIC_THEMES: ThemeConfig[] = [
  {
    id: "prussian",
    name: "Prussian Twilight",
    category: "classic",
    bg: "#0d1b2a",
    accent: "#778da9",
    effect: "none",
    faviconSvg: FAVICONS.default,
    description: "Default classic deep navy and prussian slate.",
  },
  {
    id: "violet",
    name: "Nebula Violet",
    category: "classic",
    bg: "#0c0a12",
    accent: "#a855f7",
    effect: "none",
    faviconSvg: FAVICONS.default,
    description: "Cosmic purple nebula with electric violet accents.",
  },
  {
    id: "emerald",
    name: "Emerald Cyber",
    category: "classic",
    bg: "#06120d",
    accent: "#10b981",
    effect: "none",
    faviconSvg: FAVICONS.default,
    description: "Cyberpunk deep forest and neon emerald highlights.",
  },
  {
    id: "nord",
    name: "Nordic Aurora",
    category: "classic",
    bg: "#091118",
    accent: "#06b6d4",
    effect: "none",
    faviconSvg: FAVICONS.default,
    description: "Cool arctic chill with cyan aurora borealis glow.",
  },
  {
    id: "amber",
    name: "Retro Amber",
    category: "classic",
    bg: "#140f09",
    accent: "#f59e0b",
    effect: "none",
    faviconSvg: FAVICONS.default,
    description: "Warm vintage terminal glow in rich amber.",
  },
];

export const ALL_THEMES: ThemeConfig[] = [...OCCASIONS, ...SEASON_THEMES, ...CLASSIC_THEMES];

export const getThemeById = (id: string): ThemeConfig => {
  return ALL_THEMES.find((t) => t.id === id) || CLASSIC_THEMES[0];
};

/**
 * Detects the occasion for a date, computed live (moon phases, Hijri calendar,
 * fixed-date rules) — see occasionEngine.ts. Returns null on a regular day.
 */
export function detectCurrentOccasion(date: Date = new Date()): ThemeConfig | null {
  const id = occasionEngine.detect(date);
  return id ? getThemeById(id) : null;
}

/** Ambient seasonal theme (e.g. winter) for days with no occasion. */
export function detectSeasonTheme(date: Date = new Date()): ThemeConfig | null {
  const id = occasionEngine.season(date);
  return id ? getThemeById(id) : null;
}

/**
 * Encodes an SVG string into an inline Data URI for dynamic favicon switching
 */
export function generateFaviconDataUri(svg: string): string {
  // Clean whitespace and encode
  const cleanSvg = svg.trim().replace(/\s+/g, " ");
  return `data:image/svg+xml;utf8,${encodeURIComponent(cleanSvg)}`;
}
