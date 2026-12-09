export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#12857a" />
      <path
        d="M16 7.5c-3.2 0-5.8 2.2-5.8 5.2 0 4.3 5.8 10.8 5.8 10.8s5.8-6.5 5.8-10.8c0-3-2.6-5.2-5.8-5.2Z"
        fill="#f3f6f7"
      />
      <path d="M16 10v6M13 13h6" stroke="#0a3048" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
