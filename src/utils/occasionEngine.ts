/**
 * Occasion engine — figures out which festival/occasion (if any) is happening
 * on a given date, computed live from the calendar. No per-year date tables.
 *
 *  - Fixed-date occasions (Victory Day, Christmas…) use simple month/day rules.
 *  - Lunar Hindu festivals (Holi, Durga Puja) are derived from real
 *    astronomical moon phases (Jean Meeus, "Astronomical Algorithms", ch. 49).
 *  - Eid is derived from the Hijri calendar via Intl (Umm al-Qura), with a
 *    tabular Islamic calendar fallback for old browsers.
 *
 * IMPORTANT: `createOccasionEngine` must stay fully self-contained (no imports,
 * no references to anything outside its body). Head.astro inlines it with
 * `Function.prototype.toString()` so the theme is set before first paint.
 */
export function createOccasionEngine() {
  const DAY_MS = 86400000;
  // Lunar festivals are observed in Bangladesh, so moon-phase instants are
  // converted to Bangladesh calendar days (UTC+6, no DST).
  const BD_OFFSET_MS = 6 * 3600000;
  const RAD = Math.PI / 180;

  /** Days since epoch for a civil Y/M/D, timezone-free. */
  function dayNumber(y: number, m: number, d: number): number {
    return Math.floor(Date.UTC(y, m - 1, d) / DAY_MS);
  }

  /** Meeus: Julian Ephemeris Day of the k-th new moon (phase 0) or full moon (phase 0.5). */
  function moonPhaseJDE(k: number, phase: number): number {
    k = k + phase;
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;
    let jde =
      2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const M = (2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3) * RAD;
    const Mp =
      (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * RAD;
    const F =
      (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * RAD;
    const Om = (124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * RAD;
    const s = Math.sin;
    const isNew = phase === 0;
    jde +=
      (isNew ? -0.4072 : -0.40614) * s(Mp) +
      (isNew ? 0.17241 : 0.17302) * E * s(M) +
      (isNew ? 0.01608 : 0.01614) * s(2 * Mp) +
      (isNew ? 0.01039 : 0.01043) * s(2 * F) +
      (isNew ? 0.00739 : 0.00734) * E * s(Mp - M) -
      (isNew ? 0.00514 : 0.00515) * E * s(Mp + M) +
      (isNew ? 0.00208 : 0.00209) * E * E * s(2 * M) -
      0.00111 * s(Mp - 2 * F) -
      0.00057 * s(Mp + 2 * F) +
      0.00056 * E * s(2 * Mp + M) -
      0.00042 * s(3 * Mp) +
      0.00042 * E * s(M + 2 * F) +
      0.00038 * E * s(M - 2 * F) -
      0.00024 * E * s(2 * Mp - M) -
      0.00017 * s(Om);
    return jde;
  }

  /** Bangladesh-local day numbers of every new/full moon in a given Gregorian year. */
  const phaseCache: Record<string, number[]> = {};
  function moonDaysInYear(year: number, phase: number): number[] {
    const key = year + ":" + phase;
    if (phaseCache[key]) return phaseCache[key];
    const out: number[] = [];
    const k0 = Math.floor((year - 2000) * 12.3685) - 2;
    for (let k = k0; k < k0 + 17; k++) {
      const ms = (moonPhaseJDE(k, phase) - 2440587.5) * DAY_MS + BD_OFFSET_MS;
      const bd = new Date(ms);
      if (bd.getUTCFullYear() === year) out.push(Math.floor(ms / DAY_MS));
    }
    return (phaseCache[key] = out);
  }

  /** First moon phase (as a day number) falling inside [from, to]. */
  function moonIn(year: number, phase: number, from: number, to: number): number | null {
    const days = moonDaysInYear(year, phase);
    for (let i = 0; i < days.length; i++) if (days[i] >= from && days[i] <= to) return days[i];
    return null;
  }

  /** Hijri date for a civil date: Umm al-Qura via Intl, tabular fallback. */
  function toHijri(y: number, m: number, d: number): { y: number; m: number; d: number } {
    try {
      const fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
        timeZone: "UTC",
        year: "numeric",
        month: "numeric",
        day: "numeric",
      });
      if (fmt.resolvedOptions().calendar === "islamic-umalqura") {
        const parts = fmt.formatToParts(new Date(Date.UTC(y, m - 1, d, 12)));
        const get = (t: string) => {
          for (let i = 0; i < parts.length; i++) if (parts[i].type === t) return parseInt(parts[i].value, 10);
          return NaN;
        };
        const hy = get("year");
        const hm = get("month");
        const hd = get("day");
        if (hy && hm && hd) return { y: hy, m: hm, d: hd };
      }
    } catch (e) {}
    // Tabular (arithmetical) Islamic calendar — can be ±1 day off sighting.
    const jd = dayNumber(y, m, d) + 2440588;
    const l0 = jd - 1948440 + 10632;
    const n = Math.floor((l0 - 1) / 10631);
    const l1 = l0 - 10631 * n + 354;
    const j =
      Math.floor((10985 - l1) / 5316) * Math.floor((50 * l1) / 17719) +
      Math.floor(l1 / 5670) * Math.floor((43 * l1) / 15238);
    const l2 =
      l1 -
      Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
      Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
      29;
    const hm = Math.floor((24 * l2) / 709);
    return { y: 30 * n + j - 30, m: hm, d: l2 - Math.floor((709 * hm) / 24) };
  }

  /**
   * Returns the occasion id for a date (in the visitor's local calendar), or null.
   * Order matters: earlier rules win when two occasions overlap.
   */
  function detect(date: Date): string | null {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const today = dayNumber(y, m, d);
    const on = (mm: number, dd: number) => dayNumber(y, mm, dd);
    const between = (a: number, b: number) => today >= a && today <= b;

    // National days (eve + day) — always win
    if (between(on(12, 15), on(12, 16))) return "victory-day";
    if (between(on(3, 25), on(3, 26))) return "independence-day";
    if (between(on(2, 20), on(2, 21))) return "language-day";

    // Eid — Chand Raat → 3 Shawwal (Fitr), Arafah → 13 Dhul-Hijjah (Adha).
    // Windows are a day wider than Saudi dates since Bangladesh usually sights a day later.
    const h = toHijri(y, m, d);
    if ((h.m === 9 && h.d >= 29) || (h.m === 10 && h.d <= 3)) return "eid";
    if (h.m === 12 && h.d >= 9 && h.d <= 13) return "eid";

    // Fixed-date festivals (eve + day)
    if (between(on(12, 24), on(12, 26))) return "christmas";
    if ((m === 12 && d === 31) || (m === 1 && d <= 2)) return "new-year";
    if (between(on(10, 30), on(10, 31))) return "halloween";
    if (between(on(2, 13), on(2, 15))) return "falgun";
    if (between(on(4, 13), on(4, 15))) return "boishakh";
    // Shakrain (Poush Sankranti) — kite festival of Old Dhaka
    if (between(on(1, 13), on(1, 15))) return "shakrain";
    // Rabindra Jayanti (25 Boishakh) & Nazrul Jayanti (11 Jaishtha), revised Bangla calendar
    if (between(on(5, 7), on(5, 8))) return "rabindra-jayanti";
    if (between(on(5, 24), on(5, 25))) return "nazrul-jayanti";
    // Nobanno — harvest festival, 1 Agrahayan
    if (between(on(11, 15), on(11, 16))) return "nobanno";

    // Holi / Dol Purnima — the Phalguna full moon, which always lands between
    // late Feb and late March. Theme runs from Holika Dahan eve to the day after.
    const holiMoon = moonIn(y, 0.5, on(2, 26), on(3, 27));
    if (holiMoon !== null && today >= holiMoon - 1 && today <= holiMoon + 1) return "holi";

    // Buddha Purnima — the Vesak full moon (late April → late May), eve + day
    const vesak = moonIn(y, 0.5, on(4, 25), on(5, 24));
    if (vesak !== null && today >= vesak - 1 && today <= vesak) return "buddha-purnima";

    // Durga Puja — Mahalaya is the Ashvin new moon (mid-Sep → mid-Oct).
    // Panchami (eve) is ~6 days later, Bijoya Dashami ~11 days later.
    const mahalaya = moonIn(y, 0, on(9, 16), on(10, 15));
    if (mahalaya !== null && today >= mahalaya + 6 && today <= mahalaya + 11) return "durga-puja";

    // Ramadan — the whole Hijri month 9 (Eid takes over from the 29th)
    if (h.m === 9) return "ramadan";

    return null;
  }

  /** Ambient season when there's no occasion. Bangladesh winter ≈ Dec → early Feb. */
  function season(date: Date): string | null {
    const m = date.getMonth() + 1;
    const d = date.getDate();
    if (m === 12 || m === 1 || (m === 2 && d < 13)) return "winter";
    return null;
  }

  /** Occasion first, then season, then the default theme. */
  function resolve(date: Date): string {
    return detect(date) || season(date) || "prussian";
  }

  return { detect, season, resolve, moonDaysInYear, toHijri };
}

export const occasionEngine = createOccasionEngine();
