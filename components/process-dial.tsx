"use client";

import { process as steps } from "@/lib/content";
import { useEffect, useRef } from "react";

const GAP = 4;
const DOT = 2;

export function ProcessDial() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const stage = section.querySelector<HTMLElement>(".pdial__stage");
    const items = Array.from(section.querySelectorAll<HTMLElement>(".pdial__step"));
    const nums = Array.from(section.querySelectorAll<HTMLElement>(".pdial__num"));
    const wheel = section.querySelector<HTMLElement>(".pdial__wheel");
    const dialEl = section.querySelector<HTMLElement>(".pdial__dial");
    const indexEl = section.querySelector<HTMLElement>("[data-pdial-index]");
    const canvas = section.querySelector<HTMLCanvasElement>(".pdial__particles");
    const last = items.length - 1;
    if (!stage || !canvas || last < 1) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    section.classList.add("is-dial");

    let stepAngle = 28;
    let dialDir = 1;
    const readDial = () => {
      if (!dialEl) return;
      const cs = getComputedStyle(dialEl);
      stepAngle = parseFloat(cs.getPropertyValue("--step-angle")) || 28;
      dialDir = parseFloat(cs.getPropertyValue("--dial-dir")) || 1;
    };

    const sample = (d: string, size: number) => {
      const off = document.createElement("canvas");
      off.width = off.height = size;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return [] as Array<[number, number]>;
      o.scale(size / 24, size / 24);
      o.lineWidth = 0.9;
      o.lineCap = "round";
      o.lineJoin = "round";
      o.strokeStyle = "#fff";
      o.stroke(new Path2D(d));
      const data = o.getImageData(0, 0, size, size).data;
      const pts: Array<[number, number]> = [];
      for (let y = 0; y < size; y += GAP) {
        for (let x = 0; x < size; x += GAP) {
          if (data[(y * size + x) * 4 + 3] > 128) pts.push([x, y]);
        }
      }
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      return pts;
    };

    let count = 0;
    let sets: Float32Array[] = [];
    let px = new Float32Array(0);
    let py = px;
    let vx = px;
    let vy = px;
    let burst = px;
    let fieldSize = 0;
    let w = 0;
    let h = 0;
    const pointer = { x: -9999, y: -9999 };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = window.innerWidth >= 1024;
      fieldSize = Math.round(wide ? Math.min(w * 0.98, h * 0.93) : Math.min(w * 0.98, h * 0.96));
      const ox = wide ? w - fieldSize + fieldSize * 0.02 : (w - fieldSize) / 2;
      const oy = wide ? h - fieldSize : (h - fieldSize) / 2;
      const raw = items.map((s) => sample(s.dataset.icon || "", fieldSize));
      count = Math.max(1, ...raw.map((p) => p.length));
      sets = raw.map((pts) => {
        const out = new Float32Array(count * 2);
        const n = pts.length || 1;
        for (let i = 0; i < count; i++) {
          const p = pts[i % n] || [fieldSize / 2, fieldSize / 2];
          out[i * 2] = p[0] + ox;
          out[i * 2 + 1] = p[1] + oy;
        }
        return out;
      });
      px = new Float32Array(count);
      py = new Float32Array(count);
      vx = new Float32Array(count);
      vy = new Float32Array(count);
      burst = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.35 + Math.random() * 0.65;
        burst[i * 2] = Math.cos(a) * r;
        burst[i * 2 + 1] = Math.sin(a) * r;
      }
    };

    const progress = () => {
      const r = section.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    };

    let f = 0;
    let active = -1;
    const paint = () => {
      readDial();
      const i0 = Math.min(last, Math.max(0, Math.floor(f)));
      const i1 = Math.min(i0 + 1, last);
      const raw = Math.min(1, Math.max(0, f - i0));
      const t = raw * raw * (3 - 2 * raw);
      const a = sets[i0];
      const b = sets[i1];
      if (!a || !b) return;
      const spread = Math.sin(Math.PI * t) * fieldSize * 0.32;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#0022ff";
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const hx = a[i * 2] + (b[i * 2] - a[i * 2]) * t + burst[i * 2] * spread;
        const hy = a[i * 2 + 1] + (b[i * 2 + 1] - a[i * 2 + 1]) * t + burst[i * 2 + 1] * spread;
        const dx = hx + px[i] - pointer.x;
        const dy = hy + py[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 175 * 175) {
          const force = 6500 / Math.max(d2, 400);
          const d = Math.sqrt(d2) || 1;
          vx[i] += (dx / d) * force;
          vy[i] += (dy / d) * force;
        }
        vx[i] = (vx[i] - px[i] * 0.05) * 0.9;
        vy[i] = (vy[i] - py[i] * 0.05) * 0.9;
        px[i] += vx[i];
        py[i] += vy[i];
        ctx.rect(hx + px[i], hy + py[i], DOT, DOT);
      }
      ctx.fill();

      items.forEach((s, i) => {
        const d = i - f;
        const dist = Math.min(Math.abs(d), 1);
        s.style.transform = `translateY(calc(-50% + ${(d * 62).toFixed(3)}svh))`;
        const soft = Math.max(0, dist - 0.18) / 0.82;
        s.style.filter = soft > 0.005 ? `blur(${(soft * 12).toFixed(2)}px)` : "none";
        s.style.opacity = (1 - dist * 0.97).toFixed(3);
        s.style.visibility = Math.abs(d) > 1.4 ? "hidden" : "";
      });
      if (wheel) wheel.style.transform = `rotate(${(-dialDir * f * stepAngle).toFixed(3)}deg)`;
      const now = Math.min(last, Math.max(0, Math.round(f)));
      if (now !== active) {
        active = now;
        nums.forEach((n, i) => n.classList.toggle("is-active", i === now));
        if (indexEl) indexEl.textContent = String(now + 1).padStart(2, "0");
      }
    };

    let visible = false;
    let running = false;
    const frame = () => {
      if (!running) return;
      f = progress() * last;
      paint();
      if (visible) requestAnimationFrame(frame);
      else running = false;
    };
    const wake = () => {
      if (running || !visible) return;
      if (!sets.length) build();
      running = true;
      requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) wake();
    });
    io.observe(section);
    const onMove = (event: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = event.clientX - r.left;
      pointer.y = event.clientY - r.top;
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });
    const onResize = () => {
      build();
      wake();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", wake, { passive: true });
    build();
    visible = true;
    wake();

    return () => {
      running = false;
      section.classList.remove("is-dial");
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", wake);
    };
  }, []);

  return (
    <section className="pdial" id="process" data-surface="void" data-pdial ref={ref} aria-labelledby="process-title">
      <div className="pdial__stage">
        <div className="grain" aria-hidden="true" />
        <div className="shell pdial__top">
          <span className="eyebrow">{steps.eyebrow}</span>
          <h2 className="pdial__heading" id="process-title">{steps.heading}</h2>
          <span className="counter pdial__counter"><b data-pdial-index>01</b> / {String(steps.steps.length).padStart(2, "0")}</span>
        </div>
        <div className="pdial__dial" aria-hidden="true">
          <div className="pdial__ring" />
          <div className="pdial__wheel">
            {steps.steps.map((_, i) => (
              <span className={`pdial__num${i === 0 ? " is-active" : ""}`} style={{ ["--i" as string]: i }} key={i}>
                <span><i />{String(i + 1).padStart(2, "0")}</span>
              </span>
            ))}
          </div>
        </div>
        <canvas className="pdial__particles" aria-hidden="true" />
        <ol className="pdial__steps">
          {steps.steps.map((step, i) => (
            <li className="pdial__step" data-icon={step.icon} key={step.label}>
              <span className="pdial__label">Step {String(i + 1).padStart(2, "0")}</span>
              <h3 className="t-display">{step.label}</h3>
              <p>{step.body}</p>
              <ul className="pills">{step.pills.map((p) => <li className="pill" key={p}>{p}</li>)}</ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
