import type { CvDetectionResult, WallSide, WindowSegment } from "@/lib/types";

/**
 * Enhanced client-side Computer Vision analyzer for uploaded PNG/JPG floor plans.
 * Runs 100% locally in the browser using HTML5 Canvas:
 * 1. Grayscale conversion + adaptive contrast stretch (handles dim/colored plans!)
 * 2. 3x3 Sobel edge magnitude with percentile-adaptive thresholding
 * 3. Bounding box detection of architectural walls
 * 4. Wall-band edge density & bright-opening segmentation to infer window zones
 * 5. Annotated visual overlay preview (mint bounding box + orange window markers)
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

  const maxDim = 280;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(40, Math.round(img.width * scale));
  const h = Math.max(40, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h).data;
  const rawGray = new Float32Array(w * h);
  let gMin = 255;
  let gMax = 0;
  let colorSatSum = 0;
  let whiteBgCount = 0;

  for (let i = 0; i < w * h; i++) {
    const r = imgData[i * 4];
    const g = imgData[i * 4 + 1];
    const b = imgData[i * 4 + 2];
    const v = 0.299 * r + 0.587 * g + 0.114 * b;
    rawGray[i] = v;
    if (v < gMin) gMin = v;
    if (v > gMax) gMax = v;
    const chMax = Math.max(r, g, b);
    const chMin = Math.min(r, g, b);
    colorSatSum += chMax - chMin;
    if (v > 225) whiteBgCount++;
  }
  const avgColorSpread = colorSatSum / (w * h);
  const whiteBgRatio = whiteBgCount / (w * h);

  // Adaptive contrast normalization for low-contrast / photo uploads
  const span = Math.max(20, gMax - gMin);
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    gray[i] = ((rawGray[i] - gMin) / span) * 255;
  }

  // 3x3 Sobel edge magnitude
  const edges = new Float32Array(w * h);
  let maxMag = 0;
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
      if (mag > maxMag) maxMag = mag;
    }
  }

  // Adaptive threshold based on peak Sobel magnitude (clamped for stability)
  const threshold = Math.max(55, Math.min(130, maxMag * 0.28));
  let strongEdgeCount = 0;
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;

  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      if (edges[y * w + x] > threshold) {
        strongEdgeCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX + 12 || maxY <= minY + 12) {
    minX = Math.round(w * 0.08);
    maxX = Math.round(w * 0.92);
    minY = Math.round(h * 0.08);
    maxY = Math.round(h * 0.92);
  }

  const band = Math.max(5, Math.round(Math.min(maxX - minX, maxY - minY) * 0.09));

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
      if (meanBright > 180) {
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

  // Draw visual CV edge & opening overlay onto preview canvas!
  const overlayCanvas = document.createElement("canvas");
  overlayCanvas.width = w;
  overlayCanvas.height = h;
  const octx = overlayCanvas.getContext("2d");
  let previewDataUrl = dataUrl;

  if (octx) {
    octx.drawImage(canvas, 0, 0);
    // Faint dark wash so neon CV lines pop!
    octx.fillStyle = "rgba(30, 11, 75, 0.25)";
    octx.fillRect(0, 0, w, h);

    // Highlight strong Sobel wall pixels in cyan-mint
    const ovData = octx.getImageData(0, 0, w, h);
    for (let i = 0; i < w * h; i++) {
      if (edges[i] > threshold) {
        ovData.data[i * 4] = 47;      // #2fbf86 mint
        ovData.data[i * 4 + 1] = 191;
        ovData.data[i * 4 + 2] = 134;
        ovData.data[i * 4 + 3] = 255;
      }
    }
    octx.putImageData(ovData, 0, 0);

    // Room bounding box in gold
    octx.strokeStyle = "#ffd76a";
    octx.lineWidth = 3;
    octx.setLineDash([6, 4]);
    octx.strokeRect(minX, minY, maxX - minX, maxY - minY);
    octx.setLineDash([]);

    // Highlight detected window zones in bright coral-pink
    octx.strokeStyle = "#ff4f7b";
    octx.lineWidth = 6;
    octx.lineCap = "round";
    for (const win of detectedWindows) {
      octx.beginPath();
      if (win.wall === "N") {
        octx.moveTo(minX + win.startRatio * (maxX - minX), minY);
        octx.lineTo(minX + win.endRatio * (maxX - minX), minY);
      } else if (win.wall === "S") {
        octx.moveTo(minX + win.startRatio * (maxX - minX), maxY);
        octx.lineTo(minX + win.endRatio * (maxX - minX), maxY);
      } else if (win.wall === "W") {
        octx.moveTo(minX, minY + win.startRatio * (maxY - minY));
        octx.lineTo(minX, minY + win.endRatio * (maxY - minY));
      } else {
        octx.moveTo(maxX, minY + win.startRatio * (maxY - minY));
        octx.lineTo(maxX, minY + win.endRatio * (maxY - minY));
      }
      octx.stroke();
    }

    previewDataUrl = overlayCanvas.toDataURL("image/png");
  }

  const edgeDensity = Math.round((strongEdgeCount / (w * h)) * 1000) / 10;

  // Heuristic: real photos tend to have lots of colorful mid-tones, low white paper background,
  // or very noisy/high edge density compared to clean 2D top-down architectural floor plans.
  const looksLikePhoto =
    edgeDensity > 24 || (avgColorSpread > 28 && whiteBgRatio < 0.35);

  return {
    imageWidth: img.width,
    imageHeight: img.height,
    edgeDensity,
    looksLikePhoto,
    bounds: {
      x: Math.round((minX / w) * 100) / 100,
      y: Math.round((minY / h) * 100) / 100,
      w: Math.round(((maxX - minX) / w) * 100) / 100,
      h: Math.round(((maxY - minY) / h) * 100) / 100,
    },
    detectedWalls,
    detectedWindows: detectedWindows.slice(0, 3),
    summary: `Scanned ${img.width}×${img.height}px locally (adaptive Sobel ${edgeDensity}% edges). Green = walls, Gold = room box, Coral = ${detectedWindows.length} window opening(s).`,
    previewDataUrl,
  };
}
