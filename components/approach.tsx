import { approach } from "@/lib/content";
import { Button } from "@/components/button";
import { Mark } from "@/components/mark";

export function Approach() {
  return (
    <section className="section" id="approach" data-surface="void" data-seam aria-labelledby="approach-title">
      <div className="grain" aria-hidden="true" />
      <div className="shell">
        <h2 className="sr-only" id="approach-title">Approach</h2>
        <p className="statement" data-sweep style={{ marginBottom: "var(--space-2xl)" }}>
          {approach.statement} <span className="accent">{approach.accent}</span>
          {approach.rest}
        </p>
        <div className="bento">
          <article className="card bento__lead" data-reveal>
            <div className="avatars" role="img" aria-label="Tranzio">
              <span className="avatar avatar--initials">Tr</span>
              <span className="avatar avatar--logo">
                <Mark />
              </span>
            </div>
            <div style={{ display: "grid", gap: "var(--space-sm)" }}>
              <h3 className="t-narrative balance">
                {approach.leadTitle}<br /><span className="soft">{approach.leadSoft}</span>
              </h3>
              <p>{approach.leadBody}</p>
            </div>
            <div className="bento__foot">
              <Button href="#contact" label="Start a project" variant="secondary" compact />
            </div>
          </article>
          {approach.cards.map((card, i) => (
            <article className="card" data-reveal style={{ ["--d" as string]: i + 1 }} key={card.n}>
              <span className="card__num">{card.n}</span>
              <h3 className="t-heading">{card.title}<br /><span className="soft">{card.soft}</span></h3>
              <p>{card.body}</p>
              <CardArt name={card.icon} />
            </article>
          ))}
          <article className="card bento__full" data-reveal>
            <div className="section__head" style={{ margin: 0 }}>
              <h3 className="t-heading">The tools.<br /><span className="soft">Picked for the job, not the trend.</span></h3>
            </div>
            <div className="marquee" aria-label="Tools we use">
              <Track />
              <Track hidden />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Track({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="marquee__track" aria-hidden={hidden || undefined}>
      {approach.tools.map((tool) => <li className="chip" key={tool}>{tool}</li>)}
    </ul>
  );
}

function CardArt({ name }: { name: string }) {
  return (
    <svg className="card__art" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      {name === "nodes" && (
        <>
          <rect x="18" y="4" width="12" height="10" rx="2" />
          <rect x="4" y="34" width="12" height="10" rx="2" />
          <rect x="32" y="34" width="12" height="10" rx="2" />
          <path d="M24 14v8M10 34v-6h28v6M24 22v6" />
        </>
      )}
      {name === "shield" && (
        <>
          <path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z" />
          <path d="M17 24l5 5 9-10" />
        </>
      )}
      {name === "screens" && (
        <>
          <rect x="4" y="8" width="30" height="22" rx="3" />
          <rect x="30" y="18" width="14" height="24" rx="3" />
          <path d="M12 38h14M19 30v8" />
        </>
      )}
      {name === "quote" && (
        <>
          <rect x="8" y="4" width="32" height="40" rx="3" />
          <path d="M15 14h18M15 21h18M15 28h10" />
          <circle cx="32" cy="35" r="4" />
        </>
      )}
    </svg>
  );
}
