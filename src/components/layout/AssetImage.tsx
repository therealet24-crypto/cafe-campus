import React, { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { MEDIA_ASSETS } from '../../config/mediaAssets';

interface AssetImageProps {
  assetKey: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  fallbackBadge?: string;
  compact?: boolean;
}

/**
 * Renders Google Flow (Nano Banana 2.1) PNG illustrations inside a crisp
 * white-backed game tile (`bg-white rounded-2xl border-2 border-[#2C1E16]`).
 * Automatically zooms in 16:9 non-golden squishy exports so they fill their card cleanly.
 */
export const AssetImage: React.FC<AssetImageProps> = ({
  assetKey,
  alt,
  className = 'w-20 h-20',
  imgClassName,
  fallbackBadge,
  compact = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const spec = MEDIA_ASSETS[assetKey];
  const src = spec?.path ?? `/assets/images/${assetKey}.png`;
  const label = alt ?? spec?.label ?? assetKey;

  // Non-golden squishies were exported in 16:9 with generous white margin — zoom them in!
  // Croissant is wider horizontally, so zoom it slightly less so both tips stay cleanly inside.
  const imgFitClass =
    assetKey === 'squishy-croissant'
      ? 'object-cover scale-[1.15]'
      : assetKey.startsWith('squishy-') && assetKey !== 'squishy-golden-bean'
      ? 'object-cover scale-[1.32]'
      : 'object-contain';

  if (!hasError) {
    return (
      <div
        className={`overflow-hidden rounded-2xl border-2 border-[#2C1E16] bg-white flex items-center justify-center p-1 shrink-0 select-none ${className}`}
      >
        <img
          src={src}
          alt={label}
          onError={() => setHasError(true)}
          className={`w-full h-full select-none pointer-events-none ${imgFitClass} ${imgClassName ?? ''}`}
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#2C1E16]/35 bg-[#F3ECE1]/90 text-center p-1.5 select-none ${className}`}
      title={`Drop Google Flow export at public${src}`}
    >
      <ImagePlus className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} text-[#5B2C6F] mb-0.5 shrink-0`} />
      <span className="text-[10px] font-bold leading-tight text-[#2C1E16] line-clamp-2 px-0.5">
        {fallbackBadge ?? label}
      </span>
      {!compact && (
        <span className="text-[8px] font-mono text-[#6B5548] mt-0.5 truncate max-w-full px-1">
          {assetKey}.png
        </span>
      )}
    </div>
  );
};
