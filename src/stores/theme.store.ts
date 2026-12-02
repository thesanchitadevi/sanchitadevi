import { atom, computed } from "nanostores";
import {
  detectCurrentOccasion,
  detectSeasonTheme,
  getThemeById,
  generateFaviconDataUri,
  type ThemeConfig,
} from "../utils/themeEvents";

export interface ActiveThemeState {
  theme: ThemeConfig;
  isAuto: boolean;
  detectedOccasion: ThemeConfig | null;
}

// Stores 'auto' or a query override
export const selectedThemeId = atom<string>("auto");

// Current calendar detected occasion (or ambient season, e.g. winter)
export const currentOccasion = atom<ThemeConfig | null>(null);

// The calendar day the theme was resolved for (real "today", or the ?date= preview)
export const calendarDate = atom<Date>(new Date());

// Resolved active theme
export const activeThemeState = computed(
  [selectedThemeId, currentOccasion],
  (selectedId, detected): ActiveThemeState => {
    if (selectedId === "auto") {
      return {
        theme: detected || getThemeById("prussian"),
        isAuto: true,
        detectedOccasion: detected,
      };
    }
    return {
      theme: getThemeById(selectedId),
      isAuto: false,
      detectedOccasion: detected,
    };
  }
);

/**
 * Applies the given theme and favicon to the DOM
 */
export function applyThemeToDOM(theme: ThemeConfig) {
  if (typeof document === "undefined") return;

  document.documentElement.setAttribute("data-theme", theme.id);

  const faviconUrl = theme.faviconSvg
    ? generateFaviconDataUri(theme.faviconSvg)
    : "/favicon.svg";

  let iconLink = document.querySelector<HTMLLinkElement>("link[rel='icon']");
  if (!iconLink) {
    iconLink = document.createElement("link");
    iconLink.rel = "icon";
    document.head.appendChild(iconLink);
  }
  iconLink.type = "image/svg+xml";
  iconLink.href = faviconUrl;
}

/** `?date=2026-12-25` lets you preview any day. Parsed as a local calendar date. */
function readDateOverride(params: URLSearchParams): Date | null {
  const raw = params.get("date");
  if (!raw) return null;
  const m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const parsed = m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : new Date(raw);
  return isNaN(parsed.getTime()) ? null : parsed;
}

/** `?theme=christmas` pins a theme for the session; `?theme=auto` clears it. */
function readThemeOverride(params: URLSearchParams): string | null {
  let themeParam = params.get("theme");
  try {
    if (themeParam === "auto" || themeParam === "reset") {
      sessionStorage.removeItem("preview_theme");
      return null;
    }
    if (themeParam) sessionStorage.setItem("preview_theme", themeParam);
    else themeParam = sessionStorage.getItem("preview_theme");
  } catch (e) {}
  return themeParam;
}

let midnightTimer: ReturnType<typeof setTimeout> | null = null;
let lastCheckedDay = "";

/** Re-evaluate the calendar for "now" (or the ?date= preview) and apply it. */
function refreshFromCalendar(date: Date) {
  lastCheckedDay = date.toDateString();
  calendarDate.set(date);
  currentOccasion.set(detectCurrentOccasion(date) || detectSeasonTheme(date));
  if (selectedThemeId.get() === "auto") applyThemeToDOM(activeThemeState.get().theme);
}

/**
 * Keeps the theme in sync with the real clock: if the tab stays open past
 * midnight (e.g. Christmas Eve → Christmas), it switches on its own.
 */
function scheduleMidnightCheck() {
  if (midnightTimer) clearTimeout(midnightTimer);
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
  midnightTimer = setTimeout(() => {
    refreshFromCalendar(new Date());
    scheduleMidnightCheck();
  }, nextMidnight.getTime() - now.getTime());
}

let visibilityHooked = false;

/**
 * Initializes the theme from the live calendar date, or URL overrides.
 */
export function initThemeSystem() {
  if (typeof window === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  const dateOverride = readDateOverride(params);
  const themeOverride = readThemeOverride(params);

  refreshFromCalendar(dateOverride || new Date());

  if (themeOverride) {
    selectedThemeId.set(themeOverride);
    applyThemeToDOM(getThemeById(themeOverride));
    return;
  }

  selectedThemeId.set("auto");
  applyThemeToDOM(activeThemeState.get().theme);

  // Only follow the real clock when not previewing a fixed date
  if (!dateOverride) {
    scheduleMidnightCheck();
    if (!visibilityHooked) {
      visibilityHooked = true;
      // Timers get throttled in background tabs / sleeping laptops — re-check on return
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible") return;
        if (new URLSearchParams(window.location.search).get("date")) return;
        if (new Date().toDateString() !== lastCheckedDay) refreshFromCalendar(new Date());
      });
    }
  }
}
