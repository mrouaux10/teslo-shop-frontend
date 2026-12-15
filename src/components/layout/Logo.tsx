/** The store mark: the same drawing as the favicon. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path d="M8 9h16v4h-6v12h-4V13H8z" fill="var(--color-bg)" />
      <rect x="20" y="21" width="4" height="4" rx="1" fill="var(--color-accent)" />
    </svg>
  );
}
