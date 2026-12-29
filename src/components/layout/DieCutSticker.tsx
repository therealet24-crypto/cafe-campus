import React, { useEffect, useState } from 'react';
import { MEDIA_ASSETS } from '../../config/mediaAssets';

const stickerCache = new Map<string, string>();

/**
 * Converts a square sticker PNG into a true shaped die-cut vinyl sticker:
 * 1. Flood-fills the exterior white/cream canvas down to the crisp illustration ink & sparkles.
 * 2. Tight-crops around the opaque artwork so there is zero wasted margin.
 * 3. Renders a realistic thick cream-white (#FFFDF9) vinyl die-cut border with a warm
 *    paper-cut edge (#D6C7B2) so it looks genuinely peeled and pasted onto journal paper.
 */
function createDieCutStickerUrl(img: HTMLImageElement): string {
  const maxDim = 420;
  const scale = Math.min(
    1,
    maxDim / Math.max(img.naturalWidth || 512, img.naturalHeight || 512)
  );
  const w = Math.max(1, Math.round((img.naturalWidth || 512) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 512) * scale));

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const ctx = srcCanvas.getContext('2d');
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  // Strip exterior white & faint baked-in contour down to the saturated/inked sticker art
  const isExteriorPaper = (idx: number) => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxCh = Math.max(r, g, b);
    const minCh = Math.min(r, g, b);
    // Pure white or very pale low-saturation paper/border halo
    return minCh >= 232 && maxCh - minCh <= 18;
  };

  const trySeed = (x: number, y: number) => {
    const idx = y * w + x;
    if (!visited[idx] && isExteriorPaper(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    trySeed(x, 0);
    trySeed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  while (head < tail) {
    const curr = queue[head++];
    const o = curr * 4;
    data[o + 3] = 0;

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
      if (isExteriorPaper(nb)) {
        visited[nb] = 1;
        queue[tail++] = nb;
      } else {
        const no = nb * 4;
        const minCh = Math.min(data[no], data[no + 1], data[no + 2]);
        if (minCh > 212) {
          data[no + 3] = Math.min(data[no + 3], Math.round(((242 - minCh) / 30) * 255));
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Find tight bounding box of remaining artwork
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return img.src;
  }

  const borderRadius = Math.max(7, Math.round(Math.max(maxX - minX, maxY - minY) * 0.048));
  const rimThickness = 2;
  const pad = borderRadius + rimThickness + 4;

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const outW = cropW + pad * 2;
  const outH = cropH + pad * 2;

  // Create solid tinted silhouettes for the paper rim & white vinyl backing
  const makeSilhouette = (fillStyle: string): HTMLCanvasElement => {
    const sil = document.createElement('canvas');
    sil.width = cropW;
    sil.height = cropH;
    const sctx = sil.getContext('2d');
    if (!sctx) return sil;
    sctx.drawImage(srcCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = fillStyle;
    sctx.fillRect(0, 0, cropW, cropH);
    return sil;
  };

  const rimSil = makeSilhouette('#CBBBA4');
  const vinylSil = makeSilhouette('#FFFDF9');

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const octx = outCanvas.getContext('2d');
  if (!octx) return srcCanvas.toDataURL('image/png');

  const stampRing = (sil: HTMLCanvasElement, radius: number, steps: number) => {
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius;
      octx.drawImage(sil, pad + dx, pad + dy);
    }
  };

  // 1. Subtle warm die-cut paper edge
  stampRing(rimSil, borderRadius + rimThickness, 28);
  stampRing(rimSil, (borderRadius + rimThickness) * 0.65, 20);

  // 2. Crisp creamy-white vinyl sticker border (bridge inner gaps smoothly)
  stampRing(vinylSil, borderRadius, 28);
  stampRing(vinylSil, borderRadius * 0.65, 20);
  stampRing(vinylSil, borderRadius * 0.32, 12);
  octx.drawImage(vinylSil, pad, pad);

  // 3. Original crisp cel-shaded sticker illustration on top
  octx.drawImage(srcCanvas, minX, minY, cropW, cropH, pad, pad, cropW, cropH);

  return outCanvas.toDataURL('image/png');
}

interface DieCutStickerProps {
  assetKey: string;
  alt?: string;
  className?: string;
  ghost?: boolean;
}

export const DieCutSticker: React.FC<DieCutStickerProps> = ({
  assetKey,
  alt,
  className = 'w-20 h-20',
  ghost = false,
}) => {
  const spec = MEDIA_ASSETS[assetKey];
  const rawSrc = spec?.path ?? `/assets/images/${assetKey}.png`;
  const [processedSrc, setProcessedSrc] = useState<string | null>(
    () => stickerCache.get(rawSrc) ?? null
  );

  useEffect(() => {
    const cached = stickerCache.get(rawSrc);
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
        const url = createDieCutStickerUrl(img);
        stickerCache.set(rawSrc, url);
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
    return <div className={`animate-pulse bg-[#EFE6D5]/60 rounded-full ${className}`} />;
  }

  return (
    <img
      src={processedSrc}
      alt={alt ?? spec?.label ?? assetKey}
      draggable={false}
      className={`object-contain select-none pointer-events-none ${
        ghost
          ? 'opacity-25 grayscale contrast-75'
          : 'drop-shadow-[0_4px_5px_rgba(44,30,22,0.26)]'
      } ${className}`}
    />
  );
};
