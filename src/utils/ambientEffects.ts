/**
 * Ambient canvas effects for occasion themes.
 *
 * Goal: "real-world" motion, not cartoon sprites — depth layers, soft edges,
 * wind gusts, drag, gravity, flicker. Everything is time-based (dt in seconds),
 * so it runs at the same speed on 60Hz and 120Hz screens.
 */

export type EffectKind =
  | "snow"
  | "confetti"
  | "fireworks"
  | "bats"
  | "petals"
  | "gulal"
  | "stars"
  | "sparkles"
  | "bangla-letters"
  | "kites"
  | "lanterns"
  | "grains"
  | "none";

export interface EffectOptions {
  /** Theme id, used for per-occasion palettes / extras (e.g. Christmas bokeh lights). */
  themeId: string;
}

export interface AmbientEffect {
  resize(width: number, height: number): void;
  /** Advance by dt seconds and draw. */
  frame(ctx: CanvasRenderingContext2D, dt: number, time: number): void;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(arr: T[]): T => arr[(Math.random() * arr.length) | 0];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Smooth pseudo-noise from a few incommensurate sines — good enough for wind. */
const softNoise = (t: number, seed = 0) =>
  (Math.sin(t * 0.31 + seed) * 0.5 +
    Math.sin(t * 0.73 + seed * 1.7) * 0.3 +
    Math.sin(t * 1.37 + seed * 2.3) * 0.2);

/** Pre-rendered soft round sprite (radial falloff), tinted. Drawing images is much cheaper than gradients per particle. */
function softDot(color: string, size = 64, hardness = 0.35): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, color);
  grad.addColorStop(hardness, color);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function withAlpha(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/* ------------------------------------------------------------------ */
/* SNOW — three depth layers, wind gusts, sway, bokeh near-camera flakes */
/* ------------------------------------------------------------------ */
function snow(opts: EffectOptions): AmbientEffect {
  let w = 0;
  let h = 0;
  type Flake = { x: number; y: number; z: number; r: number; phase: number; sway: number; spin: number };
  let flakes: Flake[] = [];
  const sharp = softDot("rgba(255,255,255,1)", 64, 0.45);
  const bokeh = softDot("rgba(220,235,255,1)", 64, 0.05);

  // Christmas gets warm out-of-focus string lights in the distance
  type Light = { x: number; y: number; r: number; phase: number; speed: number; sprite: HTMLCanvasElement };
  let lights: Light[] = [];
  const lightSprites = opts.themeId === "christmas"
    ? ["#ffb347", "#ff6b6b", "#ffd27f", "#9fd8ff", "#ff8f70"].map((c) => softDot(c, 96, 0.0))
    : [];

  const spawn = (anywhere: boolean): Flake => {
    // z: 0 = far away (tiny, slow, faint), 1 = right in front of the "lens"
    const z = Math.pow(Math.random(), 1.8);
    const near = z > 0.92;
    return {
      x: rand(-50, w + 50),
      y: anywhere ? rand(-20, h) : rand(-60, -10),
      z,
      r: near ? rand(5, 10) : 0.6 + z * 2.6,
      phase: rand(0, Math.PI * 2),
      sway: rand(0.6, 1.6),
      spin: rand(0.4, 1.2),
    };
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      const count = clamp(Math.round((w * h) / 7000), 60, 260);
      flakes = Array.from({ length: count }, () => spawn(true));
      lights = lightSprites.length
        ? Array.from({ length: clamp(Math.round(w / 90), 8, 20) }, (_: unknown, i: number): Light => ({
            x: (i + rand(0.1, 0.9)) * (w / clamp(Math.round(w / 90), 8, 20)),
            y: rand(h * 0.02, h * 0.22),
            r: rand(18, 42),
            phase: rand(0, Math.PI * 2),
            speed: rand(0.4, 1.1),
            sprite: pick(lightSprites),
          }))
        : [];
    },
    frame(ctx, dt, t) {
      // Distant warm bokeh lights (drawn first, behind the snow)
      for (const l of lights) {
        const a = 0.1 + 0.07 * Math.sin(t * l.speed + l.phase);
        ctx.globalAlpha = a;
        ctx.drawImage(l.sprite, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      }

      // Global wind: slow drifting breeze + occasional gust
      const wind = 14 * softNoise(t * 0.15, 1) + 22 * Math.max(0, softNoise(t * 0.4, 7) - 0.35);

      for (const f of flakes) {
        const fall = 14 + f.z * 52; // terminal velocity grows with size
        f.phase += dt * f.spin;
        f.x += (wind * (0.3 + f.z) + Math.sin(f.phase) * 10 * f.sway * (0.4 + f.z)) * dt;
        f.y += fall * dt;

        if (f.y > h + 20 || f.x < -80 || f.x > w + 80) {
          Object.assign(f, spawn(false));
          if (wind > 8) f.x = rand(-60, w * 0.8); // keep the screen filled while it's gusting
        }

        const isBokeh = f.r > 4.5;
        ctx.globalAlpha = isBokeh ? 0.12 : 0.25 + f.z * 0.6;
        const s = f.r * 2 * (isBokeh ? 2.4 : 1.6);
        ctx.drawImage(isBokeh ? bokeh : sharp, f.x - s / 2, f.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ------------------------------------------------------------------ */
/* FIREWORKS — salvos of peony / ring / willow / crackle shells, sky   */
/* flashes, glowing heads with streaks, plus falling gold glitter      */
/* ------------------------------------------------------------------ */
function fireworks(): AmbientEffect {
  let w = 0;
  let h = 0;
  type Spark = {
    x: number; y: number; vx: number; vy: number; life: number; max: number;
    color: string; sprite: HTMLCanvasElement; drag: number; grav: number; size: number; crackle: boolean;
  };
  type Rocket = { x: number; y: number; vx: number; vy: number; targetY: number; type: number; color: string };
  type Flash = { x: number; y: number; life: number; color: string };
  let sparks: Spark[] = [];
  let rockets: Rocket[] = [];
  let flashes: Flash[] = [];
  let nextLaunch = 0.2;
  let nextSalvo = 4;
  const palette = ["#ffd166", "#ff4d6d", "#f9f871", "#4cc9f0", "#c77dff", "#ffffff", "#ff9f1c", "#06d6a0", "#ff70a6"];
  const sprites: Record<string, HTMLCanvasElement> = {};
  const spriteFor = (c: string) => (sprites[c] ||= softDot(c, 32, 0.2));
  const gold = "#ffcf70";

  // gentle falling glitter for that party vibe
  type Glitter = { x: number; y: number; vy: number; phase: number; color: string };
  let glitter: Glitter[] = [];

  const launch = (x = rand(w * 0.08, w * 0.92)) => {
    const targetY = rand(h * 0.08, h * 0.45);
    // velocity needed to reach the target height under gravity g=160
    const vy = -Math.sqrt(2 * 160 * (h - targetY)) * rand(0.95, 1.05);
    rockets.push({ x, y: h + 10, vx: rand(-25, 25), vy, targetY, type: (Math.random() * 4) | 0, color: pick(palette) });
  };

  const explode = (r: Rocket) => {
    const { x, y, color } = r;
    flashes.push({ x, y, life: 0, color });
    const second = pick(palette);
    const add = (vx: number, vy: number, c: string, extra: Partial<Spark> = {}) =>
      sparks.push({ x, y, vx, vy, life: 0, max: rand(1.4, 2.4), color: c, sprite: spriteFor(c), drag: 0.25, grav: 70, size: 2.2, crackle: false, ...extra });

    if (r.type === 0) {
      // Peony: full sphere, two-tone
      const n = (rand(110, 160)) | 0;
      const power = rand(170, 260);
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2);
        const s = power * Math.cbrt(Math.random()); // fills a sphere, not just a shell
        add(Math.cos(a) * s, Math.sin(a) * s, i % 3 ? color : second);
      }
    } else if (r.type === 1) {
      // Ring + core
      const n = 90;
      const power = rand(190, 250);
      const tilt = rand(0.35, 1);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        add(Math.cos(a) * power, Math.sin(a) * power * tilt, color);
      }
      for (let i = 0; i < 30; i++) {
        const a = rand(0, Math.PI * 2);
        add(Math.cos(a) * rand(20, 80), Math.sin(a) * rand(20, 80), second);
      }
    } else if (r.type === 2) {
      // Willow: long golden falling strands
      const n = 120;
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2);
        const s = rand(90, 200);
        add(Math.cos(a) * s, Math.sin(a) * s, gold, { max: rand(2.8, 4), drag: 0.45, grav: 45, size: 1.8 });
      }
    } else {
      // Crackle: bright burst that ends in glittering pops
      const n = 120;
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2);
        const s = rand(120, 240);
        add(Math.cos(a) * s, Math.sin(a) * s, i % 2 ? "#ffffff" : color, { crackle: true, max: rand(1.2, 1.9) });
      }
    }
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      glitter = Array.from({ length: clamp(Math.round(w / 18), 30, 90) }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        vy: rand(14, 34),
        phase: rand(0, Math.PI * 2),
        color: pick(["#ffd166", "#fff3c4", "#ffffff", "#ffcf70"]),
      }));
    },
    frame(ctx, dt, t) {
      // launches: steady rhythm + a salvo every few seconds
      nextLaunch -= dt;
      nextSalvo -= dt;
      if (nextLaunch <= 0) {
        nextLaunch = rand(0.45, 1.2);
        launch();
      }
      if (nextSalvo <= 0) {
        nextSalvo = rand(6, 10);
        const n = (rand(3, 6)) | 0;
        for (let i = 0; i < n; i++) launch(w * ((i + 0.5) / n) + rand(-30, 30));
      }

      ctx.globalCompositeOperation = "lighter";

      // sky flashes light up the background for a moment
      flashes = flashes.filter((f) => {
        f.life += dt;
        const k = 1 - f.life / 0.5;
        if (k <= 0) return false;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, Math.max(w, h) * 0.45);
        g.addColorStop(0, withAlpha(f.color, 0.16 * k));
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        return true;
      });

      // rockets with sparkling tails
      ctx.lineCap = "round";
      rockets = rockets.filter((r) => {
        r.vy += 160 * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = "rgba(255,210,150,0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.vx * 0.05, r.y - r.vy * 0.05);
        ctx.stroke();
        ctx.drawImage(spriteFor("#ffe0b0"), r.x - 4, r.y - 4, 8, 8);
        if (Math.random() < 0.6) {
          sparks.push({ x: r.x, y: r.y, vx: rand(-15, 15), vy: rand(10, 40), life: 0, max: rand(0.3, 0.7), color: "#ffb870", sprite: spriteFor("#ffb870"), drag: 0.3, grav: 60, size: 1.2, crackle: false });
        }
        if (r.vy >= -15 || r.y <= r.targetY) {
          explode(r);
          return false;
        }
        return true;
      });

      // sparks: streak + glowing head
      sparks = sparks.filter((p) => {
        p.life += dt;
        if (p.life > p.max) return false;
        const drag = Math.pow(p.drag, dt);
        p.vx *= drag;
        p.vy = p.vy * drag + p.grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = 1 - p.life / p.max;
        let a = Math.min(1, k * 1.6);
        if (p.crackle && k < 0.4) a *= Math.random() < 0.45 ? 1.4 : 0.05; // pop-pop glitter
        else if (k < 0.25) a *= 0.6 + Math.random() * 0.4;
        ctx.globalAlpha = clamp(a, 0, 1);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * (0.5 + k * 0.5);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06);
        ctx.stroke();
        const s = p.size * 5 * (0.6 + k * 0.4);
        ctx.drawImage(p.sprite, p.x - s / 2, p.y - s / 2, s, s);
        return true;
      });

      // glitter twinkles as it drifts down
      for (const g of glitter) {
        g.y += g.vy * dt;
        g.phase += dt * 6;
        g.x += Math.sin(g.phase * 0.3) * 6 * dt;
        if (g.y > h + 5) {
          g.y = -5;
          g.x = rand(0, w);
        }
        ctx.globalAlpha = 0.25 + 0.35 * Math.max(0, Math.sin(g.phase));
        ctx.drawImage(spriteFor(g.color), g.x - 2.5, g.y - 2.5, 5, 5);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      void t;
    },
  };
}

