"use client";

import { menu, brand } from "@/lib/content";
import { Mark } from "@/components/mark";
import { getLenis } from "@/components/smooth-scroll";
import { useEffect, useRef } from "react";

export function Header() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const hl = document.createElement("span");
    hl.className = "menu__highlight";
    hl.setAttribute("aria-hidden", "true");
    list.prepend(hl);
    const moveTo = (a: HTMLElement) => {
      hl.style.transform = `translateY(${a.offsetTop}px)`;
      hl.style.height = `${a.offsetHeight}px`;
      hl.style.opacity = "1";
    };
    const links = Array.from(list.querySelectorAll("a"));
    const enter = (event: Event) => moveTo(event.currentTarget as HTMLElement);
    links.forEach((a) => {
      a.addEventListener("pointerenter", enter);
      a.addEventListener("focus", enter);
    });
    const hide = () => {
      hl.style.opacity = "0";
    };
    list.addEventListener("pointerleave", hide);
    return () => {
      links.forEach((a) => {
        a.removeEventListener("pointerenter", enter);
        a.removeEventListener("focus", enter);
      });
      list.removeEventListener("pointerleave", hide);
      hl.remove();
    };
  }, []);

  useEffect(() => {
    const header = document.querySelector(".site-header");
    if (!header) return;
    let queued = false;
    const update = () => {
      queued = false;
      const y = header.getBoundingClientRect().bottom - 8;
      const hit = document.elementsFromPoint(window.innerWidth / 2, Math.max(8, y));
      const surface = hit
        .map((el) => (el.closest(".site-header") ? null : el.closest("[data-surface]")))
        .find(Boolean) as HTMLElement | undefined;
      header.classList.toggle("is-compact", surface?.dataset.surface === "void");
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const open = () => {
    dialogRef.current?.showModal();
    getLenis()?.stop();
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Tranzio, back to top">
          <Mark />
          <span className="brand__word">TRANZIO</span>
        </a>
        <nav className="header-actions" aria-label="Quick links">
          <a className="header-control header-control--cta" aria-label="Contact" href="#contact">
            <MailIcon />
            <span className="header-control__label--desktop">Contact</span>
          </a>
          <button className="header-control" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="site-menu" onClick={open}>
            <MenuIcon />
            <span>Menu</span>
          </button>
        </nav>
      </header>

      <dialog
        className="menu"
        id="site-menu"
        ref={dialogRef}
        aria-label="Main navigation"
        onClose={() => getLenis()?.start()}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target === dialogRef.current || target.closest("[data-menu-close]") || target.closest("a")) close();
        }}
      >
        <div className="menu__panel">
          <div className="menu__top">
            <span className="menu__title">Menu</span>
            <button className="menu__close" type="button" data-menu-close aria-label="Close navigation">
              <CloseIcon />
            </button>
          </div>
          <nav className="menu__links" aria-label="Main navigation" ref={listRef}>
            {menu.map((item, i) => (
              <a key={item.href} href={item.href} style={{ ["--i" as string]: i }}>
                <span className="menu__index">{String(i + 1).padStart(2, "0")}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
          <div className="menu__foot">
            <span className="status">{brand.status}</span>
          </div>
        </div>
      </dialog>
    </>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
      <path d="M3 5.5l7 5 7-5" />
    </svg>
  );
}
function MenuIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M3.5 7.5h13M3.5 12.5h13" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
    </svg>
  );
}
