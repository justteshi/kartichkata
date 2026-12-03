export function Fold({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
    >
      <path d="M8 11h29l11 11v23H8z" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M37 11v11h11M8 45l18-18 22 18M8 11l18 16 11-9"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export function Sun({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 240"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="120"
        cy="120"
        r="53"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      {Array.from({ length: 32 }, (_, i) => (
        <path
          key={i}
          d={`M120 ${i % 2 ? 48 : 25}V${i % 2 ? 58 : 57}`}
          stroke="currentColor"
          strokeWidth="1.2"
          transform={`rotate(${i * 11.25} 120 120)`}
        />
      ))}
      <ellipse
        cx="120"
        cy="120"
        rx="25"
        ry="53"
        stroke="currentColor"
        strokeWidth="1"
        transform="rotate(35 120 120)"
      />
      <circle cx="120" cy="120" r="4" fill="currentColor" />
    </svg>
  );
}

export function Flower() {
  return (
    <svg
      className="flower"
      viewBox="0 0 260 290"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1.1">
        <path d="M127 269q-12-79 9-151M129 225Q53 221 52 166q71 4 77 59ZM130 198q66-1 75-58-66 10-75 58Z" />
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse
            key={i}
            cx="135"
            cy="72"
            rx="19"
            ry="43"
            transform={`rotate(${i * 45} 135 107)`}
          />
        ))}
        <circle cx="135" cy="107" r="16" />
        <path d="M76 268q54 13 109-1" />
      </g>
    </svg>
  );
}
