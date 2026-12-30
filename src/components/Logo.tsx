import wordmark from "@/assets/brand/wordmark.svg";
import wordmarkDark from "@/assets/brand/wordmark-dark.svg";

export const ProductMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect x="0.5" y="0.5" width="63" height="63" rx="14" className="fill-card stroke-border" />
    <rect x="10" y="29" width="20" height="6" className="fill-foreground" />
    <rect x="35" y="20" width="9" height="24" className="fill-brand" />
    <rect x="49" y="29" width="5" height="6" className="fill-foreground" />
  </svg>
);

export const AuthorWordmark = ({ className = "" }: { className?: string }) => (
  <>
    <img src={wordmark} alt="alex darmon" loading="lazy" className={`dark:hidden ${className}`} />
    <img src={wordmarkDark} alt="alex darmon" loading="lazy" className={`hidden dark:block ${className}`} />
  </>
);
