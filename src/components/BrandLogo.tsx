import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/**
 * 华夏营造录 bespoke vector emblem:
 * Tang cinnabar seal + sweeping Wudian roof with Chiwei finials + stepped 7-puzuo Dougong + map compass diamond.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-10 h-10' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="华夏营造录 Logo"
    >
      <defs>
        <linearGradient id="hxSealBg" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c4472f" />
          <stop offset="52%" stopColor="#9e2f1e" />
          <stop offset="100%" stopColor="#6e1c13" />
        </linearGradient>
        <linearGradient id="hxGoldMain" x1="32" y1="12" x2="32" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff4d2" />
          <stop offset="48%" stopColor="#f2ca74" />
          <stop offset="100%" stopColor="#cf963c" />
        </linearGradient>
        <linearGradient id="hxRimGold" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fae09e" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#d49e48" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f5d284" stopOpacity="0.88" />
        </linearGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="url(#hxSealBg)"
        stroke="url(#hxRimGold)"
        strokeWidth="1.6"
      />
      <rect
        x="5.5"
        y="5.5"
        width="53"
        height="53"
        rx="10.8"
        stroke="#f7dc99"
        strokeOpacity="0.28"
        strokeWidth="0.9"
      />

      {/* Tang Wudian Roof + Inward Chiwei */}
      <path
        d="M21.5 17.8 C20.4 16.4 20.6 14.3 22.1 13.7 C22.8 14.5 22.5 15.6 23.4 16.3 L40.6 16.3 C41.5 15.6 41.2 14.5 41.9 13.7 C43.4 14.3 43.6 16.4 42.5 17.8
           C45.8 21.8 49.4 24.4 54.4 24.9 C53.4 26.8 51.3 27.9 48.2 28.0 L15.8 28.0 C12.7 27.9 10.6 26.8 9.6 24.9 C14.6 24.4 18.2 21.8 21.5 17.8 Z"
        fill="url(#hxGoldMain)"
      />
      <path
        d="M22.2 18.2 H41.8"
        stroke="#8f2818"
        strokeOpacity="0.45"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Stepped Tang Dougong Silhouette */}
      <rect x="15.5" y="29.8" width="33" height="2.6" rx="1.1" fill="url(#hxGoldMain)" />
      <path
        d="M19.5 34.0 H44.5 V35.7 C44.5 36.7 43.4 37.3 42.2 37.3 H21.8 C20.6 37.3 19.5 36.7 19.5 35.7 Z"
        fill="url(#hxGoldMain)"
        fillOpacity="0.96"
      />
      <path
        d="M23.8 39.0 H40.2 V40.4 C40.2 41.2 39.4 41.8 38.4 41.8 H25.6 C24.6 41.8 23.8 41.2 23.8 40.4 Z"
        fill="url(#hxGoldMain)"
        fillOpacity="0.92"
      />
      <path d="M27.6 43.4 H36.4 L35.1 46.8 H28.9 Z" fill="url(#hxGoldMain)" />

      {/* Columns, Podium & Central Map Compass Diamond */}
      <rect x="19.5" y="42.4" width="2.5" height="8.8" rx="1" fill="#f2ca74" fillOpacity="0.72" />
      <rect x="42.0" y="42.4" width="2.5" height="8.8" rx="1" fill="#f2ca74" fillOpacity="0.72" />
      <path
        d="M14.5 52.0 H27.2 M36.8 52.0 H49.5"
        stroke="#f2ca74"
        strokeOpacity="0.78"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M32 48.6 L35.2 52.0 L32 55.4 L28.8 52.0 Z" fill="#fff2cc" />
    </svg>
  );
};
