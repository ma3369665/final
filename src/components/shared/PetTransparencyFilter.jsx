import React from 'react';

/**
 * A professional SVG filter component that "chroma-keys" out neutral grey checkerboards.
 * Targeted at the #333/#444 or #808/C0C patterns often produced by AI fake transparency.
 */
export default function PetTransparencyFilter() {
  return (
    <svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
      <defs>
        <filter id="remove-checkerboard" colorInterpolationFilters="sRGB">
          {/* 
            This filter targets neutral greys.
            AI fake transparency typically uses colors where R=G=B.
            We want to map these to alpha 0 while keeping the saturated fox colors.
          */}
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0
                    0 1 0 0 0
                    0 0 1 0 0
                    -1 -1 -1 3 -0.5" 
          />
          {/* 
            The 4th row is the magic: Alpha = (3 * Alpha - R - G - B - offset).
            For neutral greys (R=G=B), R+G+B is high, which pulls alpha down.
            For colorful pixels (orange fox), R is high but G and B are low, so alpha stays high.
          */}
        </filter>
      </defs>
    </svg>
  );
}
