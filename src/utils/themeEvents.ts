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
  description: string;
}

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
    description: "Default classic deep navy and prussian slate.",
  },
  {
    id: "violet",
    name: "Nebula Violet",
    category: "classic",
    bg: "#0c0a12",
    accent: "#a855f7",
    effect: "none",
    description: "Cosmic purple nebula with electric violet accents.",
  },
  {
    id: "emerald",
    name: "Emerald Cyber",
    category: "classic",
    bg: "#06120d",
    accent: "#10b981",
    effect: "none",
    description: "Cyberpunk deep forest and neon emerald highlights.",
  },
  {
    id: "nord",
    name: "Nordic Aurora",
    category: "classic",
    bg: "#091118",
    accent: "#06b6d4",
    effect: "none",
    description: "Cool arctic chill with cyan aurora borealis glow.",
  },
  {
    id: "amber",
    name: "Retro Amber",
    category: "classic",
    bg: "#140f09",
    accent: "#f59e0b",
    effect: "none",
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
