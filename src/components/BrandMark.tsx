interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 28 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M18 6C14 11 12 18 18 28C24 18 22 11 18 6Z" fill="var(--lc-logo-petal)" />
      <path
        d="M16.5 28C9.5 25 6 19 6 12C12 13 15.5 18 16.5 28Z"
        fill="var(--lc-logo-petal)"
        opacity="0.92"
      />
      <path
        d="M19.5 28C26.5 25 30 19 30 12C24 13 20.5 18 19.5 28Z"
        fill="var(--lc-logo-petal)"
        opacity="0.92"
      />
      <path d="M11 27L8 31L13.5 28.5" fill="var(--lc-logo-petal)" />
      <circle cx="24" cy="9" r="2.8" fill="#D46A5E" />
    </svg>
  );
}
