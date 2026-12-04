interface MonogramProps {
  letters: string;
  size?: number;
}

/** Circular monogram mark: thin double ring with the initials set in Bodoni. */
export function Monogram({ letters, size = 44 }: MonogramProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" className="text-ink">
      <circle cx="22" cy="22" r="21" fill="none" stroke="currentColor" strokeWidth="0.75" />
      <circle cx="22" cy="22" r="18.5" fill="none" stroke="currentColor" strokeWidth="0.5" />
      <text
        x="22"
        y="27.5"
        textAnchor="middle"
        fontSize="15"
        fill="currentColor"
        style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}
      >
        {letters}
      </text>
    </svg>
  );
}
