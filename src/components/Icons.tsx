type IconProps = { className?: string };

export function IconCrown({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={className}
      aria-hidden
    >
      <path d="M3 8l4 3 5-6 5 6 4-3-2 10H5L3 8z" strokeLinejoin="round" />
      <path d="M5 18h14" strokeLinecap="round" />
    </svg>
  );
}

export function IconHanger({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={className}
      aria-hidden
    >
      <circle cx="12" cy="5" r="1.4" />
      <path d="M12 6.4v2.2M4 19h16M12 8.6c0 1-1 1.6-4.2 3.4-2 1.1-3 2.2-3 3.4M12 8.6c0 1 1 1.6 4.2 3.4 2 1.1 3 2.2 3 3.4" />
    </svg>
  );
}

export function IconDiamond({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={className}
      aria-hidden
    >
      <path d="M6 9h12l-6 11L6 9z" strokeLinejoin="round" />
      <path d="M3 9l3-5h12l3 5M9 9l3 11 3-11M6 9l3-5M18 9l-3-5" strokeLinejoin="round" />
    </svg>
  );
}

export function IconMenu({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={className}
      aria-hidden
    >
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

export function IconClose({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={className}
      aria-hidden
    >
      <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
    </svg>
  );
}
