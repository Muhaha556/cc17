import type { CvDetectionResult, WallSide, WindowSegment } from "@/lib/types";

/**
 * Real client-side Computer Vision analyzer for uploaded PNG/JPG floor plans.
 * Runs 100% locally in the browser using HTML5 Canvas:
 * 1. Grayscale conversion
 * 2. 3x3 Sobel edge magnitude operator
 * 3. Bounding box detection of architectural ink/walls
 * 4. Wall-band edge density & bright-opening segmentation to infer window zones
 */
export async function analyzeFloorPlanImage(file: File): Promise<CvDetectionResult> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Invalid floor plan image"));
    el.src = dataUrl;
  });

  // Downscale for crisp fast Sobel processing
  const maxDim = 240;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(32, Math.round(img.width * scale));
  const h = Math.max(32, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h).data;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = imgData[i * 4];
    const g = imgData[i * 4 + 1];
    const b = imgData[i * 4 + 2];
    gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  // Sobel edge magnitude
  const edges = new Float32Array(w * h);
  let strongEdgeCount = 0;
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;

  const threshold = 95;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const gx =
        -gray[idx - w - 1] + gray[idx - w + 1] -
        2 * gray[idx - 1] + 2 * gray[idx + 1] -
        gray[idx + w - 1] + gray[idx + w + 1];
      const gy =
        -gray[idx - w - 1] - 2 * gray[idx - w] - gray[idx - w + 1] +
        gray[idx + w - 1] + 2 * gray[idx + w] + gray[idx + w + 1];
      const mag = Math.sqrt(gx * gx + gy * gy);
      edges[idx] = mag;
      if (mag > threshold) {
        strongEdgeCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Fallback bounds if blank/low-contrast upload
  if (maxX <= minX + 10 || maxY <= minY + 10) {
    minX = Math.round(w * 0.08);
    maxX = Math.round(w * 0.92);
    minY = Math.round(h * 0.08);
    maxY = Math.round(h * 0.92);
  }

  const band = Math.max(4, Math.round(Math.min(maxX - minX, maxY - minY) * 0.09));

  const avgEdgeInRect = (x0: number, y0: number, x1: number, y1: number) => {
    let sum = 0;
    let cnt = 0;
    for (let y = Math.max(1, y0); y < Math.min(h - 1, y1); y++) {
      for (let x = Math.max(1, x0); x < Math.min(w - 1, x1); x++) {
        sum += edges[y * w + x] > threshold ? 1 : 0;
        cnt++;
      }
    }
    return cnt > 0 ? Math.min(1, Math.round((sum / cnt) * 320) / 100) : 0;
  };

  const detectedWalls: Record<WallSide, number> = {
    N: avgEdgeInRect(minX, minY, maxX, minY + band),
    S: avgEdgeInRect(minX, maxY - band, maxX, maxY),
    W: avgEdgeInRect(minX, minY, minX + band, maxY),
    E: avgEdgeInRect(maxX - band, minY, maxX, maxY),
  };

  // Detect bright/open glass-gap segments along each perimeter wall
  const detectOpening = (side: WallSide): WindowSegment | null => {
    const steps = 16;
    let bestStart = 0;
    let bestLen = 0;
    let curStart = 0;
    let curLen = 0;

    for (let s = 0; s < steps; s++) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      let brightSum = 0;
      let cnt = 0;
      if (side === "N" || side === "S") {
        const y0 = side === "N" ? minY : maxY - band;
        const y1 = side === "N" ? minY + band : maxY;
        const x0 = Math.round(minX + t0 * (maxX - minX));
        const x1 = Math.round(minX + t1 * (maxX - minX));
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            brightSum += gray[y * w + x];
            cnt++;
          }
        }
      } else {
        const x0 = side === "W" ? minX : maxX - band;
        const x1 = side === "W" ? minX + band : maxX;
        const y0 = Math.round(minY + t0 * (maxY - minY));
        const y1 = Math.round(minY + t1 * (maxY - minY));
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            brightSum += gray[y * w + x];
            cnt++;
          }
        }
      }
      const meanBright = cnt > 0 ? brightSum / cnt : 0;
      if (meanBright > 185) {
        if (curLen === 0) curStart = s;
        curLen++;
        if (curLen > bestLen) {
          bestLen = curLen;
          bestStart = curStart;
        }
      } else {
        curLen = 0;
      }
    }

    if (bestLen < 2) return null;
    const startRatio = Math.max(0.08, Math.round((bestStart / steps) * 100) / 100);
    const endRatio = Math.min(0.92, Math.round(((bestStart + bestLen) / steps) * 100) / 100);
    return {
      id: `cv-win-${side}`,
      wall: side,
      startRatio,
      endRatio: Math.max(startRatio + 0.18, endRatio),
      label: `CV-Detected ${side} Opening`,
      shgcBase: 0.74,
    };
  };

  const detectedWindows: WindowSegment[] = [];
  for (const side of ["W", "S", "E", "N"] as WallSide[]) {
    const win = detectOpening(side);
    if (win) detectedWindows.push(win);
  }
  // Ensure at least one adjustable West glazing segment exists if plan is solid dark borders
  if (detectedWindows.length === 0) {
    detectedWindows.push({
      id: "cv-win-W-fallback",
      wall: "W",
      startRatio: 0.2,
      endRatio: 0.8,
      label: "Primary Sun Wall (editable)",
      shgcBase: 0.74,
    });
  }

  const edgeDensity = Math.round((strongEdgeCount / (w * h)) * 1000) / 10;

  return {
    imageWidth: img.width,
    imageHeight: img.height,
    edgeDensity,
    bounds: {
      x: Math.round((minX / w) * 100) / 100,
      y: Math.round((minY / h) * 100) / 100,
      w: Math.round(((maxX - minX) / w) * 100) / 100,
      h: Math.round(((maxY - minY) / h) * 100) / 100,
    },
    detectedWalls,
    detectedWindows: detectedWindows.slice(0, 3),
    summary: `Analyzed ${img.width}×${img.height}px locally (Sobel edge density ${edgeDensity}%). Detected ${detectedWindows.length} likely window/opening zone(s).`,
    previewDataUrl: dataUrl,
  };
}
