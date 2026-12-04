"use client";

import { useEffect } from "react";

const GAP = 4;
const DOT = 2;
const REACH = 175;
const PUSH = 6500;

export function DotMark({ className }: { className?: string }) {
  return <canvas className={className} data-dot="mark" aria-hidden="true" />;
}

export function DotWord({ className, text }: { className?: string; text: string }) {
  return <canvas className={className} data-dot="word" data-text={text} aria-hidden="true" />;
}

export function DotFields() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];

    document.querySelectorAll<HTMLCanvasElement>("[data-dot]").forEach((canvas) => {
      const stop = canvas.dataset.dot === "word" ? runWord(canvas, reduced) : runMark(canvas, reduced);
      if (stop) cleanups.push(stop);
    });

    document.querySelectorAll<HTMLElement>("[data-seam]").forEach((section) => {
      const stop = runSeam(section);
      if (stop) cleanups.push(stop);
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}

function colorOf(el: HTMLElement) {
  return getComputedStyle(el).getPropertyValue("--dot-color").trim() || "#0022ff";
}

function runMark(canvas: HTMLCanvasElement, reduced: boolean) {
  const host = canvas.parentElement;
  if (!host) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  let n = 0;
  let hx = new Float32Array(0);
  let hy = hx;
  let sx = hx;
  let sy = hx;
  let ox = hx;
  let oy = hx;
  let vx = hx;
  let vy = hx;
  let delay = hx;
  let width = 0;
  let height = 0;
  let running = false;
  let visible = false;
  let formAt = performance.now();
  const pointer = { x: -9999, y: -9999 };

  const build = () => {
    const rect = host.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (!width || !height || getComputedStyle(canvas).display === "none") {
      n = 0;
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mark = Math.min(width * 0.34, height * 0.52);
    const x0 = width - mark - Math.max(72, width * 0.06);
    const y0 = Math.max(108, (height - mark) * 0.1);
    const s = mark / 1024;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.scale(s, s);
    ctx.fillStyle = "#003AFC";
    ctx.beginPath();
    ctx.roundRect(32, 32, 960, 960, 232);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.roundRect(200, 262, 420, 420, 110);
    ctx.arc(628, 522, 226, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#003AFC";
    ctx.beginPath();
    ctx.arc(511, 521, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(511, 521, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const body: number[] = [];
    const port: number[] = [];
    for (let y = 0; y < height; y += GAP) {
      for (let x = 0; x < width; x += GAP) {
        const px = Math.min(canvas.width - 1, Math.round(x * dpr));
        const py = Math.min(canvas.height - 1, Math.round(y * dpr));
        const i = (py * canvas.width + px) * 4;
        if (data[i + 3] < 140) continue;
        if (data[i] > 200 && data[i + 1] > 200) port.push(x, y);
        else body.push(x, y);
      }
    }
    const pts = body.concat(port);
    n = pts.length / 2;
    const bodyCount = body.length / 2;
    hx = new Float32Array(n);
    hy = new Float32Array(n);
    sx = new Float32Array(n);
    sy = new Float32Array(n);
    ox = new Float32Array(n);
    oy = new Float32Array(n);
    vx = new Float32Array(n);
    vy = new Float32Array(n);
    delay = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      hx[i] = pts[i * 2];
      hy[i] = pts[i * 2 + 1];
      if (i < bodyCount) {
        const fromLeft = hx[i] < x0 + mark * 0.48;
        const ang = fromLeft ? Math.PI * 1.05 + (Math.random() - 0.5) * 0.7 : (Math.random() - 0.5) * 0.55;
        const dist = 36 + Math.random() * 90;
        sx[i] = hx[i] + Math.cos(ang) * dist;
        sy[i] = hy[i] + Math.sin(ang) * dist * 0.85;
        delay[i] = Math.random() * 0.42;
      } else {
        sx[i] = Math.min(width - 12, x0 + mark + 16 + Math.random() * 110);
        sy[i] = hy[i] + (Math.random() - 0.5) * 22;
        delay[i] = 0.58 + Math.random() * 0.36;
      }
    }
    formAt = performance.now();
    ctx.clearRect(0, 0, width, height);
  };

  const frame = (now: number) => {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = colorOf(canvas);
    ctx.beginPath();
    const elapsed = now - formAt;
    for (let i = 0; i < n; i++) {
      const start = delay[i] * 700;
      const dur = delay[i] > 0.5 ? 1500 : 980;
      const t = reduced ? 1 : Math.min(1, Math.max(0, (elapsed - start) / dur));
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      let x = sx[i] + (hx[i] - sx[i]) * e;
      let y = sy[i] + (hy[i] - sy[i]) * e;
      if (!reduced && t > 0.2) {
        const dx = x + ox[i] - pointer.x;
        const dy = y + oy[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < REACH * REACH) {
          const force = PUSH / Math.max(d2, 400);
          const d = Math.sqrt(d2) || 1;
          vx[i] += (dx / d) * force;
          vy[i] += (dy / d) * force;
        }
        vx[i] = (vx[i] - ox[i] * 0.02) * 0.93;
        vy[i] = (vy[i] - oy[i] * 0.02) * 0.93;
        ox[i] += vx[i];
        oy[i] += vy[i];
        x += ox[i];
        y += oy[i];
      }
      ctx.rect(x, y, DOT, DOT);
    }
    ctx.fill();
    if (visible) requestAnimationFrame(frame);
    else running = false;
  };

  const wake = () => {
    if (running || !visible) return;
    running = true;
    requestAnimationFrame(frame);
  };

  const onMove = (event: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = event.clientX - r.left;
    pointer.y = event.clientY - r.top;
    wake();
  };
  const onLeave = () => {
    pointer.x = -9999;
    pointer.y = -9999;
  };

  build();
  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) wake();
  });
  io.observe(host);
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  const onResize = () => {
    build();
    wake();
  };
  window.addEventListener("resize", onResize);
  visible = true;
  wake();

  return () => {
    running = false;
    io.disconnect();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("resize", onResize);
  };
}

function runWord(canvas: HTMLCanvasElement, reduced: boolean) {
  const host = canvas.parentElement;
  if (!host) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  const text = canvas.dataset.text || "TRANZIO";
  let running = false;
  let visible = false;
  let n = 0;
  let hx = new Float32Array(0);
  let hy = hx;
  let sx = hx;
  let sy = hx;
  let delay = hx;
  let width = 0;
  let height = 0;
  let formAt = 0;

  const build = async () => {
    if (document.fonts?.load) {
      try {
        await document.fonts.load('500 120px "Overused Grotesk"');
      } catch {
        /* fallback face is fine */
      }
    }
    const rect = host.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `500 ${height * 0.82}px "Overused Grotesk", Helvetica, sans-serif`;
    ctx.fillText(text, width / 2, height / 2 + height * 0.04);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const pts: number[] = [];
    for (let y = 0; y < height; y += GAP) {
      for (let x = 0; x < width; x += GAP) {
        const px = Math.min(canvas.width - 1, Math.round(x * dpr));
        const py = Math.min(canvas.height - 1, Math.round(y * dpr));
        if (data[(py * canvas.width + px) * 4 + 3] > 140) pts.push(x, y);
      }
    }
    n = pts.length / 2;
    hx = new Float32Array(n);
    hy = new Float32Array(n);
    sx = new Float32Array(n);
    sy = new Float32Array(n);
    delay = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      hx[i] = pts[i * 2];
      hy[i] = pts[i * 2 + 1];
      sx[i] = hx[i] + (Math.random() - 0.5) * 80;
      sy[i] = height + Math.random() * 40;
      delay[i] = Math.random();
    }
    formAt = performance.now();
    ctx.clearRect(0, 0, width, height);
    if (visible) wake();
  };

  const frame = (now: number) => {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = colorOf(canvas);
    ctx.beginPath();
    const elapsed = now - formAt;
    for (let i = 0; i < n; i++) {
      const t = reduced ? 1 : Math.min(1, Math.max(0, (elapsed - delay[i] * 500) / 900));
      const e = 1 - Math.pow(1 - t, 3);
      ctx.rect(sx[i] + (hx[i] - sx[i]) * e, sy[i] + (hy[i] - sy[i]) * e, DOT, DOT);
    }
    ctx.fill();
    const done = elapsed > 1600;
    if (visible && !done) requestAnimationFrame(frame);
    else running = false;
  };
  const wake = () => {
    if (running || !visible || !n) return;
    running = true;
    requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) wake();
  });
  io.observe(host);
  void build();
  const onResize = () => void build();
  window.addEventListener("resize", onResize);
  return () => {
    running = false;
    io.disconnect();
    window.removeEventListener("resize", onResize);
  };
}

