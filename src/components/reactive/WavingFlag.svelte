<script lang="ts">
  import { onMount } from "svelte";

  /** Flag width in CSS px (height follows the official 10:6 ratio). */
  export let width = 220;
  /** Show the metal pole. Without it the flag floats free, hoist edge barely moving. */
  export let pole = true;

  let canvas: HTMLCanvasElement;

  // Bangladesh flag, official spec: 10:6, red disc radius = 1/5 of the length,
  // centred 9/20 from the hoist (slightly toward the pole so it looks centred while flying).
  const GREEN = "#006a4e";
  const RED = "#f42a41";

  onMount(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const flagW = width;
    const flagH = Math.round((width * 6) / 10);
    const poleW = pole ? Math.max(5, Math.round(width / 40)) : 0;
    const amp = flagH * 0.09; // max wave amplitude at the fly end
    const padTop = pole ? poleW * 2.2 : 4;
    const cw = poleW + flagW + amp;
    const ch = padTop + flagH + amp * 2 + (pole ? flagH * 0.7 : 4); // a bit of pole below, fading out

    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = cw + "px";
    canvas.style.height = ch + "px";
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    // Draw the flat flag once into an offscreen image (at device resolution)
    const off = document.createElement("canvas");
    off.width = Math.round(flagW * dpr);
    off.height = Math.round(flagH * dpr);
    const o = off.getContext("2d")!;
    o.scale(dpr, dpr);
    o.fillStyle = GREEN;
    o.fillRect(0, 0, flagW, flagH);
    o.fillStyle = RED;
    o.beginPath();
    o.arc(flagW * 0.45, flagH / 2, flagW / 5, 0, Math.PI * 2);
    o.fill();
    // subtle woven-fabric texture
    o.globalAlpha = 0.05;
    o.fillStyle = "#000";
    for (let y = 0; y < flagH; y += 2) o.fillRect(0, y, flagW, 1);
    o.globalAlpha = 1;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slice = 2; // px per vertical strip
    const flagTop = padTop + amp;
    let raf = 0;
    let t0 = performance.now();

    const draw = (now: number) => {
      const t = reduced ? 0.6 : (now - t0) / 1000;
      ctx.clearRect(0, 0, cw, ch);

      // 1) Cloth: strips displaced by a travelling wave that grows away from the pole
      const shadeStops: [number, number][] = [];
      for (let x = 0; x < flagW; x += slice) {
        const u = x / flagW; // 0 at hoist → 1 at fly
        const grow = pole ? Math.pow(u, 0.9) : 0.18 + 0.82 * Math.pow(u, 0.9);
        const phase = u * 7.5 - t * 3.2;
        const wave = Math.sin(phase) + 0.35 * Math.sin(phase * 2.1 + 1.3);
        const dy = wave * amp * grow;
        // fabric bunches slightly when it folds
        const squash = 1 - 0.035 * grow * Math.abs(wave);
        const h = flagH * squash;
        const y = flagTop + dy + (flagH - h) / 2;
        // overlap strips by 1px so there are no hairline seams
        ctx.drawImage(off, x * dpr, 0, slice * dpr, off.height, poleW + x, y, slice + 1, h);
        // slope of the wave → light/shadow folds
        const slope = (Math.cos(phase) + 0.7 * Math.cos(phase * 2.1 + 1.3)) * grow;
        if (x % 6 === 0) shadeStops.push([u, clamp(slope * 0.22, -0.3, 0.22)]);
      }

      // 2) Light & shadow as ONE smooth gradient painted only onto the cloth
      const lg = ctx.createLinearGradient(poleW, 0, poleW + flagW, 0);
      for (const [u, sh] of shadeStops) {
        lg.addColorStop(u, sh > 0 ? `rgba(255,255,255,${sh})` : `rgba(0,0,0,${-sh})`);
      }
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = lg;
      ctx.fillRect(poleW, 0, flagW + 2, ch);
      // soft shadow where the cloth meets the pole
      const sg = ctx.createLinearGradient(poleW, 0, poleW + 12, 0);
      sg.addColorStop(0, "rgba(0,0,0,0.35)");
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      if (pole) ctx.fillRect(poleW, 0, 12, ch);
      ctx.globalCompositeOperation = "source-over";

      if (pole) {
      // 3) Pole: brushed metal, fading out downward, with a gold finial
      const pg = ctx.createLinearGradient(0, 0, poleW, 0);
      pg.addColorStop(0, "#6b7280");
      pg.addColorStop(0.45, "#f3f4f6");
      pg.addColorStop(1, "#4b5563");
      ctx.fillStyle = pg;
      ctx.fillRect(0, padTop, poleW, ch - padTop);
      const fade = ctx.createLinearGradient(0, flagTop + flagH * 0.6, 0, ch);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(1, "rgba(0,0,0,1)");
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = fade;
      ctx.fillRect(0, flagTop + flagH * 0.6, poleW, ch);
      ctx.globalCompositeOperation = "source-over";
      const fg = ctx.createRadialGradient(poleW * 0.35, padTop * 0.35, 0, poleW / 2, padTop / 2, poleW);
      fg.addColorStop(0, "#fff7d1");
      fg.addColorStop(0.5, "#f5c542");
      fg.addColorStop(1, "#a16207");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(poleW / 2, padTop / 2 + 1, poleW * 0.9, 0, Math.PI * 2);
      ctx.fill();
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    raf = requestAnimationFrame(draw);

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduced) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
    };
  });
</script>

<canvas bind:this={canvas} aria-label="Waving flag of Bangladesh" role="img"></canvas>
