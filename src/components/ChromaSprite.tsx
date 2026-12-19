import { useEffect, useState } from 'react';

export interface CropRegion {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ChromaSpriteProps {
  src: string;
  alt: string;
  cropRegion?: CropRegion;
  className?: string;
  style?: React.CSSProperties;
}

const spriteCache = new Map<string, string>();
const inflightCache = new Map<string, Promise<string>>();

function buildKey(src: string, crop?: CropRegion): string {
  if (!crop) return `v2|${src}`;
  return `v2|${src}|${crop.x.toFixed(3)},${crop.y.toFixed(3)},${crop.w.toFixed(3)},${crop.h.toFixed(3)}`;
}

/**
 * Strips pure chroma-key green (#00FF00) OR studio white (#FFFFFF) backgrounds
 * automatically by sampling the sprite perimeter.
 *
 * - Green-screen sprites: chroma-key + green spill suppression + soft alpha feathering.
 * - White-background sprites: 4-neighbor perimeter BFS flood-fill + pure-white enclosed
 *   gap cleanup (between arms/legs, skipping tiny eye/teeth highlights) + 2-pass
 *   anti-aliased edge fringe removal so white clothing/cream blazers stay intact while
 *   zero white box or halo ever appears on dark scenes.
 */
export function processChromaSprite(src: string, crop?: CropRegion): Promise<string> {
  const key = buildKey(src, crop);
  const existing = spriteCache.get(key);
  if (existing) return Promise.resolve(existing);
  const pending = inflightCache.get(key);
  if (pending) return pending;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const sx = crop ? Math.floor(crop.x * iw) : 0;
        const sy = crop ? Math.floor(crop.y * ih) : 0;
        const sw = crop ? Math.max(1, Math.floor(crop.w * iw)) : iw;
        const sh = crop ? Math.max(1, Math.floor(crop.h * ih)) : ih;

        const canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        const imgData = ctx.getImageData(0, 0, sw, sh);
        const data = imgData.data;
        const totalPixels = sw * sh;

        // 1. Sample perimeter pixels to auto-detect Green-screen vs White-backdrop
        let greenBorder = 0;
        let whiteBorder = 0;
        let sampleCount = 0;
        const stepX = Math.max(1, Math.floor(sw / 40));
        const stepY = Math.max(1, Math.floor(sh / 40));

        const checkSample = (x: number, y: number) => {
          const idx = (y * sw + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
          const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
          const maxRB = r > b ? r : b;
          sampleCount++;
          if (g > 100 && g - maxRB > 48) {
            greenBorder++;
          } else if (minC >= 224 && maxC - minC <= 22) {
            whiteBorder++;
          }
        };

        for (let x = 0; x < sw; x += stepX) {
          checkSample(x, 0);
          checkSample(x, sh - 1);
        }
        for (let y = 0; y < sh; y += stepY) {
          checkSample(0, y);
          checkSample(sw - 1, y);
        }

        const isWhiteBg = whiteBorder > greenBorder && whiteBorder >= sampleCount * 0.24;

        if (isWhiteBg) {
          // --- WHITE BACKDROP REMOVAL VIA PERIMETER BFS FLOOD-FILL ---
          const bgMask = new Uint8Array(totalPixels);
          const queue = new Int32Array(totalPixels);
          let head = 0;
          let tail = 0;

          const isOuterWhite = (p: number): boolean => {
            const idx = p * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
            const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
            const lum = (r + g + b) / 3;
            return (minC >= 224 && maxC - minC <= 22) || (lum >= 234 && maxC - minC <= 18);
          };

          const seedBorder = (x: number, y: number) => {
            const p = y * sw + x;
            if (!bgMask[p] && isOuterWhite(p)) {
              bgMask[p] = 1;
              queue[tail++] = p;
            }
          };

          for (let x = 0; x < sw; x++) {
            seedBorder(x, 0);
            seedBorder(x, sh - 1);
          }
          for (let y = 1; y < sh - 1; y++) {
            seedBorder(0, y);
            seedBorder(sw - 1, y);
          }

          // BFS expansion through connected neutral-white backdrop
          while (head < tail) {
            const p = queue[head++];
            const x = p % sw;
            const y = (p - x) / sw;

            if (x > 0) {
              const np = p - 1;
              if (!bgMask[np] && isOuterWhite(np)) {
                bgMask[np] = 1;
                queue[tail++] = np;
              }
            }
            if (x < sw - 1) {
              const np = p + 1;
              if (!bgMask[np] && isOuterWhite(np)) {
                bgMask[np] = 1;
                queue[tail++] = np;
              }
            }
            if (y > 0) {
              const np = p - sw;
              if (!bgMask[np] && isOuterWhite(np)) {
                bgMask[np] = 1;
                queue[tail++] = np;
              }
            }
            if (y < sh - 1) {
              const np = p + sw;
              if (!bgMask[np] && isOuterWhite(np)) {
                bgMask[np] = 1;
                queue[tail++] = np;
              }
            }
          }

          // Enclosed pure-white hole cleanup (e.g. gaps between arm & waist or between legs)
          // Only removes pure #FFFFFF/#FEFEFE pockets (>= 160px) so eye whites & clothing stay untouched
          const holeVisited = new Uint8Array(totalPixels);
          const compBuf = new Int32Array(totalPixels);
          const isStrictPureWhite = (p: number): boolean => {
            const idx = p * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
            const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
            return minC >= 246 && maxC - minC <= 8;
          };

          for (let p = 0; p < totalPixels; p++) {
            if (bgMask[p] || holeVisited[p] || !isStrictPureWhite(p)) continue;
            let cHead = 0;
            let cTail = 0;
            holeVisited[p] = 1;
            compBuf[cTail++] = p;
            let sumLum = 0;

            while (cHead < cTail) {
              const cp = compBuf[cHead++];
              const cIdx = cp * 4;
              sumLum += (data[cIdx] + data[cIdx + 1] + data[cIdx + 2]) / 3;
              const cx = cp % sw;
              const cy = (cp - cx) / sw;

              if (cx > 0) {
                const np = cp - 1;
                if (!bgMask[np] && !holeVisited[np] && isStrictPureWhite(np)) {
                  holeVisited[np] = 1;
                  compBuf[cTail++] = np;
                }
              }
              if (cx < sw - 1) {
                const np = cp + 1;
                if (!bgMask[np] && !holeVisited[np] && isStrictPureWhite(np)) {
                  holeVisited[np] = 1;
                  compBuf[cTail++] = np;
                }
              }
              if (cy > 0) {
                const np = cp - sw;
                if (!bgMask[np] && !holeVisited[np] && isStrictPureWhite(np)) {
                  holeVisited[np] = 1;
                  compBuf[cTail++] = np;
                }
              }
              if (cy < sh - 1) {
                const np = cp + sw;
                if (!bgMask[np] && !holeVisited[np] && isStrictPureWhite(np)) {
                  holeVisited[np] = 1;
                  compBuf[cTail++] = np;
                }
              }
            }

            if (cTail >= 160 && cTail < totalPixels * 0.18 && sumLum / cTail >= 250) {
              for (let i = 0; i < cTail; i++) {
                bgMask[compBuf[i]] = 1;
              }
            }
          }

          // Clear background mask pixels
          for (let p = 0; p < totalPixels; p++) {
            if (bgMask[p]) {
              data[p * 4 + 3] = 0;
            }
          }

          // 2-pass anti-aliased edge feathering & white-fringe decontamination
          const edgeDist = new Uint8Array(totalPixels);
          for (let y = 1; y < sh - 1; y++) {
            const row = y * sw;
            for (let x = 1; x < sw - 1; x++) {
              const p = row + x;
              if (bgMask[p]) continue;
              if (
                bgMask[p - 1] ||
                bgMask[p + 1] ||
                bgMask[p - sw] ||
                bgMask[p + sw] ||
                bgMask[p - sw - 1] ||
                bgMask[p - sw + 1] ||
                bgMask[p + sw - 1] ||
                bgMask[p + sw + 1]
              ) {
                edgeDist[p] = 1;
              }
            }
          }
          for (let y = 1; y < sh - 1; y++) {
            const row = y * sw;
            for (let x = 1; x < sw - 1; x++) {
              const p = row + x;
              if (bgMask[p] || edgeDist[p]) continue;
              if (
                edgeDist[p - 1] === 1 ||
                edgeDist[p + 1] === 1 ||
                edgeDist[p - sw] === 1 ||
                edgeDist[p + sw] === 1
              ) {
                edgeDist[p] = 2;
              }
            }
          }

          for (let p = 0; p < totalPixels; p++) {
            const d = edgeDist[p];
            if (d === 0) continue;
            const idx = p * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
            const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
            const sat = maxC - minC;
            const lum = (r + g + b) / 3;

            if (d === 1) {
              if (lum > 205 && sat < 34) {
                data[idx + 3] = Math.max(0, Math.round(((245 - lum) / 40) * 140));
              } else if (lum > 155 && sat < 45) {
                const factor = Math.max(0.35, (235 - lum) / 90);
                data[idx + 3] = Math.min(235, Math.round(255 * factor));
                data[idx] = Math.max(0, Math.round(r * 0.88));
                data[idx + 1] = Math.max(0, Math.round(g * 0.88));
                data[idx + 2] = Math.max(0, Math.round(b * 0.88));
              } else {
                data[idx + 3] = 228;
              }
            } else if (d === 2 && lum > 224 && sat < 24) {
              data[idx + 3] = Math.max(90, Math.round(((255 - lum) / 35) * 210));
            }
          }
        } else {
          // --- CHROMA GREEN SCREEN REMOVAL + GREEN SPILL SUPPRESSION ---
          for (let p = 0; p < totalPixels; p++) {
            const idx = p * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const maxRB = r > b ? r : b;
            const excess = g - maxRB;

            if (g > 96 && excess > 48) {
              data[idx + 3] = 0;
            } else if (g > 74 && excess > 16) {
              const t = (excess - 16) / (48 - 16);
              const alpha = Math.max(0, Math.min(255, Math.round(255 * (1 - t))));
              data[idx + 3] = alpha;
              if (g > maxRB + 5) {
                data[idx + 1] = maxRB + 5;
              }
            } else if (g > 60 && excess > 10) {
              data[idx + 1] = maxRB + 8;
            }
          }
        }

        // Compute tight opaque bounding box
        let minX = sw;
        let minY = sh;
        let maxX = 0;
        let maxY = 0;
        let foundOpaque = false;

        for (let y = 0; y < sh; y++) {
          const row = y * sw;
          for (let x = 0; x < sw; x++) {
            if (data[(row + x) * 4 + 3] > 32) {
              foundOpaque = true;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        let finalCanvas = canvas;
        if (foundOpaque && maxX > minX && maxY > minY) {
          const pad = 4;
          const cx = Math.max(0, minX - pad);
          const cy = Math.max(0, minY - pad);
          const cw = Math.min(sw - cx, maxX - minX + 1 + pad * 2);
          const ch = Math.min(sh - cy, maxY - minY + 1 + pad * 2);

          const trimmed = document.createElement('canvas');
          trimmed.width = cw;
          trimmed.height = ch;
          const tctx = trimmed.getContext('2d');
          if (tctx) {
            tctx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
            finalCanvas = trimmed;
          }
        }

        const dataUrl = finalCanvas.toDataURL('image/png');
        spriteCache.set(key, dataUrl);
        resolve(dataUrl);
      } catch {
        resolve(src);
      } finally {
        inflightCache.delete(key);
      }
    };
    img.onerror = () => {
      inflightCache.delete(key);
      resolve(src);
    };
    img.src = src;
  });

  inflightCache.set(key, task);
  return task;
}

export function preloadChromaSprites(sources: string[]): void {
  sources.forEach((src) => {
    void processChromaSprite(src);
  });
}

export function ChromaSprite({ src, alt, cropRegion, className, style }: ChromaSpriteProps) {
  const cacheKey = buildKey(src, cropRegion);
  const cachedImmediate = spriteCache.get(cacheKey);
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(() => cachedImmediate || null);

  useEffect(() => {
    const cached = spriteCache.get(cacheKey);
    if (cached) {
      setResolvedUrl(cached);
      return;
    }
    let alive = true;
    processChromaSprite(src, cropRegion).then((url) => {
      if (alive) setResolvedUrl(url);
    });
    return () => {
      alive = false;
    };
  }, [cacheKey, src, cropRegion]);

  // Prefer immediate cached sprite when switching so outfit/couple swaps have zero blink
  const activeUrl = cachedImmediate || resolvedUrl;
  if (!activeUrl) {
    return null;
  }

  return (
    <img
      src={activeUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      className={className}
      style={style}
    />
  );
}
