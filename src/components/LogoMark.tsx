/**
 * The site's mark: स, the first letter of सियासत, with its upright drawn as the line of indelible
 * ink voters get on a finger. The letter is outlined from Yatra One (SIL Open Font License).
 * The browser-tab icons in src/app (icon.svg, favicon.ico, apple-icon.png) are the same drawing.
 * Colours are written out because the share images are drawn without the site's CSS.
 */
export default function LogoMark({ height, className }: { height: number; className?: string }) {
  return (
    <svg width={(height * 328) / 360} height={height} viewBox="92 76 328 360" aria-hidden className={className}>
      <path
        fill="#f2b83b"
        d="M342.9 310.7Q320.7 319.9 304.8 319.9Q287.7 319.9 245.4 291.0Q226.1 312.6 195.3 322.2Q203.6 337.9 232.8 363.2Q262.0 388.5 289.6 407.3L276.7 424.4Q212.8 384.3 187.0 362.7Q131.8 316.7 113.4 265.2Q124.0 235.3 134.6 222.9Q138.7 217.8 149.7 223.3Q160.8 228.9 169.5 237.1Q171.8 239.9 173.4 245.2Q175.0 250.5 176.6 259.4Q178.3 268.4 180.1 274.9Q198.5 268.9 208.8 255.5Q219.2 242.2 220.8 225.4Q222.4 208.6 219.9 191.8Q217.4 175.0 211.4 158.0L101.0 158.0L101.0 113.9L342.9 113.9L342.9 158.0L242.7 158.0Q262.4 188.4 266.4 219.0Q270.3 249.6 256.5 274.9Q270.3 280.8 286.6 281.5Q302.9 282.2 322.2 272.8Q333.8 267.1 342.9 257.4Z"
      />
      <rect x="354" y="81.2" width="57" height="349.6" rx="28.5" fill="#fbf1e3" />
    </svg>
  );
}
