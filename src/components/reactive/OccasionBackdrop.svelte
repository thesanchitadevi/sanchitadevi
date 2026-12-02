<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import { activeThemeState, calendarDate } from "../../stores/theme.store";
  import { createAmbientEffect, type AmbientEffect } from "../../utils/ambientEffects";
  import WavingFlag from "./WavingFlag.svelte";

  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D | null = null;
  let effect: AmbientEffect | null = null;
  let rafId: number | null = null;
  let width = 0;
  let height = 0;
  let lastTs = 0;
  let elapsed = 0;
  let reducedMotion = false;
  let mounted = false;

  $: currentTheme = $activeThemeState?.theme;
  $: currentThemeId = currentTheme?.id || "";
  $: isSnowy = currentTheme?.effect === "snow";

  // Greeting shown in the bottom-right message bubble
  type Wish = { emoji: string; title: string; sub: string };
  const WISHES: Record<string, Wish> = {
    christmas: { emoji: "🎄", title: "Merry Christmas!", sub: "Warm wishes & a cozy holiday season" },
    "victory-day": { emoji: "🇧🇩", title: "Happy Victory Day!", sub: "16 December · Bijoy Dibosh" },
    "independence-day": { emoji: "🇧🇩", title: "Happy Independence Day!", sub: "26 March · Shadhinota Dibosh" },
    "new-year": { emoji: "🎆", title: "Happy New Year!", sub: "Here's to a brilliant year ahead" },
    falgun: { emoji: "🌼", title: "Shubho Basanta!", sub: "Pohela Falgun · welcome, spring" },
    boishakh: { emoji: "🎉", title: "Shubho Noboborsho!", sub: "Pohela Boishakh · Bengali New Year" },
    eid: { emoji: "🌙", title: "Eid Mubarak!", sub: "Wishing you peace, joy & barakah" },
    "language-day": { emoji: "🕊️", title: "Amar Ekushey", sub: "21 February · International Mother Language Day" },
    halloween: { emoji: "🎃", title: "Happy Halloween!", sub: "Stay spooky" },
    "durga-puja": { emoji: "🪔", title: "Shubho Sharodiya!", sub: "Durga Puja greetings" },
    holi: { emoji: "🎨", title: "Happy Holi!", sub: "Festival of colours" },
    shakrain: { emoji: "🪁", title: "Shubho Shakrain!", sub: "Poush Sankranti · kites over Old Dhaka" },
    ramadan: { emoji: "🏮", title: "Ramadan Mubarak!", sub: "Wishing you a blessed month" },
    nobanno: { emoji: "🌾", title: "Shubho Nobanno!", sub: "Celebrating the new rice harvest" },
    "rabindra-jayanti": { emoji: "🪶", title: "Shubho Rabindra Jayanti", sub: "25 Boishakh · remembering Kobiguru Tagore" },
    "nazrul-jayanti": { emoji: "🪶", title: "Shubho Nazrul Jayanti", sub: "11 Jaishtha · remembering Bidrohi Kobi Nazrul" },
    "buddha-purnima": { emoji: "🪷", title: "Shubho Buddha Purnima", sub: "May peace and wisdom light your way" },
  };

  // New Year shows the actual year: on 31 Dec it's next year's number
  const newYearWish = (d: Date): Wish => {
    const year = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
    return { emoji: "🎆", title: `Happy New Year ${year}!`, sub: "Here's to a brilliant year ahead ✨" };
  };

  $: wish = currentThemeId === "new-year" ? newYearWish($calendarDate) : WISHES[currentThemeId] || null;

  // Closing the bubble hides it for this occasion for the rest of the session
  let dismissed: Record<string, boolean> = {};
  const dismissKey = (id: string) => "wish_dismissed_" + id;
  $: if (mounted && currentThemeId && !(currentThemeId in dismissed)) {
    try {
      dismissed = { ...dismissed, [currentThemeId]: sessionStorage.getItem(dismissKey(currentThemeId)) === "1" };
    } catch (e) {
      dismissed = { ...dismissed, [currentThemeId]: false };
    }
  }
  const dismissWish = () => {
    dismissed = { ...dismissed, [currentThemeId]: true };
    try {
      sessionStorage.setItem(dismissKey(currentThemeId), "1");
    } catch (e) {}
  };
  $: showWish = mounted && wish && dismissed[currentThemeId] === false;

  const stop = () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  };

  const loop = (ts: number) => {
    // Clamp dt so a backgrounded tab doesn't make everything jump on return
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;
    elapsed += dt;
    if (ctx && effect) {
      ctx.clearRect(0, 0, width, height);
      effect.frame(ctx, dt, elapsed);
    }
    rafId = requestAnimationFrame(loop);
  };

  const start = () => {
    stop();
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    if (!effect) return;
    effect.resize(width, height);
    if (reducedMotion) {
      // One still frame: the vibe without the motion
      for (let i = 0; i < 30; i++) effect.frame(ctx, 0, i * 0.1);
      ctx.clearRect(0, 0, width, height);
      effect.frame(ctx, 0, 3);
      return;
    }
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  };

  const setupCanvas = () => {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx = canvas.getContext("2d");
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  // Swap effect whenever the resolved theme changes (date rollover, ?theme=, etc.)
  $: if (mounted) {
    effect = createAmbientEffect(currentTheme?.effect, { themeId: currentThemeId });
    start();
  }

  let resizeTimer: ReturnType<typeof setTimeout>;
  const handleResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setupCanvas();
      start();
    }, 150);
  };

  const handleVisibility = () => {
    if (document.hidden) stop();
    else if (effect && !reducedMotion && rafId === null) {
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    }
  };

  onMount(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = mq.matches;
    const onMq = () => {
      reducedMotion = mq.matches;
      start();
    };
    mq.addEventListener?.("change", onMq);
    setupCanvas();
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);
    mounted = true;
    return () => mq.removeEventListener?.("change", onMq);
  });

  onDestroy(() => {
    stop();
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
    }
  });
