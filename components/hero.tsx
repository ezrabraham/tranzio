import { brand, hero } from "@/lib/content";
import { Button } from "@/components/button";
import { DotMark } from "@/components/dot-field";

const letters = brand.word.split("");

export function Hero() {
  return (
    <section className="hero" id="top" data-surface="light">
      <DotMark className="hero__particles" />
      <div className="grain" aria-hidden="true" />
      <div className="shell grid-page hero__grid">
        <p className="hero__meta" data-enter style={{ ["--d" as string]: 0 }}>
          <span className="status">{brand.status}</span>
          <span>{brand.place}</span>
          <span><time data-local-time>--:--</time> your time</span>
        </p>
        <h1 className="hero__title t-title" data-enter style={{ ["--d" as string]: 1 }}>
          {hero.line} <span className="sheen">{hero.sheen}</span>
        </h1>
        <div className="hero__offer">
          <div className="btn-pair" data-enter style={{ ["--d" as string]: 2 }}>
            <Button href="#contact" label={hero.primary} caption={hero.primaryCaption} />
            <Button href="#work" label={hero.secondary} variant="secondary" />
          </div>
        </div>
      </div>
      <div className="shell wordmark">
        <hr />
        <div className="wordmark__inner" aria-hidden="true">
          <Word turn="out" />
          <Word turn="in" />
        </div>
        <hr />
      </div>
    </section>
  );
}

function Word({ turn }: { turn: "out" | "in" }) {
  return (
    <div className="wordmark__word" data-turn={turn}>
      {letters.map((letter, i) => (
        <span key={`${turn}-${i}`} style={{ ["--i" as string]: i }}>{letter}</span>
      ))}
    </div>
  );
}