function runSeam(section: HTMLElement) {
  const prev = section.previousElementSibling as HTMLElement | null;
  if (!prev) return;
  const canvas = document.createElement("canvas");
  canvas.className = "seam";
  canvas.setAttribute("aria-hidden", "true");
  section.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const ph1 = Math.random() * 6.28;
  const ph2 = Math.random() * 6.28;
  const rand = (x: number, y: number) => {
    const v = Math.sin(x * 12.9898 + y * 78.233 + ph1 * 37.719) * 43758.5453;
    return v - Math.floor(v);
  };
  const draw = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    ctx.fillStyle = getComputedStyle(prev).backgroundColor || "#fff";
    ctx.fillRect(0, 0, r.width, GAP);
    ctx.beginPath();
    for (let y = GAP; y < r.height; y += GAP) {
      for (let x = 0; x < r.width; x += GAP) {
        const reach = 0.72 + 0.28 * Math.sin(x * 0.011 + ph1) * Math.sin(x * 0.0043 + ph2);
        const t = y / (r.height * reach);
        const v = (1 - t) * 1.5 - rand(x, y) * 0.55;
        if (v <= 0) continue;
        const s = v >= 0.85 ? GAP : v >= 0.45 ? 3 : DOT;
        ctx.rect(x, y, s, s);
      }
    }
    ctx.fill();
  };
  draw();
  const onResize = () => draw();
  window.addEventListener("resize", onResize);
  return () => {
    window.removeEventListener("resize", onResize);
    canvas.remove();
  };
}
