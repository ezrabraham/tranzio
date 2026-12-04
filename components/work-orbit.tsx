"use client";

import { projects } from "@/lib/content";
import { Button } from "@/components/button";
import { getLenis } from "@/components/smooth-scroll";
import { useEffect, useRef } from "react";

const RADIUS = 6;
const CAMERA_Z = 19;
const CARD_W = 5.6;
const CARD_H = CARD_W / 1.6;
const STEP = 1.2;
const TILT = 0.2;
const LEAN_BACK = 0.1;
const TIP_BACK = 2;
const LEAN_SPEED = 0.02;
const FADE_FROM = 1.15;
const FADE_TO = 1.62;
const SEG_X = 64;

const VERT = /* glsl */ `
uniform float uAlong;
uniform float uSpan;
varying vec2 vUv;
varying float vEdge;
void main() {
  vUv = uv;
  vEdge = abs(uAlong + (uv.x - 0.5) * uSpan);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform float uAspect;
uniform float uRadius;
uniform float uReady;
uniform vec2 uFade;
uniform float uCell;
uniform vec3 uDot;
varying vec2 vUv;
varying float vEdge;
float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float hash(vec2 c) { return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float d = roundedBox(p, vec2(uAspect, 1.0) * 0.5, uRadius);
  float aa = fwidth(d);
  float mask = 1.0 - smoothstep(-aa, aa, d);
  vec4 tex = texture2D(uTex, vUv);
  float cover = (1.0 - smoothstep(uFade.x, uFade.y, vEdge)) * uReady;
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec2 f = fract(gl_FragCoord.xy / uCell) - 0.5;
  float v = cover * 1.5 - hash(cell) * 0.45;
  float side = v >= 1.0 ? 1.0 : (v > 0.0 ? mix(0.5, 1.0, v) : 0.0);
  float inDot = side > 0.0 ? step(max(abs(f.x), abs(f.y)), side * 0.5) : 0.0;
  vec3 col = v >= 1.0 ? tex.rgb : uDot;
  gl_FragColor = vec4(col, mask * inDot);
  #include <colorspace_fragment>
  float sheen = smoothstep(0.55, 0.0, abs(vUv.x - vUv.y * 0.35 - 0.45)) * 0.09;
  float rim = 1.0 - smoothstep(0.0, 0.012, -d);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 0.9, rim * 0.5) + sheen;
  if (gl_FragColor.a < 0.002) discard;
}`;

