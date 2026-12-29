import React, { useEffect, useState } from 'react';
import { MEDIA_ASSETS } from '../../config/mediaAssets';

const cutoutCache = new Map<string, string>();

/**
 * Removes the exterior pure-white (#FFFFFF) background from Google Flow PNGs
 * using a fast 4-border BFS flood-fill on an offscreen canvas, while keeping
 * all interior whites (eyes, teeth, notebooks, whipped cream, ceramic cups)
 * 100% opaque behind the dark espresso-ink outline.
 */
function createCutoutDataUrl(img: HTMLImageElement): string {
  const maxDim = 560;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 512, img.naturalHeight || 512));
  const w = Math.max(1, Math.round((img.naturalWidth || 512) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 512) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isExteriorWhite = (idx: number) => {
    const o = idx * 4;
    return data[o] >= 244 && data[o + 1] >= 244 && data[o + 2] >= 244;
  };

  const trySeed = (x: number, y: number) => {
    const idx = y * w + x;
    if (!visited[idx] && isExteriorWhite(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed top, left, right edges, plus bottom outer margins
  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    if (x < w * 0.18 || x > w * 0.82) {
      trySeed(x, h - 1);
    }
  }
  for (let y = 0; y < h; y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    const o = curr * 4;
    data[o + 3] = 0; // Transparent

    const cx = curr % w;
    const cy = (curr - cx) / w;

    const neighbors = [
      cx > 0 ? curr - 1 : -1,
      cx + 1 < w ? curr + 1 : -1,
      cy > 0 ? curr - w : -1,
      cy + 1 < h ? curr + w : -1,
    ];

    for (let i = 0; i < 4; i++) {
      const nb = neighbors[i];
      if (nb < 0 || visited[nb]) continue;
      if (isExteriorWhite(nb)) {
        visited[nb] = 1;
        queue[tail++] = nb;
      } else {
        // Soften 1px anti-aliased white halo right against the dark outline
        const no = nb * 4;
        const minCh = Math.min(data[no], data[no + 1], data[no + 2]);
        if (minCh > 210) {
          data[no + 3] = Math.min(data[no + 3], Math.round(((245 - minCh) / 35) * 255));
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

interface CutoutSpriteProps {
  assetKey: string;
  alt?: string;
  className?: string;
}

export const CutoutSprite: React.FC<CutoutSpriteProps> = ({
  assetKey,
  alt,
  className = 'w-32 h-32',
}) => {
  const spec = MEDIA_ASSETS[assetKey];
  const rawSrc = spec?.path ?? `/assets/images/${assetKey}.png`;
  const [processedSrc, setProcessedSrc] = useState<string | null>(
    () => cutoutCache.get(rawSrc) ?? null
  );

  useEffect(() => {
    const cached = cutoutCache.get(rawSrc);
    if (cached) {
      setProcessedSrc(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const url = createCutoutDataUrl(img);
        cutoutCache.set(rawSrc, url);
        setProcessedSrc(url);
      } catch {
        setProcessedSrc(rawSrc);
      }
    };
    img.onerror = () => {
      if (!cancelled) setProcessedSrc(rawSrc);
    };
    img.src = rawSrc;

    return () => {
      cancelled = true;
    };
  }, [rawSrc]);

  if (!processedSrc) {
    return <div className={`animate-pulse bg-[#F3ECE1]/40 rounded-full ${className}`} />;
  }

  return (
    <img
      src={processedSrc}
      alt={alt ?? spec?.label ?? assetKey}
      className={`object-contain select-none pointer-events-none drop-shadow-[0_4px_6px_rgba(44,30,22,0.22)] ${className}`}
      draggable={false}
    />
  );
};
