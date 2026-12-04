import { brand, footer, hero } from "@/lib/content";
import { Button } from "@/components/button";
import { DotWord } from "@/components/dot-field";
import { Mark } from "@/components/mark";

export function Footer() {
  return (
    <footer className="site-footer" data-surface="paper">
      <div className="shell">
        <div className="footer__close">
          <p className="t-display lines" data-reveal>
            <span><span>{footer.line}</span></span>
            <span><span className="soft">{footer.soft}</span></span>
          </p>
          <div className="btn-pair">
            <Button href="#contact" label={hero.primary} caption={hero.primaryCaption} />
          </div>
        </div>
        <div className="footer__grid">
          <div className="footer__brand">
            <a className="brand" href="#top" style={{ width: "fit-content" }}>
              <Mark />
              <span className="brand__word" style={{ display: "inline" }}>TRANZIO</span>
            </a>
            <p>{brand.blurb}</p>
            <span className="status">{brand.status}</span>
          </div>
          <nav className="footer__col" aria-label="Explore">
            <h2 className="footer__heading">Explore</h2>
            {footer.explore.map((item) => (
              <a href={item.href} key={item.label}><span className="menu__index">{item.n}</span>{item.label}</a>
            ))}
          </nav>
          <nav className="footer__col" aria-label="Services">
            <h2 className="footer__heading">Services</h2>
            {footer.services.map((item) => (
              <a href={item.href} key={item.label}>{item.label}</a>
            ))}
          </nav>
          <nav className="footer__col" aria-label="Visit">
            <h2 className="footer__heading">Visit</h2>
            <a href="#work">Work</a>
            <a href="#faq">FAQ</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
        <div className="footer__bottom">
          <span>© <span data-year>2026</span> Tranzio — All rights reserved.</span>
          <span>Placeholder studio site</span>
        </div>
      </div>
      <div className="footer__mark" aria-hidden="true">
        <DotWord className="footer__particles" text={brand.word} />
      </div>
    </footer>
  );
}