function panelTexture(title: string, line: string, color: string, slot: boolean) {
  const c = document.createElement("canvas");
  c.width = 1600;
  c.height = 1000;
  const x = c.getContext("2d");
  if (!x) return c;
  if (slot) {
    x.fillStyle = "#f4f4f4";
    x.fillRect(0, 0, c.width, c.height);
    x.setLineDash([18, 14]);
    x.lineWidth = 4;
    x.strokeStyle = "#0022ff";
    x.strokeRect(48, 48, c.width - 96, c.height - 96);
    x.setLineDash([]);
    x.fillStyle = "#0022ff";
    x.beginPath();
    x.arc(c.width / 2, 380, 70, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = "#fff";
    x.lineWidth = 9;
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(c.width / 2 - 28, 380);
    x.lineTo(c.width / 2 + 28, 380);
    x.moveTo(c.width / 2, 352);
    x.lineTo(c.width / 2, 408);
    x.stroke();
    x.fillStyle = "#111";
  } else {
    const g = x.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, color);
    g.addColorStop(1, "#0c0c0c");
    x.fillStyle = g;
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "rgba(255,255,255,.14)";
    x.beginPath();
    x.arc(1280, 180, 280, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#fff";
  }
  x.textAlign = "center";
  x.font = '500 92px "Overused Grotesk", Helvetica, sans-serif';
  x.fillText(title, c.width / 2, slot ? 620 : 560);
  x.fillStyle = slot ? "#686868" : "rgba(255,255,255,.72)";
  x.font = '500 48px "Overused Grotesk", Helvetica, sans-serif';
  x.fillText(line, c.width / 2, slot ? 710 : 660);
  return c;
}

export function WorkOrbit() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const webgl = "WebGL2RenderingContext" in window || "WebGLRenderingContext" in window;
    if (reduced || !webgl) return;

    const stage = section.querySelector<HTMLElement>(".work-orbit__stage");
    const canvas = section.querySelector<HTMLCanvasElement>(".work-orbit__canvas");
    const cursor = section.querySelector<HTMLElement>(".work-orbit__cursor");
    const elIndex = section.querySelector<HTMLElement>("[data-orbit-index]");
    const elTotal = section.querySelector<HTMLElement>("[data-orbit-total]");
    const elTitle = section.querySelector<HTMLElement>("[data-orbit-title]");
    const elTag = section.querySelector<HTMLElement>("[data-orbit-tag]");
    const elLink = section.querySelector<HTMLAnchorElement>(".work-orbit__nav .btn");
    if (!stage || !canvas) return;

    let dead = false;
    let cleanup = () => {};

    void import("three").then((THREE) => {
      if (dead) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return;
      }
      section.classList.add("is-orbit");
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0, CAMERA_Z);
      const bottle = new THREE.Group();
      bottle.rotation.order = "ZXY";
      bottle.rotation.z = -TILT;
      bottle.rotation.x = LEAN_BACK;
      scene.add(bottle);

      const span = CARD_W / RADIUS;
      const geo = new THREE.BufferGeometry();
      const pos: number[] = [];
      const uv: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= SEG_X; i++) {
        const u = i / SEG_X;
        const a = (u - 0.5) * span;
        const x = RADIUS * Math.sin(a);
        const z = RADIUS * Math.cos(a) - RADIUS;
        pos.push(x, -CARD_H / 2, z, x, CARD_H / 2, z);
        uv.push(u, 0, u, 1);
      }
      for (let i = 0; i < SEG_X; i++) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);

      const textures: { dispose: () => void }[] = [];
      const meshes = projects.map((item) => {
        const tex = item.shot
          ? new THREE.TextureLoader().load(item.shot)
          : new THREE.CanvasTexture(panelTexture(item.lines[0], item.lines[1], item.color, !!item.slot));
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        textures.push(tex);
        const mat = new THREE.ShaderMaterial({
          vertexShader: VERT,
          fragmentShader: FRAG,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          uniforms: {
            uTex: { value: tex },
            uAspect: { value: CARD_W / CARD_H },
            uRadius: { value: 0.045 },
            uReady: { value: 0 },
            uFade: { value: new THREE.Vector2(FADE_FROM, FADE_TO) },
            uAlong: { value: 0 },
            uSpan: { value: CARD_W / RADIUS },
            uCell: { value: 4 * renderer.getPixelRatio() },
            uDot: { value: new THREE.Color("#0022ff") },
          },
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = { hover: 0, ready: 0 };
        scene.add(mesh);
        return mesh;
      });

      if (elTotal) elTotal.textContent = String(projects.length).padStart(2, "0");
      const angleSpan = (projects.length - 1) * STEP;
      const lead = CARD_W / RADIUS / 2 + FADE_TO + 0.05;
      let scrollRot = -lead;
      let drag = 0;
      let dragTarget = 0;
      let rot = -lead;
      let lean = 0;
      let current = -1;
      let running = false;
      let visible = false;
      let dragging = false;
      const pointer = new THREE.Vector2(-9, -9);
      let hovered: (typeof meshes)[number] | null = null;
      const raycaster = new THREE.Raycaster();
      const yAxis = new THREE.Vector3(0, 1, 0);
      const qUpright = new THREE.Quaternion();
      const qTipped = new THREE.Quaternion();
      const qForward = new THREE.Quaternion().setFromEuler(new THREE.Euler(LEAN_BACK, 0, TILT, "ZXY"));
      const qBack = new THREE.Quaternion().setFromEuler(new THREE.Euler(LEAN_BACK, 0, -TILT * TIP_BACK, "ZXY"));

      const track = section.querySelector<HTMLElement>(".work-orbit__track") ?? section;
      const readScroll = () => {
        const r = track.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
        scrollRot = -lead + p * (angleSpan + lead * 2);
      };
      const resize = () => {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = camera.aspect < 1 ? 58 : 32;
        camera.updateProjectionMatrix();
        wake();
      };
      const nearest = (angle: number) => Math.min(projects.length - 1, Math.max(0, Math.round(angle / STEP)));
      const setCaption = (i: number) => {
        if (i === current) return;
        current = i;
        const item = projects[i];
        if (elIndex) elIndex.textContent = String(i + 1).padStart(2, "0");
        if (elTitle) elTitle.textContent = item.title;
        if (elTag) elTag.textContent = item.tag;
        if (elLink) {
          elLink.querySelectorAll(".btn__label").forEach((l) => {
            l.textContent = item.slot ? "Start a project" : "View case study";
          });
        }
        section.classList.remove("is-switch");
        void section.offsetWidth;
        section.classList.add("is-switch");
      };
      const pick = () => {
        if (pointer.x < -2) return null;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(meshes, false);
        for (const hit of hits) {
          const mat = hit.object.material;
          const a = Math.abs(mat.uniforms.uAlong.value + ((hit.uv?.x ?? 0.5) - 0.5) * mat.uniforms.uSpan.value);
          if (a < FADE_FROM) return hit.object;
        }
        return null;
      };
      const frame = () => {
        if (!running) return;
        readScroll();
        drag += (dragTarget - drag) * 0.12;
        const goal = scrollRot + drag;
        const before = rot;
        rot += (goal - rot) * 0.14;
        const want = Math.max(-1, Math.min(1, (rot - before) / LEAN_SPEED));
        lean += (want - lean) * (Math.abs(want) > Math.abs(lean) ? 0.12 : 0.045);
        meshes.forEach((m, i) => {
          const along = i * STEP - rot;
          m.position.set(RADIUS * Math.sin(along), 0, RADIUS * Math.cos(along)).applyQuaternion(bottle.quaternion);
          qUpright.setFromAxisAngle(yAxis, along);
          qTipped.copy(lean < 0 ? qBack : qForward).multiply(qUpright);
          m.quaternion.copy(qUpright).slerp(qTipped, Math.abs(lean));
          const mat = m.material;
          mat.uniforms.uAlong.value = along;
          m.renderOrder = Math.round(Math.cos(along) * 100);
          const isHover = m === hovered;
          m.userData.hover += ((isHover ? 1 : 0) - m.userData.hover) * 0.15;
          const s = 1 + m.userData.hover * 0.035;
          m.scale.set(s, s, s);
          m.userData.ready += (1 - m.userData.ready) * 0.06;
          mat.uniforms.uReady.value = m.userData.ready;
        });
        setCaption(nearest(rot));
        section.classList.toggle("is-empty", Math.abs(rot - nearest(rot) * STEP) > STEP * 0.75);
        hovered = dragging ? null : pick();
        stage.classList.toggle("is-pointing", !!hovered);
        cursor?.classList.toggle("is-on", !!hovered);
        renderer.render(scene, camera);
        if (!visible) {
          running = false;
          return;
        }
        requestAnimationFrame(frame);
      };
      function wake() {
        if (running || !visible) return;
        running = true;
        requestAnimationFrame(frame);
      }
      const io = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) wake();
      }, { rootMargin: "10% 0px" });
      io.observe(stage);

      const toNdc = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        if (cursor) cursor.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
      };
      let startX = 0;
      let lastX = 0;
      let moved = 0;
      const onDown = (e: PointerEvent) => {
        dragging = true;
        startX = lastX = e.clientX;
        moved = 0;
        canvas.setPointerCapture(e.pointerId);
        stage.classList.add("is-dragging");
        wake();
      };
      const onMove = (e: PointerEvent) => {
        toNdc(e);
        if (dragging) {
          const dx = e.clientX - lastX;
          lastX = e.clientX;
          moved = Math.max(moved, Math.abs(e.clientX - startX));
          dragTarget -= dx * ((STEP * 1.5) / stage.clientWidth);
        }
        wake();
      };
      const settleTo = (to: number) => {
        const r = track.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        const into = -r.top;
        if (total <= 0 || into < -1 || into > total + 1) {
          dragTarget += to - (scrollRot + dragTarget);
          wake();
          return;
        }
        const p = Math.min(1, Math.max(0, (to + lead) / (angleSpan + lead * 2)));
        const y = window.scrollY + (p * total - into);
        const goalNow = scrollRot + drag;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(y, { immediate: true });
        else window.scrollTo(0, y);
        readScroll();
        drag = goalNow - scrollRot;
        dragTarget = 0;
        wake();
      };
      const onUp = () => {
        const wasDrag = moved > 6;
        dragging = false;
        stage.classList.remove("is-dragging");
        if (!wasDrag && hovered) {
          const i = meshes.indexOf(hovered);
          if (i >= 0) settleTo(i * STEP);
        } else settleTo(nearest(scrollRot + dragTarget) * STEP);
      };
      const onPrev = () => settleTo(Math.max(0, nearest(scrollRot + drag) - 1) * STEP);
      const onNext = () => settleTo(Math.min(projects.length - 1, nearest(scrollRot + drag) + 1) * STEP);
      const prev = section.querySelector<HTMLButtonElement>('[data-orbit-step="-1"]');
      const next = section.querySelector<HTMLButtonElement>('[data-orbit-step="1"]');

      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onUp);
      prev?.addEventListener("click", onPrev);
      next?.addEventListener("click", onNext);
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("resize", resize);
      resize();
      visible = true;
      wake();

      cleanup = () => {
        io.disconnect();
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        prev?.removeEventListener("click", onPrev);
        next?.removeEventListener("click", onNext);
        window.removeEventListener("scroll", wake);
        window.removeEventListener("resize", resize);
        textures.forEach((tex) => tex.dispose());
        meshes.forEach((mesh) => mesh.material.dispose());
        renderer.dispose();
        section.classList.remove("is-orbit");
      };
    });

    return () => {
      dead = true;
      cleanup();
    };
  }, []);

  return (
    <section className="work-orbit" id="work" data-surface="light" data-seam ref={sectionRef} aria-labelledby="work-title">
      <div className="work-orbit__track">
      <div className="work-orbit__stage" tabIndex={-1}>
        <div className="grain" aria-hidden="true" />
        <div className="shell work-orbit__top">
          <span className="eyebrow">Selected work</span>
          <span className="counter work-orbit__counter"><b data-orbit-index>01</b> / <span data-orbit-total>{String(projects.length).padStart(2, "0")}</span></span>
        </div>
        <h2 className="work-orbit__title t-mega lines" id="work-title" data-reveal>
          <span><span>Made with care.</span></span>
          <span><span className="soft"><span className="gradient-text">Built to last.</span></span></span>
        </h2>
        <canvas className="work-orbit__canvas" aria-hidden="true" />
        <span className="work-orbit__cursor" aria-hidden="true"><span>View</span></span>
        <div className="shell work-orbit__caption">
          <p className="work-orbit__now" aria-live="polite">
            <span className="work__title" data-orbit-title>{projects[0].title}</span>
            <span className="work__tag" data-orbit-tag>{projects[0].tag}</span>
          </p>
          <div className="work-orbit__nav">
            <button className="work-orbit__arrow" type="button" data-orbit-step="-1" aria-label="Previous project">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4" /></svg>
            </button>
            <button className="work-orbit__arrow" type="button" data-orbit-step="1" aria-label="Next project">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            </button>
            <Button href="#contact" label="View case study" compact />
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
