/**
 * UF Auto brand logo (inline SVG, theme-aware).
 *
 * Colours are driven by the app's design tokens so the logo always matches the
 * site "mahool": the badge uses the amber `--primary` accent with a dark
 * `--primary-foreground` car (same pairing as the buttons), and the wordmark
 * uses `currentColor` so it stays readable on any background.
 *
 * Props:
 *   - className: size/colour classes (colour drives the wordmark via currentColor)
 *   - markOnly:  render just the round car badge (no text)
 */
const ACCENT = "hsl(var(--primary))"; // amber
const DARK = "hsl(var(--primary-foreground))"; // deep slate (car body)

export default function Logo({ className = "h-9 w-auto", markOnly = false }) {
  if (markOnly) {
    return (
      <svg
        viewBox="62 42 116 116"
        className={className}
        role="img"
        aria-label="UF Auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        <Mark />
      </svg>
    );
  }

  return (
    <svg
      viewBox="55 34 545 132"
      className={className}
      role="img"
      aria-label="UF Auto — Cars & Parts"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Mark />
      <text
        x="230"
        y="90"
        fontFamily="Arial Black, Arial, sans-serif"
        fontSize="52"
        fontWeight="800"
        fill="currentColor"
      >
        UF <tspan fill={ACCENT}>AUTO</tspan>
      </text>
      <line x1="232" y1="112" x2="588" y2="112" stroke={ACCENT} strokeWidth="2.5" />
      <text
        x="232"
        y="144"
        fontFamily="Arial, sans-serif"
        fontSize="19"
        letterSpacing="8"
        fill="currentColor"
      >
        CARS &amp; PARTS
      </text>
    </svg>
  );
}

/** The circular car badge — amber disc with a dark car, matching the theme. */
function Mark() {
  return (
    <g transform="translate(120,100)">
      <circle cx="0" cy="0" r="58" fill={ACCENT} />
      <g transform="translate(0,2) scale(0.56)">
        <path
          d="M-58,10 C-58,10 -54,-16 -38,-20 C-24,-24 -6,-24 8,-24 C24,-24 40,-18 54,-6 L70,-2 C76,0 78,4 78,9 C78,13 75,15 70,15 L-70,15 C-75,15 -78,13 -78,9 C-78,10 -77,10 -76,10 Z"
          fill={DARK}
        />
        <path d="M-40,-6 C-32,-18 -20,-22 -6,-22 L-6,-6 Z" fill={ACCENT} />
        <path d="M0,-22 C14,-22 26,-18 38,-8 L0,-8 Z" fill={ACCENT} />
        <circle cx="-42" cy="17" r="16" fill={DARK} stroke={ACCENT} strokeWidth="3" />
        <circle cx="46" cy="17" r="16" fill={DARK} stroke={ACCENT} strokeWidth="3" />
      </g>
    </g>
  );
}
