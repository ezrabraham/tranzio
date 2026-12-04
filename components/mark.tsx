import { useId } from "react";

export function Mark({ className = "mark" }: { className?: string }) {
  const rim = `rim-${useId().replace(/:/g, "")}`;
  return (
    <svg className={className} viewBox="0 0 1024 1024" aria-hidden="true">
      <rect x="32" y="32" width="960" height="960" rx="232" fill="#003AFC" />
      <rect x="200" y="262" width="420" height="420" rx="110" fill="#FFFFFF" />
      <circle cx="628" cy="522" r="226" fill="#FFFFFF" />
      <mask id={rim}>
        <rect width="1024" height="1024" fill="#000" />
        <rect x="228" y="290" width="364" height="364" rx="82" fill="#fff" />
        <circle cx="628" cy="522" r="198" fill="#fff" />
        <rect x="236" y="298" width="348" height="348" rx="74" fill="#000" />
        <circle cx="628" cy="522" r="190" fill="#000" />
      </mask>
      <rect width="1024" height="1024" fill="#003AFC" mask={`url(#${rim})`} />
      <circle cx="511" cy="521" r="88" fill="#003AFC" />
      <circle cx="511" cy="521" r="42" fill="#FFFFFF" />
    </svg>
  );
}
