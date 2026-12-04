const arrow = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

type Variant = "primary" | "secondary" | "grey" | "ink";

type Props = {
  href: string;
  label: string;
  caption?: string;
  variant?: Variant;
  compact?: boolean;
  block?: boolean;
  className?: string;
};

export function Button({ href, label, caption, variant = "primary", compact, block, className }: Props) {
  const cls = ["btn", compact ? "btn--compact" : "", block ? "btn--block" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <a className={cls} data-variant={variant} href={href}>
      <Copy label={label} caption={caption} />
      <span className="btn__reveal" aria-hidden="true">
        <Copy label={label} caption={caption} />
      </span>
      <span className="btn__arrow" aria-hidden="true">{arrow}</span>
    </a>
  );
}

function Copy({ label, caption }: { label: string; caption?: string }) {
  return (
    <span className="btn__copy">
      <span className="btn__label">{label}</span>
      {caption ? <span className="btn__caption">{caption}</span> : null}
    </span>
  );
}
