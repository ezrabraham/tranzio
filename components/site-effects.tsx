"use client";

import { useEffect } from "react";

export function SiteEffects() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    document.querySelectorAll<HTMLElement>("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });

    const clocks = document.querySelectorAll<HTMLElement>("[data-local-time]");
    let clockTimer = 0;
    if (clocks.length) {
      const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
      const tick = () => clocks.forEach((el) => { el.textContent = fmt.format(new Date()); });
      tick();
      clockTimer = window.setInterval(tick, 15000);
    }

    const revealables = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observers: IntersectionObserver[] = [];
    if (revealables.length) {
      if (!("IntersectionObserver" in window) || reduced) {
        revealables.forEach((el) => el.classList.add("is-in"));
      } else {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          });
        }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
        revealables.forEach((el) => io.observe(el));
        observers.push(io);
      }
    }

    document.querySelectorAll<HTMLElement>("[data-sweep]").forEach((el) => {
      if (el.dataset.swept) return;
      el.dataset.swept = "1";
      const words: HTMLElement[] = [];
      const wrap = (node: Node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === 3) {
            const frag = document.createDocumentFragment();
            child.textContent?.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(part));
                return;
              }
              const w = document.createElement("span");
              const parent = child.parentElement;
              w.className = "w" + (parent?.classList.contains("accent") ? " w--accent" : "");
              w.textContent = part;
              words.push(w);
              frag.appendChild(w);
            });
            child.replaceWith(frag);
          } else if (child.nodeType === 1) wrap(child);
        });
      };
      wrap(el);
      if (reduced) words.forEach((w) => w.classList.add("is-lit"));
    });

    const turnOut = document.querySelector<HTMLElement>('.wordmark__word[data-turn="out"]');
    const turnIn = document.querySelector<HTMLElement>('.wordmark__word[data-turn="in"]');
    const fit = () => {
      if (!turnOut) return;
      const row = turnOut.parentElement;
      if (!row) return;
      turnOut.style.fontSize = "";
      if (turnIn) turnIn.style.fontSize = "";
      const avail = row.getBoundingClientRect().width;
      const need = Array.from(turnOut.children).reduce((sum, s) => sum + (s as HTMLElement).getBoundingClientRect().width, 0);
      if (!avail || need <= avail) return;
      const size = parseFloat(getComputedStyle(turnOut).fontSize) * (avail / need) * 0.99;
      turnOut.style.fontSize = `${size}px`;
      if (turnIn) turnIn.style.fontSize = `${size}px`;
    };
    fit();
    document.fonts?.ready.then(fit);

    const tickers = document.querySelectorAll<HTMLElement>("[data-ticker]");
    tickers.forEach((el) => {
      if (reduced) return;
      const text = el.getAttribute("data-value") || el.textContent || "";
      el.setAttribute("data-value", text);
      el.textContent = "";
      el.classList.remove("is-rolled");
      el.classList.add("ticker");
      const src = document.createElement("span");
      src.className = "ticker__src";
      src.textContent = text;
      const vis = document.createElement("span");
      vis.className = "ticker__vis";
      vis.setAttribute("aria-hidden", "true");
      let d = 0;
      for (const ch of text) {
        if (/\d/.test(ch)) {
          const col = document.createElement("span");
          col.className = "ticker__col";
          const reel = document.createElement("span");
          reel.className = "ticker__reel";
          const n = 10 + Number(ch);
          reel.style.setProperty("--n", String(n));
          reel.style.setProperty("--i", String(d++));
          for (let k = 0; k <= n; k++) {
            const s = document.createElement("span");
            s.textContent = String(k % 10);
            reel.appendChild(s);
          }
          col.appendChild(reel);
          vis.appendChild(col);
        } else {
          const s = document.createElement("span");
          s.textContent = ch;
          vis.appendChild(s);
        }
      }
      el.append(src, vis);
      const io = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        window.setTimeout(() => el.classList.add("is-rolled"), 150);
      }, { threshold: 0.6 });
      io.observe(el);
      observers.push(io);
    });

    const outs = turnOut ? Array.from(turnOut.children) as HTMLElement[] : [];
    const ins = turnIn ? Array.from(turnIn.children) as HTMLElement[] : [];
    const parallax = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const sweeps = Array.from(document.querySelectorAll<HTMLElement>("[data-sweep]"));

    let queued = false;
    const run = () => {
      queued = false;
      const vh = window.innerHeight;
      if (turnOut && !reduced) {
        const reach = vh;
        const y = window.scrollY - vh * 0.1;
        outs.forEach((el, i) => {
          const start = reach * i * 0.04;
          const end = reach * (0.55 + i * 0.04);
          const t = Math.min(1, Math.max(0, (y - start) / (end - start)));
          const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          el.style.setProperty("--t", eased.toFixed(4));
          ins[i]?.style.setProperty("--t", eased.toFixed(4));
        });
      }
      if (!reduced) {
        parallax.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) return;
          const p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
          el.style.setProperty("--py", `${(p * 5).toFixed(2)}%`);
        });
      }
      sweeps.forEach((el) => {
        const words = Array.from(el.querySelectorAll<HTMLElement>(".w"));
        if (reduced) return;
        const r = el.getBoundingClientRect();
        const start = vh * 0.85;
        const end = vh * 0.35;
        const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.6)));
        const lit = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
      });
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(run);
      }
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    run();

    const menuLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.menu__links a[href^="#"]'));
    if (menuLinks.length && "IntersectionObserver" in window) {
      const byId = new Map(menuLinks.map((a) => [a.getAttribute("href")!.slice(1), a]));
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const link = byId.get(entry.target.id);
          if (link) link.classList.toggle("is-here", entry.isIntersecting);
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      byId.forEach((_, id) => {
        const s = document.getElementById(id);
        if (s) spy.observe(s);
      });
      observers.push(spy);
    }

    return () => {
      window.clearInterval(clockTimer);
      observers.forEach((io) => io.disconnect());
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return null;
}
