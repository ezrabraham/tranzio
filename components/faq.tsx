import { faq } from "@/lib/content";

export function Faq() {
  return (
    <section className="section" id="faq" data-surface="paper" data-seam aria-labelledby="faq-title">
      <div className="shell">
        <div className="faq">
          <div className="faq__head">
            <span className="eyebrow">{faq.eyebrow}</span>
            <h2 className="t-display lines" id="faq-title" data-reveal>
              <span><span>{faq.title}</span></span>
              <span><span className="soft">{faq.soft}</span></span>
            </h2>
            <p className="section__aside">{faq.aside}</p>
          </div>
          <div className="faq__list">
            {faq.groups.map((group) => (
              <div className="faq__group" key={group.title}>
                <h3 className="faq__group-title">{group.title}</h3>
                {group.items.map((item) => (
                  <details className="qa" name="faq" key={item.q}>
                    <summary>{item.q}<span className="qa__icon" aria-hidden="true" /></summary>
                    <p className="qa__answer">{item.a}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
