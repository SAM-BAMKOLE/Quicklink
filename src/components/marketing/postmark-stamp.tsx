export function PostmarkStamp({ code }: { code: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className="h-32 w-32 animate-stamp drop-shadow-sm"
      aria-hidden="true"
    >
      <circle cx="80" cy="80" r="74" fill="none" stroke="var(--stamp)" strokeWidth="3" />
      <circle cx="80" cy="80" r="64" fill="none" stroke="var(--stamp)" strokeWidth="1.5" strokeDasharray="2 4" />
      <text
        x="80"
        y="70"
        textAnchor="middle"
        fill="var(--stamp)"
        fontFamily="var(--font-mono)"
        fontSize="9"
        letterSpacing="2"
      >
        QUICKLINK
      </text>
      <text
        x="80"
        y="92"
        textAnchor="middle"
        fill="var(--stamp)"
        fontFamily="var(--font-display)"
        fontWeight="600"
        fontSize="20"
      >
        /{code}
      </text>
      <text
        x="80"
        y="108"
        textAnchor="middle"
        fill="var(--stamp)"
        fontFamily="var(--font-mono)"
        fontSize="7"
        letterSpacing="3"
      >
        SHORTENED
      </text>
    </svg>
  );
}