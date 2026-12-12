import React from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showSlogan?: boolean;
  slogan?: string;
  inverted?: boolean;
  className?: string;
}

/**
 * Surprillo — Bespoke Luxury Crest & Monogram Emblem
 * Combines a faceted champagne-gold ribbon bow with an architectural
 * burgundy shield/gift prism and refined serif wordmark.
 */
export function LogoMark({
  size = 42,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const uid = React.useId().replace(/:/g, "");
  const crestBgId = `ho-crest-bg-${uid}`;
  const goldMetalId = `ho-gold-metal-${uid}`;
  const goldRibbonId = `ho-gold-ribbon-${uid}`;
  const sheenId = `ho-sheen-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 drop-shadow-[0_4px_12px_rgba(84,19,41,0.22)] ${className}`}
    >
      <defs>
        <linearGradient id={crestBgId} x1="4" y1="4" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8E1C42" />
          <stop offset="0.55" stopColor="#5E122B" />
          <stop offset="1" stopColor="#2F0816" />
        </linearGradient>
        <linearGradient id={goldMetalId} x1="10" y1="6" x2="46" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F8E4B0" />
          <stop offset="0.45" stopColor="#D7B66D" />
          <stop offset="1" stopColor="#9E7B33" />
        </linearGradient>
        <linearGradient id={goldRibbonId} x1="14" y1="10" x2="42" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF1C9" />
          <stop offset="0.5" stopColor="#DFC078" />
          <stop offset="1" stopColor="#B18B3D" />
        </linearGradient>
        <linearGradient id={sheenId} x1="6" y1="4" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="52" height="52" rx="15" fill={`url(#${crestBgId})`} stroke={`url(#${goldMetalId})`} strokeWidth="1.6" />
      <rect x="5.5" y="5.5" width="45" height="45" rx="12" stroke="#D7B66D" strokeOpacity="0.22" strokeWidth="0.9" />
      <path d="M17 3.5H39C46.5 3.5 52.5 9.5 52.5 17V22C38 18 22 18 3.5 28V17C3.5 9.5 9.5 3.5 17 3.5Z" fill={`url(#${sheenId})`} />
      <path d="M28 20.5C23.2 20.5 15.5 18.2 15.5 13.8C15.5 11.1 17.8 9.6 20.4 10.2C23.8 11 26.3 15.4 28 20.5Z" fill={`url(#${goldRibbonId})`} />
      <path d="M28 20.5C32.8 20.5 40.5 18.2 40.5 13.8C40.5 11.1 38.2 9.6 35.6 10.2C32.2 11 29.7 15.4 28 20.5Z" fill={`url(#${goldRibbonId})`} />
      <path d="M28 16.5L31.2 20.5L28 24.5L24.8 20.5L28 16.5Z" fill="#FFF4D4" />
      <rect x="13" y="21.5" width="30" height="5.5" rx="2.2" fill="#C52D49" stroke="#F5DFA6" strokeOpacity="0.35" strokeWidth="0.7" />
      <path d="M15.5 27H25.2V43.5H18C16.6 43.5 15.5 42.4 15.5 41V27Z" fill="#FAF6EF" fillOpacity="0.14" />
      <path d="M30.8 27H40.5V41C40.5 42.4 39.4 43.5 38 43.5H30.8V27Z" fill="#FAF6EF" fillOpacity="0.14" />
      <rect x="26" y="21.5" width="4" height="22.5" rx="1" fill={`url(#${goldMetalId})`} />
      <rect x="18.2" y="30" width="4.4" height="4.2" rx="1" fill="#FAF6EF" fillOpacity="0.92" />
      <rect x="18.2" y="36.2" width="4.4" height="4.2" rx="1" fill="#D7B66D" fillOpacity="0.75" />
      <rect x="33.4" y="30" width="4.4" height="4.2" rx="1" fill="#FAF6EF" fillOpacity="0.92" />
      <rect x="33.4" y="36.2" width="4.4" height="4.2" rx="1" fill="#D7B66D" fillOpacity="0.75" />
    </svg>
  );
}

export function Logo({
  size = "md",
  showSlogan = false,
  slogan = "Happiness is shared at the office!",
  inverted = false,
  className = "",
}: LogoProps) {
  const iconSizes = {
    sm: 34,
    md: 42,
    lg: 54,
  };

  const textSizes = {
    sm: "text-base",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <div className={`inline-flex shrink-0 items-center gap-2 sm:gap-3 select-none ${className}`}>
      <LogoMark size={iconSizes[size]} />

      <div className="flex flex-col leading-none min-w-0">
        <span
          className={`whitespace-nowrap font-[family-name:var(--font-display)] font-bold tracking-tight ${textSizes[size]} ${
            inverted ? "text-white" : "text-primary-deep"
          }`}
        >
          Surpr
          <span className={inverted ? "text-gold" : "text-accent"}>illo</span>
        </span>
        {showSlogan && (
          <span
            className={`hidden sm:block whitespace-nowrap mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              inverted ? "text-gold/80" : "text-muted"
            }`}
          >
            {slogan}
          </span>
        )}
      </div>
    </div>
  );
}