</script>

<!-- Greeting: bold message bubble in the bottom-right corner -->
{#if showWish && wish}
  {#key currentThemeId}
    <div
      class="wish-bubble fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 max-w-[calc(100vw-2rem)] sm:max-w-sm select-none"
      role="status"
    >
      <div
        class="relative rounded-2xl rounded-br-md border border-accent/60 bg-secondary/85 backdrop-blur-md px-5 py-4 pr-10 shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
      >
        <div class="flex items-center gap-3">
          <span class="text-3xl sm:text-4xl leading-none" aria-hidden="true">{wish.emoji}</span>
          <div>
            <p class="text-2xl sm:text-3xl font-bold leading-tight text-primary-foreground">{wish.title}</p>
            <p class="mt-0.5 text-sm sm:text-base text-subtle">{wish.sub}</p>
          </div>
        </div>
        <button
          type="button"
          class="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full text-subtle hover:bg-hover hover:text-primary-foreground transition-colors"
          aria-label="Dismiss greeting"
          on:click={dismissWish}
        >
          ✕
        </button>
        <!-- bubble tail -->
        <span
          class="absolute -bottom-2 right-5 h-4 w-4 rotate-45 border-b border-r border-accent/60 bg-secondary/85"
          aria-hidden="true"
        ></span>
      </div>
    </div>
  {/key}
{/if}

<!-- Canvas for the ambient effect (snow, fireworks, petals, embers, bats, gulal…) -->
<canvas
  bind:this={canvas}
  class="fixed inset-0 pointer-events-none z-0"
  aria-hidden="true"
></canvas>

<!-- ======================================================== -->
<!-- REALISTIC LOW-OPACITY BACKGROUND SCENERY (NON-CARTOON) -->
<!-- ======================================================== -->

<!-- 1. SNOW THEMES (Christmas + Winter): frosted edges and a soft settled-snow drift.
     The falling snow itself (and Christmas' distant bokeh lights) lives on the canvas. -->
{#if isSnowy}
  <div class="frost-vignette fixed inset-0 pointer-events-none z-0" aria-hidden="true"></div>
  <div class="snow-drift fixed inset-x-0 bottom-0 pointer-events-none z-0" aria-hidden="true"></div>
{/if}

<!-- CHRISTMAS: full moon, Santa's sleigh flying across it, and the tree with gifts -->
{#if currentThemeId === "christmas"}
  <div class="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
    <!-- Moon with soft halo and faint maria -->
    <div class="xmas-moon absolute top-6 right-[8%] h-24 w-24 sm:h-36 sm:w-36 rounded-full"></div>

    <!-- Sleigh + reindeer silhouette, rim-lit by the moon -->
    <div class="santa-flight absolute top-0 left-0">
      <svg class="santa-bob w-56 sm:w-80 h-auto" viewBox="100 -58 280 80" fill="#18263d" stroke="#d6e4f5" stroke-opacity="0.55" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round">
        <!-- harness & reins -->
        <path d="M196,-2 L352,-4" fill="none" stroke-width="1"/>
        <path d="M172,-26 Q190,-22 200,-4" fill="none" stroke-width="1"/>
        <!-- reindeer (4), lead at the front -->
        {#each [222, 262, 302, 342] as x, i}
          <g transform="translate({x} {i % 2 ? -2 : 0})">
            <ellipse cx="0" cy="0" rx="14" ry="6"/>
            <path d="M8,-3 Q14,-8 17,-14 L22,-12 Q17,-6 12,1 Z"/>
            <ellipse cx="22" cy="-14" rx="5.5" ry="3" transform="rotate(18 22 -14)"/>
            <path d="M18,-16 L15,-26 M16.5,-21 L12,-24 M15.5,-24 L17,-30 M20,-17 L21,-27 M20.6,-22 L25,-25" fill="none" stroke="#18263d" stroke-width="1.6"/>
            <path d="M18,-16 L15,-26 M16.5,-21 L12,-24 M15.5,-24 L17,-30 M20,-17 L21,-27 M20.6,-22 L25,-25" fill="none" stroke-width="0.5"/>
            <path d="M9,3 L20,7 M7,4 L15,12 M-9,3 L-20,5 M-7,4 L-17,10" fill="none" stroke-width="3.4"/>
            <path d="M9,3 L20,7 M7,4 L15,12 M-9,3 L-20,5 M-7,4 L-17,10" fill="none" stroke="#18263d" stroke-width="2.6"/>
            <path d="M-13,-2 L-17,-5" fill="none" stroke="#18263d" stroke-width="2.4"/>
          </g>
        {/each}
        <!-- the lead one's nose -->
        <circle cx="369" cy="-11" r="1.8" fill="#ff4d4d" stroke="none" class="rudolph-nose"/>
        <!-- sack -->
        <path d="M118,-12 Q112,-34 128,-42 Q140,-46 146,-36 Q150,-24 144,-10 Z"/>
        <!-- Santa -->
        <circle cx="160" cy="-20" r="9"/>
        <circle cx="164" cy="-33" r="5"/>
        <path d="M159,-35 L169,-35 L160,-47 Z"/>
        <circle cx="157.5" cy="-47" r="2"/>
        <path d="M166,-22 L176,-27" fill="none" stroke="#18263d" stroke-width="3"/>
        <!-- sleigh body + curled runner -->
        <path d="M116,-12 L188,-12 Q196,-12 196,-22 L200,-22 Q202,4 186,6 L120,6 Q112,6 116,-12 Z"/>
        <path d="M112,14 L194,14 Q208,14 206,2" fill="none" stroke="#18263d" stroke-width="2.6"/>
        <path d="M112,14 L194,14 Q208,14 206,2" fill="none" stroke-width="0.6"/>
        <path d="M130,6 L128,14 M178,6 L180,14" fill="none" stroke="#18263d" stroke-width="2"/>
      </svg>
    </div>
  </div>

  <!-- Tree with gifts, bottom-left (the greeting bubble lives bottom-right) -->
  <div class="fixed bottom-0 left-1 sm:left-6 z-0 pointer-events-none select-none flex items-end" aria-hidden="true">
    <img
      src="/assets/christmas/tree.png"
      alt=""
      class="tree-glow w-28 sm:w-44 md:w-56 opacity-90"
    />
    <img
      src="/assets/christmas/gift.png"
      alt=""
      class="w-16 sm:w-24 md:w-32 -ml-6 sm:-ml-10 opacity-90 drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]"
    />
  </div>
{/if}

<!-- 2. BANGLADESH VICTORY DAY (16 Dec) & INDEPENDENCE DAY (26 Mar) -->
{#if currentThemeId === "victory-day" || currentThemeId === "independence-day"}
  <!-- Free-floating flag (no pole), top-left -->
  <div class="fixed top-6 left-12 sm:top-10 sm:left-28 pointer-events-none z-0 select-none opacity-90 flag-drift" aria-hidden="true">
    <div class="sm:hidden"><WavingFlag width={110} pole={false} /></div>
    <div class="hidden sm:block"><WavingFlag width={190} pole={false} /></div>
  </div>

  <!-- Jatiyo Smriti Soudho (National Martyrs' Memorial, Savar): seven folded
       triangular planes, red sun behind, mirrored in the lake in front -->
  <div class="fixed bottom-0 left-1/2 -translate-x-1/2 pointer-events-none z-0 select-none w-[340px] sm:w-[560px] opacity-60" aria-hidden="true">
    <svg viewBox="0 0 400 270" class="w-full h-auto">
      <defs>
        <linearGradient id="ss-lit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f1ede4"/>
          <stop offset="1" stop-color="#c9c3b6"/>
        </linearGradient>
        <linearGradient id="ss-shade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#9d978b"/>
          <stop offset="1" stop-color="#6f6a61"/>
        </linearGradient>
        <radialGradient id="ss-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.7" stop-color="#f42a41"/>
          <stop offset="1" stop-color="#f42a41" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="ss-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0.5"/>
          <stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <mask id="ss-reflect-mask"><rect x="0" y="206" width="400" height="64" fill="url(#ss-fade)"/></mask>
        <g id="ss-monument">
          {#each [6, 5, 4, 3, 2, 1, 0] as i}
            <!-- each plane is a fold: lit left face, shaded right face -->
            <polygon points="200,{205 - (186 - i * 20)} {200 - (30 + i * 25)},205 200,205" fill="url(#ss-lit)" stroke="var(--color-primary)" stroke-width="1.2"/>
            <polygon points="200,{205 - (186 - i * 20)} 200,205 {200 + (30 + i * 25)},205" fill="url(#ss-shade)" stroke="var(--color-primary)" stroke-width="1.2"/>
          {/each}
        </g>
      </defs>
      <!-- rising red sun -->
      <circle cx="200" cy="120" r="78" fill="url(#ss-sun)" opacity="0.85"/>
      <use href="#ss-monument"/>
      <!-- grass verge -->
      <rect x="0" y="204" width="400" height="4" fill="#0f5132" opacity="0.9"/>
      <!-- reflection in the lake -->
      <g mask="url(#ss-reflect-mask)">
        <g transform="translate(0 412) scale(1 -1)" opacity="0.6"><use href="#ss-monument"/></g>
        <circle cx="200" cy="292" r="78" fill="url(#ss-sun)" opacity="0.4"/>
      </g>
    </svg>
  </div>
{/if}

<!-- SHAKRAIN: Old Dhaka rooftop silhouettes (kites fly on the canvas) -->
{#if currentThemeId === "shakrain"}
  <div class="fixed bottom-0 inset-x-0 pointer-events-none z-0 select-none opacity-70" aria-hidden="true">
    <svg viewBox="0 0 1200 160" preserveAspectRatio="none" class="w-full h-24 sm:h-36">
      <defs>
        <linearGradient id="sk-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f97316" stop-opacity="0"/>
          <stop offset="1" stop-color="#f97316" stop-opacity="0.25"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1200" height="160" fill="url(#sk-dusk)"/>
      <path fill="#070b16" d="M0,160 L0,92 L60,92 L60,70 L78,70 L78,58 L96,58 L96,70 L140,70 L140,96 L210,96 L210,64 L232,64 L232,52 L256,52 L256,64 L300,64 L300,88 L360,88 L360,56 L372,56 L372,40 L392,40 L392,56 L430,56 L430,100 L500,100 L500,74 L540,74 L540,60 L556,60 L556,74 L610,74 L610,90 L680,90 L680,50 L700,50 L700,36 L724,36 L724,50 L760,50 L760,96 L830,96 L830,70 L880,70 L880,58 L900,58 L900,70 L940,70 L940,86 L1010,86 L1010,62 L1026,62 L1026,46 L1048,46 L1048,62 L1090,62 L1090,98 L1150,98 L1150,76 L1200,76 L1200,160 Z"/>
      <!-- rooftop people flying kites, water tanks & railings -->
      <g fill="#070b16">
        <rect x="80" y="48" width="12" height="10" rx="2"/><rect x="376" y="30" width="12" height="10" rx="2"/>
        <rect x="704" y="26" width="14" height="10" rx="2"/><rect x="1030" y="36" width="12" height="10" rx="2"/>
        <circle cx="270" cy="40" r="4"/><rect x="267" y="44" width="6" height="12"/>
        <circle cx="590" cy="48" r="4"/><rect x="587" y="52" width="6" height="12"/>
        <circle cx="960" cy="58" r="4"/><rect x="957" y="62" width="6" height="12"/>
      </g>
      <g fill="#ffcf70" opacity="0.55">
        {#each [[110, 110], [170, 120], [250, 100], [330, 112], [470, 124], [520, 104], [640, 118], [790, 120], [860, 106], [980, 116], [1110, 124], [1170, 112]] as [x, y]}
          <rect x={x} y={y} width="8" height="10"/>
        {/each}
      </g>
    </svg>
  </div>
{/if}

<!-- RAMADAN & EID-style crescent; BUDDHA PURNIMA full moon -->
{#if currentThemeId === "ramadan"}
  <div class="fixed top-10 right-6 sm:top-14 sm:right-20 pointer-events-none z-0 select-none opacity-80" aria-hidden="true">
    <svg class="w-20 h-20 sm:w-28 sm:h-28 drop-shadow-[0_0_24px_rgba(253,230,138,0.45)]" viewBox="0 0 100 100">
      <path d="M62,12 C36,16 22,40 28,64 C34,84 56,94 76,86 C56,84 42,68 44,48 C46,30 54,18 62,12 Z" fill="#fde68a"/>
    </svg>
  </div>
{/if}
{#if currentThemeId === "buddha-purnima"}
  <div class="bp-moon fixed top-8 right-[10%] h-24 w-24 sm:h-36 sm:w-36 rounded-full pointer-events-none z-0" aria-hidden="true"></div>
{/if}

<!-- NOBANNO: ripe paddy stalks bending in the corner -->
{#if currentThemeId === "nobanno"}
  <div class="fixed bottom-0 left-0 pointer-events-none z-0 select-none opacity-70 paddy-sway origin-bottom-left" aria-hidden="true">
    <svg class="w-56 h-56 sm:w-80 sm:h-80" viewBox="0 0 200 200">
      {#each [[20, 60, -0.9], [40, 40, -0.6], [62, 30, -0.3], [84, 36, 0.1], [104, 52, 0.4], [124, 70, 0.7]] as [x, top, bend], k}
        <path d="M{x},200 Q{x + bend * 20},{top + 60} {x + bend * 60},{top}" stroke="#8a9a3a" stroke-width="2" fill="none"/>
        <path d="M{x},200 Q{x - 14},{150 - k * 4} {x - 26 + k * 6},{120 - k * 6}" stroke="#6b7d2a" stroke-width="2.5" fill="none"/>
        {#each Array(8) as _, j}
          <ellipse cx={x + bend * 60 * (1 - j * 0.08) + (j % 2 ? 4 : -4)} cy={top + j * 7} rx="2.6" ry="5" fill={j % 3 ? "#e9c46a" : "#d4a373"} transform="rotate({bend * 30 + (j % 2 ? 25 : -25)} {x + bend * 60 * (1 - j * 0.08) + (j % 2 ? 4 : -4)} {top + j * 7})"/>
        {/each}
      {/each}
    </svg>
  </div>
{/if}

<!-- POHELA BOISHAKH: festive paper bunting strung across the top -->
{#if currentThemeId === "boishakh"}
  <div class="fixed top-0 inset-x-0 pointer-events-none z-0 select-none opacity-80 bunting-sway" aria-hidden="true">
    <svg viewBox="0 0 1200 80" preserveAspectRatio="none" class="w-full h-12 sm:h-16">
      <path d="M0,8 Q300,48 600,8 Q900,48 1200,8" stroke="#e7e5e4" stroke-width="1.2" fill="none" opacity="0.6"/>
      {#each Array(24) as _, i}
        {@const x = i * 50 + 25}
        {@const y = 8 + 40 * Math.sin(((x % 600) / 600) * Math.PI) * 0.75}
        <polygon points="{x - 15},{y} {x + 15},{y} {x},{y + 30}" fill={["#e11d48", "#f8fafc", "#fbbf24", "#16a34a"][i % 4]} opacity="0.9"/>
      {/each}
    </svg>
  </div>
{/if}

<!-- POHELA FALGUN: marigold (genda) garland swags across the top -->
{#if currentThemeId === "falgun"}
  <div class="fixed top-0 inset-x-0 pointer-events-none z-0 select-none opacity-75 bunting-sway" aria-hidden="true">
    <svg viewBox="0 0 1200 70" preserveAspectRatio="none" class="w-full h-10 sm:h-14">
      {#each Array(60) as _, i}
        {@const x = i * 20 + 10}
        {@const y = 6 + 44 * Math.sin(((x % 400) / 400) * Math.PI) * 0.8}
        <circle cx={x} cy={y} r="8" fill={i % 3 === 0 ? "#f97316" : "#fbbf24"}/>
        <circle cx={x} cy={y} r="4" fill={i % 3 === 0 ? "#ea580c" : "#f59e0b"}/>
      {/each}
    </svg>
  </div>
{/if}

<!-- 3. POHELA FALGUN (13-14 Feb): Botanical Yellow Marigold Blossoms -->
{#if currentThemeId === "falgun"}
  <div class="fixed bottom-0 left-0 pointer-events-none z-0 opacity-15 select-none">
    <svg class="w-48 h-48 sm:w-72 sm:h-72" viewBox="0 0 200 200">
      <!-- Stems and realistic foliage -->
      <path d="M10,200 Q40,140 65,110 Q90,80 130,70" stroke="#15803d" stroke-width="4.5" fill="none"/>
      <path d="M35,150 Q60,140 80,155" stroke="#16a34a" stroke-width="3" fill="none"/>
      <!-- Realistic Marigold Flower Bloom (multi-tier layered petals) -->
      <g transform="translate(80, 105)">
        {#each [0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336] as rot}
          <ellipse cx="0" cy="-22" rx="9" ry="16" transform="rotate({rot} 0 0)" fill="#facc15" opacity="0.85"/>
          <ellipse cx="0" cy="-15" rx="7" ry="12" transform="rotate({rot + 12} 0 0)" fill="#f59e0b" opacity="0.9"/>
          <ellipse cx="0" cy="-8" rx="5" ry="9" transform="rotate({rot + 6} 0 0)" fill="#ea580c" opacity="0.95"/>
        {/each}
        <circle cx="0" cy="0" r="10" fill="#b45309"/>
      </g>
      <!-- Secondary Bloom -->
      <g transform="translate(145, 80)">
        {#each [0, 36, 72, 108, 144, 180, 216, 252, 288, 324] as rot}
          <ellipse cx="0" cy="-14" rx="7" ry="11" transform="rotate({rot} 0 0)" fill="#fde047" opacity="0.9"/>
          <ellipse cx="0" cy="-9" rx="5" ry="8" transform="rotate({rot + 18} 0 0)" fill="#f59e0b"/>
        {/each}
        <circle cx="0" cy="0" r="7" fill="#b45309"/>
      </g>
    </svg>
  </div>
{/if}

<!-- 4. POHELA BOISHAKH (14 Apr): Mangal Shobhajatra Traditional Folk Art Backdrop -->
{#if currentThemeId === "boishakh"}
  <div class="fixed bottom-2 left-2 sm:bottom-6 sm:left-10 pointer-events-none z-0 opacity-12 select-none flex items-end gap-4 sm:gap-8">
    <!-- Traditional Shobhajatra Folk Owl (প্যাঁচা) Mask Silhouette & Linework -->
    <svg class="w-20 h-28 sm:w-32 sm:h-44 fill-none stroke-primary-foreground" viewBox="0 0 90 120" stroke-width="2.5">
      <!-- Owl Outline -->
      <path d="M15,40 L24,12 L40,28 L50,28 L66,12 L75,40 Q80,75 70,105 Q45,120 20,105 Q10,75 15,40 Z"/>
      <!-- Eyes -->
      <circle cx="32" cy="50" r="15"/>
      <circle cx="32" cy="50" r="7" fill="currentColor"/>
      <circle cx="58" cy="50" r="15"/>
      <circle cx="58" cy="50" r="7" fill="currentColor"/>
      <!-- Beak -->
      <polygon points="45,62 39,76 51,76" fill="currentColor"/>
      <!-- Bengali Alpana Feather Textures -->
      <path d="M24,88 Q45,100 66,88 M28,98 Q45,108 62,98"/>
    </svg>

    <!-- Traditional Royal Bengal Tiger Mask Linework (বাঘের মুখোশ) -->
    <svg class="w-28 h-32 sm:w-44 sm:h-52 fill-none stroke-primary-foreground" viewBox="0 0 110 120" stroke-width="2.5">
      <!-- Ears -->
      <polygon points="15,35 28,8 42,28"/>
      <polygon points="68,28 82,8 95,35"/>
      <!-- Head Contour -->
      <path d="M18,38 Q55,18 92,38 Q104,80 88,106 Q55,118 22,106 Q6,80 18,38 Z"/>
      <!-- Authentic Tiger Stripes -->
      <path d="M55,24 L55,44 M46,30 L35,38 M64,30 L75,38 M20,56 L38,60 M90,56 L72,60 M20,76 L36,74 M90,76 L74,74" stroke-width="3" stroke-linecap="round"/>
      <!-- Eyes -->
      <ellipse cx="38" cy="54" rx="10" ry="7"/>
      <circle cx="38" cy="54" r="4" fill="currentColor"/>
      <ellipse cx="72" cy="54" rx="10" ry="7"/>
      <circle cx="72" cy="54" r="4" fill="currentColor"/>
      <!-- Nose & Mouth -->
      <polygon points="55,66 48,78 62,78" fill="currentColor"/>
      <path d="M42,82 Q55,94 68,82"/>
    </svg>
  </div>
{/if}

<!-- 5. EID: Realistic Mosque Architecture Silhouette & Glowing Crescent Moon -->
{#if currentThemeId === "eid"}
  <!-- Realistic Crescent Moon & Celestial Earthshine in Upper Sky -->
  <div class="fixed top-8 right-6 sm:top-14 sm:right-16 pointer-events-none z-0 opacity-20 select-none">
    <svg class="w-20 h-20 sm:w-32 sm:h-32 drop-shadow-[0_0_25px_rgba(251,191,36,0.6)]" viewBox="0 0 100 100">
      <!-- Soft moon aura -->
      <circle cx="50" cy="50" r="38" fill="#ffd166" opacity="0.1"/>
      <!-- Realistic Golden Crescent Moon -->
      <path d="M60,15 C38,18 24,38 28,60 C32,76 48,88 66,82 C52,82 38,70 40,50 C42,32 55,20 60,15 Z" fill="#fbbf24"/>
      <!-- Celestial 5-point Star -->
      <polygon points="70,32 72,39 79,39 74,43 76,50 70,45 64,50 66,43 61,39 68,39" fill="#fef08a"/>
    </svg>
  </div>

  <!-- Realistic Grand Mosque Architectural Skyline spanning lower horizon -->
  <div class="fixed bottom-0 inset-x-0 pointer-events-none z-0 opacity-12 select-none">
    <svg class="w-full h-36 sm:h-56 fill-primary-foreground" viewBox="0 0 1200 240" preserveAspectRatio="none">
      <!-- Domes, Minarets, Arches & Finials -->
      <path d="M0,240 L0,200 
        L90,200 L95,80 L102,68 L105,35 L108,68 L115,80 L120,200 
        L240,200 Q320,110 400,200 
        L480,200 L485,60 L492,48 L495,20 L498,48 L505,60 L510,200
        L540,200 Q620,90 700,200 
        L760,200 L765,70 L772,58 L775,25 L778,58 L785,70 L790,200 
        L860,200 Q940,110 1020,200 
        L1080,200 L1085,80 L1092,68 L1095,35 L1098,68 L1105,80 L1110,200 
        L1200,200 L1200,240 Z"/>
    </svg>
  </div>
{/if}

<!-- 6. INTERNATIONAL MOTHER LANGUAGE DAY (21 Feb): Shaheed Minar Architectural Elevation -->
{#if currentThemeId === "language-day"}
  <div class="fixed bottom-0 left-4 sm:left-16 pointer-events-none z-0 opacity-15 select-none">
    <svg class="w-52 h-48 sm:w-80 sm:h-72" viewBox="0 0 220 200">
      <!-- Red Memorial Disc behind center canopy -->
      <circle cx="110" cy="95" r="46" fill="#dc2626" opacity="0.8"/>
      <!-- Shaheed Minar Central Column Structure -->
      <rect x="98" y="40" width="24" height="145" fill="#f3f4f6" rx="2"/>
      <path d="M98,40 C98,22 122,22 122,40 Z" fill="#f3f4f6"/>
      <!-- Intermediate supporting pillars -->
      <rect x="70" y="75" width="18" height="110" fill="#e5e7eb" rx="2"/>
      <rect x="132" y="75" width="18" height="110" fill="#e5e7eb" rx="2"/>
      <!-- Outer supporting pillars -->
      <rect x="44" y="105" width="16" height="80" fill="#d1d5db" rx="2"/>
      <rect x="160" y="105" width="16" height="80" fill="#d1d5db" rx="2"/>
      <!-- Monument Platform Steps -->
      <rect x="18" y="185" width="184" height="15" fill="#9ca3af" rx="2"/>
    </svg>
  </div>
{/if}

<!-- 7. DURGA PUJA: Realistic Autumn Kashful Plumes -->
{#if currentThemeId === "durga-puja"}
  <div class="fixed bottom-0 left-4 sm:left-16 pointer-events-none z-0 opacity-14 select-none">
    <svg class="w-36 h-52 sm:w-56 sm:h-72" viewBox="0 0 140 200">
      <path d="M25,200 Q40,110 50,35" stroke="#65a30d" stroke-width="2.5" fill="none"/>
      <path d="M48,200 Q65,120 80,50" stroke="#65a30d" stroke-width="2.5" fill="none"/>
      <path d="M15,200 Q30,130 36,80" stroke="#65a30d" stroke-width="2" fill="none"/>
      <!-- Realistic Feathery Plumes of Kashful -->
      <ellipse cx="50" cy="50" rx="9" ry="28" transform="rotate(10 50 50)" fill="#ffffff" opacity="0.9"/>
      <ellipse cx="80" cy="65" rx="10" ry="32" transform="rotate(14 80 65)" fill="#ffffff" opacity="0.9"/>
      <ellipse cx="36" cy="90" rx="8" ry="22" transform="rotate(6 36 90)" fill="#ffffff" opacity="0.85"/>
    </svg>
  </div>
{/if}

<!-- 8. HALLOWEEN: Realistic Nocturnal Bats & Carved Jack-o'-Lantern Silhouette -->
{#if currentThemeId === "halloween"}
  <div class="fixed bottom-4 left-4 sm:bottom-8 sm:left-12 pointer-events-none z-0 opacity-14 select-none flex items-end gap-3">
    <svg class="w-22 h-22 sm:w-32 sm:h-32 fill-primary-foreground" viewBox="0 0 90 90">
      <!-- Pumpkin Silhouette -->
      <ellipse cx="45" cy="54" rx="38" ry="30" opacity="0.85"/>
      <ellipse cx="45" cy="54" rx="25" ry="30"/>
      <!-- Stem -->
      <path d="M42,26 C42,18 50,15 52,10 C50,16 47,22 46,26 Z"/>
      <!-- Carved Face (hollowed out with background color) -->
      <polygon points="30,44 38,50 30,52" fill="#0b0910"/>
      <polygon points="60,44 52,50 60,52" fill="#0b0910"/>
      <polygon points="45,52 41,58 49,58" fill="#0b0910"/>
      <path d="M28,62 Q45,76 62,62 Q55,70 51,66 Q45,72 39,66 Q35,70 28,62 Z" fill="#0b0910"/>
    </svg>
  </div>
{/if}

<style>
  /* Cold breath on the glass: faint icy haze creeping in from the edges */
  .frost-vignette {
    background:
      radial-gradient(ellipse 120% 80% at 50% 50%, transparent 62%, rgba(200, 225, 255, 0.05) 85%, rgba(220, 235, 255, 0.09) 100%);
  }

  /* Settled snow along the bottom — layered soft mounds, not a flat bar */
  .snow-drift {
    height: 9vh;
    min-height: 48px;
    opacity: 0.1;
    background:
      radial-gradient(ellipse 30% 100% at 12% 100%, #f4f8ff 40%, transparent 72%),
      radial-gradient(ellipse 26% 80% at 38% 100%, #eef4fc 40%, transparent 72%),
      radial-gradient(ellipse 34% 110% at 66% 100%, #f4f8ff 40%, transparent 72%),
      radial-gradient(ellipse 24% 75% at 90% 100%, #eef4fc 40%, transparent 72%);
    filter: blur(2px);
  }

  .bp-moon {
    background:
      radial-gradient(circle at 36% 40%, rgba(170, 160, 140, 0.3) 0 10%, transparent 11%),
      radial-gradient(circle at 62% 60%, rgba(170, 160, 140, 0.25) 0 13%, transparent 14%),
      radial-gradient(circle at 40% 40%, #fffdf2, #f6edd0 60%, #e2d4aa);
    box-shadow: 0 0 60px 18px rgba(255, 236, 180, 0.2);
    opacity: 0.9;
  }

  .paddy-sway {
    animation: paddySway 5s ease-in-out infinite alternate;
  }
  @keyframes paddySway {
    from {
      transform: rotate(-1.5deg);
    }
    to {
      transform: rotate(1.5deg);
    }
  }

  .bunting-sway {
    transform-origin: top center;
    animation: buntingSway 4s ease-in-out infinite alternate;
  }
  @keyframes buntingSway {
    from {
      transform: translateY(-2px) skewX(-0.6deg);
    }
    to {
      transform: translateY(2px) skewX(0.6deg);
    }
  }

  /* free-floating flag bobs gently in the breeze */
  .flag-drift {
    animation: flagDrift 6s ease-in-out infinite alternate;
  }
  @keyframes flagDrift {
    from {
      transform: translateY(-3px) rotate(-1deg);
    }
    to {
      transform: translateY(4px) rotate(1deg);
    }
  }

  /* Greeting bubble pops up from the corner */
  .wish-bubble {
    animation: wishIn 600ms cubic-bezier(0.2, 0.9, 0.3, 1.2) 400ms both;
    transform-origin: bottom right;
  }
  @keyframes wishIn {
    from {
      opacity: 0;
      transform: translateY(16px) scale(0.92);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .xmas-moon {
    background:
      radial-gradient(circle at 34% 38%, rgba(160, 170, 185, 0.35) 0 9%, transparent 10%),
      radial-gradient(circle at 60% 62%, rgba(160, 170, 185, 0.28) 0 12%, transparent 13%),
      radial-gradient(circle at 66% 30%, rgba(160, 170, 185, 0.22) 0 6%, transparent 7%),
      radial-gradient(circle at 40% 40%, #fffdf2, #f1ecd6 60%, #d9d2b8);
    box-shadow:
      0 0 40px 10px rgba(255, 248, 220, 0.18),
      0 0 120px 40px rgba(200, 220, 255, 0.08);
    opacity: 0.85;
  }

  /* Sleigh crosses the sky (and the moon) every ~30s */
  .santa-flight {
    animation: santaFlight 30s linear infinite;
    animation-delay: -6s;
    will-change: transform;
  }
  @keyframes santaFlight {
    0% {
      transform: translate(-40vw, 34vh) rotate(-8deg);
    }
    70% {
      transform: translate(110vw, -4vh) rotate(-8deg);
    }
    100% {
      transform: translate(110vw, -4vh) rotate(-8deg);
    }
  }
  .santa-bob {
    animation: santaBob 2.4s ease-in-out infinite alternate;
  }
  @keyframes santaBob {
    from {
      transform: translateY(-4px);
    }
    to {
      transform: translateY(4px);
    }
  }
  .rudolph-nose {
    filter: drop-shadow(0 0 3px #ff4d4d);
    animation: nose 1.6s ease-in-out infinite alternate;
  }
  @keyframes nose {
    from {
      opacity: 0.6;
    }
    to {
      opacity: 1;
    }
  }

  .tree-glow {
    filter: drop-shadow(0 0 18px rgba(255, 200, 120, 0.18)) drop-shadow(0 6px 14px rgba(0, 0, 0, 0.35));
  }

  @media (prefers-reduced-motion: reduce) {
    .santa-flight,
    .santa-bob,
    .wish-bubble {
      animation: none;
    }
    .santa-flight {
      transform: translate(55vw, 14vh) rotate(-8deg);
    }
  }
</style>