/* ------------------------------------------------------------------ */
/* KITES — Shakrain over Old Dhaka: kites tugging on their strings     */
/* ------------------------------------------------------------------ */
function kites(): AmbientEffect {
  let w = 0;
  let h = 0;
  type Kite = { ax: number; ay: number; len: number; size: number; phase: number; speed: number; c1: string; c2: string; z: number };
  let list: Kite[] = [];
  const colors = [
    ["#e11d48", "#fbbf24"], ["#2563eb", "#f8fafc"], ["#16a34a", "#facc15"], ["#9333ea", "#f472b6"],
    ["#f97316", "#1e293b"], ["#0ea5e9", "#ef4444"], ["#facc15", "#dc2626"],
  ];
  return {
    resize(width, height) {
      w = width;
      h = height;
      const n = clamp(Math.round(w / 170), 4, 10);
      list = Array.from({ length: n }, (_, i) => {
        const z = rand(0.45, 1);
        const [c1, c2] = pick(colors);
        return {
          ax: (i + rand(0.2, 0.8)) * (w / n), // anchor = rooftop below the screen
          ay: h + rand(40, 200),
          len: rand(h * 0.65, h * 1.05),
          size: rand(18, 34) * z,
          phase: rand(0, Math.PI * 2),
          speed: rand(0.5, 1.1),
          c1,
          c2,
          z,
        };
      });
    },
    frame(ctx, dt, t) {
      const wind = softNoise(t * 0.2, 4);
      for (const k of list) {
        k.phase += dt * k.speed;
        const lean = 0.25 * wind + 0.22 * Math.sin(k.phase * 0.7);
        const kx = k.ax + Math.sin(lean) * k.len * 0.5 + Math.sin(k.phase * 1.9) * 8;
        const ky = k.ay - Math.cos(lean) * k.len + Math.cos(k.phase * 2.3) * 6;
        // sagging string (manja)
        ctx.globalAlpha = 0.25 * k.z;
        ctx.strokeStyle = "#f5f5f4";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(kx, ky + k.size * 0.6);
        ctx.quadraticCurveTo((kx + k.ax) / 2 + 40 * wind, (ky + k.ay) / 2 + 60, k.ax, k.ay);
        ctx.stroke();
        // diamond kite (patang) with a spine, a bow and a little tail
        const s = k.size;
        const tilt = Math.sin(k.phase * 1.3) * 0.25 + lean * 0.6;
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(tilt);
        ctx.globalAlpha = 0.55 + 0.35 * k.z;
        ctx.fillStyle = k.c1;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.8, 0);
        ctx.lineTo(0, s * 0.75);
        ctx.lineTo(-s * 0.8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = k.c2;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.8, 0);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        // light from above: subtle shading on the lower half
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.beginPath();
        ctx.moveTo(-s * 0.8, 0);
        ctx.lineTo(s * 0.8, 0);
        ctx.lineTo(0, s * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(60,40,20,0.6)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(0, s * 0.75);
        ctx.moveTo(-s * 0.8, 0);
        ctx.quadraticCurveTo(0, -s * 0.35, s * 0.8, 0);
        ctx.stroke();
        // tail ribbon
        ctx.strokeStyle = k.c2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.75);
        for (let i = 1; i <= 6; i++) ctx.lineTo(Math.sin(k.phase * 4 + i) * 4, s * 0.75 + i * s * 0.18);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ------------------------------------------------------------------ */
/* LANTERNS — warm paper lanterns floating up (Ramadan, Buddha Purnima)*/
/* ------------------------------------------------------------------ */
function lanterns(opts: EffectOptions): AmbientEffect {
  let w = 0;
  let h = 0;
  type L = { x: number; y: number; vy: number; size: number; phase: number; z: number };
  let list: L[] = [];
  const glow = softDot("#ffb347", 96, 0.0);
  const sky = opts.themeId === "buddha-purnima"; // sky lanterns rise; Ramadan fanous hang & sway
  const spawn = (anywhere: boolean): L => {
    const z = rand(0.4, 1);
    return { x: rand(0, w), y: anywhere ? rand(0, h) : h + 40, vy: -rand(10, 22) * z, size: rand(14, 26) * z, phase: rand(0, Math.PI * 2), z };
  };
  return {
    resize(width, height) {
      w = width;
      h = height;
      list = sky
        ? Array.from({ length: clamp(Math.round(w / 70), 10, 24) }, () => spawn(true))
        : Array.from({ length: clamp(Math.round(w / 220), 4, 7) }, (_, i, ) => ({
            x: (i + 0.5) * (w / clamp(Math.round(w / 220), 4, 7)) + rand(-30, 30),
            y: rand(60, 150),
            vy: 0,
            size: rand(18, 28),
            phase: rand(0, Math.PI * 2),
            z: 1,
          }));
    },
    frame(ctx, dt, t) {
      for (const l of list) {
        l.phase += dt;
        let x = l.x;
        let y = l.y;
        const flick = 0.85 + 0.15 * Math.sin(t * 7 + l.phase * 3) * Math.sin(t * 3.1 + l.phase);
        if (sky) {
          l.y += l.vy * dt;
          l.x += Math.sin(l.phase * 0.4) * 6 * dt + softNoise(t * 0.1, 2) * 4 * dt;
          if (l.y < -60) Object.assign(l, spawn(false));
          x = l.x;
          y = l.y;
        } else {
          // hanging fanous: pendulum sway on a cord from the top edge
          const ang = Math.sin(l.phase * 0.9) * 0.08;
          x = l.x + Math.sin(ang) * l.y;
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = "#d6c08a";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(l.x, 0);
          ctx.lineTo(x, y - l.size);
          ctx.stroke();
        }
        const s = l.size;
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.35 * flick * l.z;
        ctx.drawImage(glow, x - s * 2.5, y - s * 2.5, s * 5, s * 5);
        ctx.globalCompositeOperation = "source-over";
        const body = ctx.createLinearGradient(x - s * 0.6, 0, x + s * 0.6, 0);
        body.addColorStop(0, "#b45309");
        body.addColorStop(0.5, `rgba(255,214,140,${0.95 * flick})`);
        body.addColorStop(1, "#b45309");
        ctx.globalAlpha = 0.55 + 0.35 * l.z;
        ctx.fillStyle = body;
        if (sky) {
          // khanom-style sky lantern: tapered paper body
          ctx.beginPath();
          ctx.moveTo(x - s * 0.45, y - s * 0.8);
          ctx.lineTo(x + s * 0.45, y - s * 0.8);
          ctx.quadraticCurveTo(x + s * 0.6, y + s * 0.2, x + s * 0.35, y + s * 0.8);
          ctx.lineTo(x - s * 0.35, y + s * 0.8);
          ctx.quadraticCurveTo(x - s * 0.6, y + s * 0.2, x - s * 0.45, y - s * 0.8);
          ctx.fill();
        } else {
          // fanous: cap, faceted glass body, base
          ctx.fillStyle = "#8a6a2a";
          ctx.beginPath();
          ctx.moveTo(x, y - s * 1.1);
          ctx.lineTo(x + s * 0.35, y - s * 0.75);
          ctx.lineTo(x - s * 0.35, y - s * 0.75);
          ctx.fill();
          ctx.fillStyle = body;
          ctx.beginPath();
          ctx.moveTo(x - s * 0.35, y - s * 0.75);
          ctx.lineTo(x + s * 0.35, y - s * 0.75);
          ctx.lineTo(x + s * 0.5, y + s * 0.2);
          ctx.lineTo(x + s * 0.3, y + s * 0.7);
          ctx.lineTo(x - s * 0.3, y + s * 0.7);
          ctx.lineTo(x - s * 0.5, y + s * 0.2);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "rgba(120,80,20,0.8)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x, y - s * 0.75);
          ctx.lineTo(x, y + s * 0.7);
          ctx.moveTo(x - s * 0.5, y + s * 0.2);
          ctx.lineTo(x + s * 0.5, y + s * 0.2);
          ctx.stroke();
          ctx.fillStyle = "#8a6a2a";
          ctx.fillRect(x - s * 0.32, y + s * 0.7, s * 0.64, s * 0.15);
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ------------------------------------------------------------------ */
/* CONFETTI / PETALS — paper or petals tumbling in 3D with air drag    */
/* ------------------------------------------------------------------ */
function tumbling(kind: "confetti" | "petals" | "grains", opts: EffectOptions): AmbientEffect {
  let w = 0;
  let h = 0;
  type Piece = { x: number; y: number; vx: number; vy: number; rot: number; vrot: number; flip: number; vflip: number; size: number; color: string; z: number };
  let pieces: Piece[] = [];
  const palette =
    kind === "grains"
      ? ["#e9c46a", "#d4a373", "#f4d58d", "#c99a3e"] // golden paddy
      : kind === "petals"
      ? opts.themeId.endsWith("jayanti")
        ? ["#f8fafc", "#fde68a", "#fef3c7", "#ef4444"] // bokul / beli white, krishnachura red
        : ["#f59e0b", "#fbbf24", "#f97316", "#ea580c", "#dc2626"] // marigold + palash/shimul red
      : opts.themeId === "boishakh"
        ? ["#e11d48", "#ffffff", "#fbbf24", "#b91c1c", "#f8fafc"] // shada-lal + gold
        : ["#facc15", "#f43f5e", "#38bdf8", "#a855f7", "#34d399"];

  const spawn = (anywhere: boolean): Piece => {
    const z = rand(0.35, 1);
    return {
      x: rand(0, w),
      y: anywhere ? rand(-h, h) : rand(-80, -20),
      vx: rand(-15, 15),
      vy: rand(25, 50) * z,
      rot: rand(0, Math.PI * 2),
      vrot: rand(-1.5, 1.5),
      flip: rand(0, Math.PI * 2),
      vflip: rand(2, 5),
      size: (kind === "petals" ? rand(7, 13) : kind === "grains" ? rand(4, 6) : rand(5, 9)) * z,
      color: pick(palette),
      z,
    };
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      const count = clamp(Math.round((w * h) / (kind === "confetti" ? 28000 : 40000)), 18, 70);
      pieces = Array.from({ length: count }, () => spawn(true));
    },
    frame(ctx, dt, t) {
      const breeze = 18 * softNoise(t * 0.2, 3);
      for (const p of pieces) {
        p.flip += p.vflip * dt;
        p.rot += p.vrot * dt;
        // Flat side facing down = more drag (slower fall), edge-on = drops faster
        const face = Math.abs(Math.cos(p.flip));
        p.vy += (40 - p.vy * (0.6 + face * 1.6)) * dt;
        p.vx += (breeze * p.z - p.vx) * 0.8 * dt + Math.sin(p.flip) * 8 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > h + 30) Object.assign(p, spawn(false));
        if (p.x < -30) p.x = w + 30;
        if (p.x > w + 30) p.x = -30;

        const scaleY = Math.cos(p.flip); // 3D flip
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, scaleY || 0.01);
        // back side is darker — sells the 3D tumble
        ctx.globalAlpha = (0.35 + 0.35 * p.z) * (scaleY > 0 ? 1 : 0.7);
        ctx.fillStyle = p.color;
        if (kind === "petals") {
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.bezierCurveTo(s * 0.7, -s * 0.5, s * 0.55, s * 0.6, 0, s);
          ctx.bezierCurveTo(-s * 0.55, s * 0.6, -s * 0.7, -s * 0.5, 0, -s);
          ctx.fill();
          // midrib vein
          ctx.globalAlpha *= 0.35;
          ctx.strokeStyle = "#7c2d12";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.8);
          ctx.lineTo(0, s * 0.8);
          ctx.stroke();
        } else if (kind === "grains") {
          // rice grain: slim husk with a darker tip
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.32, p.size, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(120,80,20,0.6)";
          ctx.beginPath();
          ctx.ellipse(0, -p.size * 0.85, p.size * 0.12, p.size * 0.2, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ------------------------------------------------------------------ */
/* STARS — twinkling sky with an occasional shooting star (Eid)        */
/* ------------------------------------------------------------------ */
function stars(): AmbientEffect {
  let w = 0;
  let h = 0;
  type Star = { x: number; y: number; r: number; base: number; speed: number; phase: number; warm: boolean };
  let list: Star[] = [];
  let meteor: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
  let nextMeteor = rand(4, 9);
  const white = softDot("rgba(255,255,255,1)", 32, 0.25);
  const gold = softDot("rgba(254,240,138,1)", 32, 0.25);

  return {
    resize(width, height) {
      w = width;
      h = height;
      const count = clamp(Math.round((w * h) / 6000), 80, 320);
      list = Array.from({ length: count }, () => {
        const r = Math.pow(Math.random(), 3) * 2.2 + 0.4;
        return {
          x: rand(0, w),
          y: Math.pow(Math.random(), 1.4) * h * 0.85, // denser toward the top of the sky
          r,
          base: rand(0.15, 0.55),
          speed: rand(0.6, 2.4),
          phase: rand(0, Math.PI * 2),
          warm: Math.random() < 0.15,
        };
      });
    },
    frame(ctx, dt, t) {
      for (const s of list) {
        // atmospheric scintillation: mostly steady with occasional dips
        const tw = 0.75 + 0.25 * Math.sin(t * s.speed + s.phase) * Math.sin(t * s.speed * 0.37 + s.phase * 2);
        ctx.globalAlpha = s.base * tw;
        const d = s.r * 3;
        ctx.drawImage(s.warm ? gold : white, s.x - d / 2, s.y - d / 2, d, d);
      }
      nextMeteor -= dt;
      if (!meteor && nextMeteor <= 0) {
        meteor = { x: rand(w * 0.2, w), y: rand(0, h * 0.3), vx: -rand(500, 750), vy: rand(180, 280), life: 0 };
        nextMeteor = rand(7, 16);
      }
      if (meteor) {
        meteor.life += dt;
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        const k = Math.sin(Math.min(1, meteor.life / 0.9) * Math.PI);
        const grad = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.vx * 0.18, meteor.y - meteor.vy * 0.18);
        grad.addColorStop(0, `rgba(255,255,255,${0.7 * k})`);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(meteor.x - meteor.vx * 0.18, meteor.y - meteor.vy * 0.18);
        ctx.stroke();
        if (meteor.life > 0.9) meteor = null;
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ------------------------------------------------------------------ */
/* SPARKLES — rising embers / diya glow motes with flicker             */
/* ------------------------------------------------------------------ */
function sparkles(opts: EffectOptions): AmbientEffect {
  let w = 0;
  let h = 0;
  const colors =
    opts.themeId === "durga-puja"
      ? ["#ffb347", "#ffd27f", "#ff7b39"]
      : ["#ff4d5e", "#ffd166", "#34d399"]; // flag red, gold, bottle green
  const sprites = colors.map((c) => softDot(c, 48, 0.12));
  type Ember = { x: number; y: number; vy: number; r: number; phase: number; life: number; max: number; sprite: HTMLCanvasElement };
  let embers: Ember[] = [];
  const spawn = (anywhere: boolean): Ember => ({
    x: rand(0, w),
    y: anywhere ? rand(0, h) : h + rand(0, 40),
    vy: -rand(12, 38),
    r: rand(1.5, 4.5),
    phase: rand(0, Math.PI * 2),
    life: anywhere ? rand(0, 8) : 0,
    max: rand(7, 14),
    sprite: pick(sprites),
  });

  return {
    resize(width, height) {
      w = width;
      h = height;
      embers = Array.from({ length: clamp(Math.round(w / 22), 24, 80) }, () => spawn(true));
    },
    frame(ctx, dt, t) {
      ctx.globalCompositeOperation = "lighter";
      for (const e of embers) {
        e.life += dt;
        e.phase += dt;
        e.y += e.vy * dt;
        e.x += Math.sin(e.phase * 0.9) * 9 * dt + softNoise(t * 0.2, e.r) * 6 * dt;
        if (e.life > e.max || e.y < -20) Object.assign(e, spawn(false));
        const fade = Math.sin((e.life / e.max) * Math.PI);
        const flicker = 0.7 + 0.3 * Math.sin(t * 9 + e.phase * 5);
        ctx.globalAlpha = 0.45 * fade * flicker;
        const d = e.r * 4;
        ctx.drawImage(e.sprite, e.x - d / 2, e.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
}

/* ------------------------------------------------------------------ */
/* BATS + FOG — silhouettes with flapping wings over drifting mist     */
/* ------------------------------------------------------------------ */
function bats(): AmbientEffect {
  let w = 0;
  let h = 0;
  type Bat = { x: number; y: number; vx: number; size: number; flap: number; flapSpeed: number; bob: number };
  type Fog = { x: number; y: number; r: number; vx: number };
  let list: Bat[] = [];
  let fog: Fog[] = [];
  const fogSprite = softDot("rgba(150,120,190,1)", 128, 0.0);

  const spawnBat = (anywhere: boolean): Bat => {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const size = rand(8, 20);
    return {
      x: anywhere ? rand(0, w) : dir > 0 ? -40 : w + 40,
      y: rand(h * 0.05, h * 0.5),
      vx: dir * rand(50, 110) * (size / 14),
      size,
      flap: rand(0, Math.PI * 2),
      flapSpeed: rand(9, 14),
      bob: rand(0, Math.PI * 2),
    };
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      list = Array.from({ length: clamp(Math.round(w / 220), 3, 8) }, () => spawnBat(true));
      fog = Array.from({ length: 7 }, () => ({ x: rand(0, w), y: rand(h * 0.65, h), r: rand(w * 0.18, w * 0.35), vx: rand(-12, 12) }));
    },
    frame(ctx, dt, t) {
      for (const f of fog) {
        f.x += f.vx * dt;
        if (f.x < -f.r) f.x = w + f.r;
        if (f.x > w + f.r) f.x = -f.r;
        ctx.globalAlpha = 0.07;
        ctx.drawImage(fogSprite, f.x - f.r, f.y - f.r * 0.5, f.r * 2, f.r);
      }
      // Moonlit silhouettes: a touch lighter than the night sky so they read on dark themes
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = "#3a2e52";
      for (const b of list) {
        b.flap += b.flapSpeed * dt;
        b.bob += dt * 2;
        b.x += b.vx * dt;
        const y = b.y + Math.sin(b.bob) * 10 + Math.sin(b.flap) * 1.5;
        if ((b.vx > 0 && b.x > w + 50) || (b.vx < 0 && b.x < -50)) Object.assign(b, spawnBat(false));
        const s = b.size;
        const wing = Math.sin(b.flap); // -1 (down) .. 1 (up)
        const tipY = -wing * s * 0.8;
        ctx.save();
        ctx.translate(b.x, y);
        if (b.vx < 0) ctx.scale(-1, 1);
        ctx.beginPath();
        // body
        ctx.ellipse(0, 0, s * 0.18, s * 0.32, 0, 0, Math.PI * 2);
        // wings: scalloped trailing edge
        for (const side of [-1, 1]) {
          ctx.moveTo(0, -s * 0.1);
          ctx.quadraticCurveTo(side * s * 0.5, tipY - s * 0.2, side * s * 1.1, tipY);
          ctx.quadraticCurveTo(side * s * 0.85, tipY * 0.4 + s * 0.15, side * s * 0.7, tipY * 0.3 + s * 0.25);
          ctx.quadraticCurveTo(side * s * 0.5, s * 0.05, side * s * 0.35, s * 0.25);
          ctx.quadraticCurveTo(side * s * 0.2, s * 0.05, 0, s * 0.15);
        }
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* ------------------------------------------------------------------ */
/* GULAL — powder puffs: soft clouds + grains bursting out with drag   */
/* ------------------------------------------------------------------ */
function gulal(): AmbientEffect {
  let w = 0;
  let h = 0;
  const colors = ["#ec4899", "#06b6d4", "#eab308", "#a855f7", "#22c55e", "#f97316"];
  const cloudSprites = colors.map((c) => softDot(c, 128, 0.0));
  const grainSprites = colors.map((c) => softDot(c, 16, 0.4));
  type Cloud = { x: number; y: number; r: number; vr: number; life: number; max: number; i: number };
  type Grain = { x: number; y: number; vx: number; vy: number; life: number; max: number; i: number };
  let clouds: Cloud[] = [];
  let grains: Grain[] = [];
  let next = 0.5;

  const puff = () => {
    const x = rand(w * 0.05, w * 0.95);
    const y = rand(h * 0.1, h * 0.9);
    const i = (Math.random() * colors.length) | 0;
    clouds.push({ x, y, r: rand(30, 60), vr: rand(25, 50), life: 0, max: rand(5, 8), i });
    for (let k = 0; k < 90; k++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(40, 220);
      grains.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0, max: rand(1.5, 3.5), i });
    }
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
    },
    frame(ctx, dt) {
      next -= dt;
      if (next <= 0 && clouds.length < 6) {
        puff();
        next = rand(1.8, 3.5);
      }
      clouds = clouds.filter((c) => {
        c.life += dt;
        c.r += c.vr * dt;
        c.vr *= Math.pow(0.7, dt);
        c.y -= 4 * dt;
        const k = c.life / c.max;
        ctx.globalAlpha = 0.24 * Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (1 - k);
        ctx.drawImage(cloudSprites[c.i], c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
        return c.life < c.max;
      });
      const drag = Math.pow(0.08, dt);
      grains = grains.filter((g) => {
        g.life += dt;
        g.vx *= drag;
        g.vy = g.vy * drag + 25 * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        ctx.globalAlpha = 0.65 * (1 - g.life / g.max);
        ctx.drawImage(grainSprites[g.i], g.x - 2, g.y - 2, 4, 4);
        return g.life < g.max;
      });
      ctx.globalAlpha = 1;
    },
  };
}

/* ------------------------------------------------------------------ */
/* BANGLA LETTERS — faint letters drifting up and dissolving (21 Feb)  */
/* ------------------------------------------------------------------ */
function banglaLetters(): AmbientEffect {
  let w = 0;
  let h = 0;
  const letters = "অআইঈউঊএঐওঔকখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ".split("");
  type L = { x: number; y: number; vy: number; size: number; life: number; max: number; ch: string; red: boolean; sway: number };
  let list: L[] = [];
  const spawn = (anywhere: boolean): L => ({
    x: rand(0, w),
    y: anywhere ? rand(0, h) : h + 40,
    vy: -rand(8, 20),
    size: rand(16, 46),
    life: anywhere ? rand(0, 10) : 0,
    max: rand(10, 18),
    ch: pick(letters),
    red: Math.random() < 0.18,
    sway: rand(0, Math.PI * 2),
  });

  return {
    resize(width, height) {
      w = width;
      h = height;
      list = Array.from({ length: clamp(Math.round(w / 60), 12, 30) }, () => spawn(true));
    },
    frame(ctx, dt) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const l of list) {
        l.life += dt;
        l.sway += dt * 0.6;
        l.y += l.vy * dt;
        l.x += Math.sin(l.sway) * 4 * dt;
        if (l.life > l.max || l.y < -50) Object.assign(l, spawn(false));
        const fade = Math.sin((l.life / l.max) * Math.PI);
        ctx.globalAlpha = (l.red ? 0.16 : 0.09) * fade;
        ctx.fillStyle = l.red ? "#dc2626" : "#f3f4f6";
        ctx.font = `${l.size}px "Noto Serif Bengali", "Hind Siliguri", "Kalpurush", serif`;
        ctx.fillText(l.ch, l.x, l.y);
      }
      ctx.globalAlpha = 1;
    },
  };
}

export function createAmbientEffect(kind: EffectKind | undefined, opts: EffectOptions): AmbientEffect | null {
  switch (kind) {
    case "snow":
      return snow(opts);
    case "fireworks":
      return fireworks();
    case "confetti":
      return tumbling("confetti", opts);
    case "petals":
      return tumbling("petals", opts);
    case "stars":
      return stars();
    case "sparkles":
      return sparkles(opts);
    case "bats":
      return bats();
    case "gulal":
      return gulal();
    case "bangla-letters":
      return banglaLetters();
    case "kites":
      return kites();
    case "lanterns":
      return lanterns(opts);
    case "grains":
      return tumbling("grains", opts);
    default:
      return null;
  }
}
