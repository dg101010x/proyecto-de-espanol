// Camera pipeline: getUserMedia → mirrored preview → 3-2-1 → crop circle at the
// oval → blob URL. Nothing leaves the browser; tracks stop right after capture.

export type CameraFailure = 'denied' | 'missing' | 'blocked' | 'unsupported' | 'busy';

export class CameraError extends Error {
  constructor(public kind: CameraFailure) {
    super(kind);
  }
}

export const FACE_SIZE = 480;

export async function openCamera(): Promise<MediaStream> {
  if (!window.isSecureContext) throw new CameraError('blocked');
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('unsupported');
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
  } catch (err) {
    const name = (err as DOMException)?.name;
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError')
      throw new CameraError('denied');
    if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'DevicesNotFoundError')
      throw new CameraError('missing');
    if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError')
      throw new CameraError('busy');
    throw new CameraError('blocked');
  }
}

export function stopStream(stream: MediaStream | null): void {
  stream?.getTracks().forEach((t) => t.stop());
}

/**
 * Crop a circle out of the live video that matches the on-screen oval guide.
 * The <video> uses object-fit: cover and is mirrored with CSS, so we reproduce
 * the same mapping here and mirror the output.
 */
export function captureCircle(video: HTMLVideoElement, guide: HTMLElement): HTMLCanvasElement {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const box = video.getBoundingClientRect();
  const g = guide.getBoundingClientRect();
  const scale = Math.max(box.width / vw, box.height / vh); // object-fit: cover
  const shownW = vw * scale;
  const shownH = vh * scale;
  const offX = (shownW - box.width) / 2;
  const offY = (shownH - box.height) / 2;

  // Oval center in on-screen (mirrored) coordinates → un-mirror → video coordinates.
  const cxScreen = g.left + g.width / 2 - box.left;
  const cyScreen = g.top + g.height / 2 - box.top;
  const cxUnmirrored = box.width - cxScreen;
  const sx = (cxUnmirrored + offX) / scale;
  const sy = (cyScreen + offY) / scale;
  const diameter = Math.max(g.width, g.height) / scale; // circle around the oval

  return drawCircle(video, sx - diameter / 2, sy - diameter / 2, diameter, true);
}

/** Center-crop an uploaded image into the same circular face format (also strips EXIF). */
export function circleFromImage(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const d = Math.min(w, h);
  // Faces in portrait photos usually sit in the upper part; bias the crop upward a bit.
  const sy = h > w ? Math.max(0, (h - d) * 0.3) : (h - d) / 2;
  return drawCircle(img, (w - d) / 2, sy, d, false);
}

function drawCircle(
  src: CanvasImageSource,
  sx: number,
  sy: number,
  size: number,
  mirror: boolean,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = FACE_SIZE;
  c.height = FACE_SIZE;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);
  ctx.save();
  ctx.beginPath();
  ctx.arc(FACE_SIZE / 2, FACE_SIZE / 2, FACE_SIZE / 2, 0, Math.PI * 2);
  ctx.clip();
  if (mirror) {
    ctx.translate(FACE_SIZE, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(src, sx, sy, size, size, 0, 0, FACE_SIZE, FACE_SIZE);
  ctx.restore();
  return c;
}

/** A small JPEG of the face (96×96, about 5 KB) for the live podium on the teacher's screen. */
export async function faceThumbnail(faceUrl: string, size = 96): Promise<string> {
  const img = new Image();
  img.src = faceUrl;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, 0, 0, size, size);
  return c.toDataURL('image/jpeg', 0.7);
}

export function canvasToUrl(c: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve, reject) => {
    c.toBlob((b) => (b ? resolve(URL.createObjectURL(b)) : reject(new Error('toBlob failed'))), 'image/jpeg', 0.9);
  });
}

/**
 * Sample the cheeks to tint the cartoon hands so they match the player.
 * The hue is clamped to a skin range so odd lighting can't produce green hands.
 */
export function sampleSkin(c: HTMLCanvasElement): string | null {
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const s = c.width;
  const regions = [
    [s * 0.3, s * 0.55],
    [s * 0.62, s * 0.55],
    [s * 0.46, s * 0.4],
  ];
  let r = 0,
    gr = 0,
    b = 0,
    n = 0;
  for (const [x, y] of regions) {
    const d = ctx.getImageData(Math.round(x), Math.round(y), Math.round(s * 0.08), Math.round(s * 0.08)).data;
    for (let i = 0; i < d.length; i += 4) {
      r += d[i];
      gr += d[i + 1];
      b += d[i + 2];
      n++;
    }
  }
  if (!n) return null;
  const [h, sat, l] = rgbToHsl(r / n, gr / n, b / n);
  const hue = Math.min(38, Math.max(14, h > 300 ? 20 : h));
  const satC = Math.min(55, Math.max(28, sat));
  const lightC = Math.min(82, Math.max(28, l));
  return `hsl(${hue.toFixed(0)} ${satC.toFixed(0)}% ${lightC.toFixed(0)}%)`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}
