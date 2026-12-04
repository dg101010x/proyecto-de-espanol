import { canvasToUrl, circleFromImage, sampleSkin } from './capture';

export interface FaceResult {
  url: string;
  skin: string | null;
}

/** Reads an uploaded image entirely in memory and returns a circular face blob URL. */
export async function faceFromFile(file: File): Promise<FaceResult> {
  if (!file.type.startsWith('image/')) throw new Error('not-image');
  const tmp = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = tmp;
    await img.decode();
    const canvas = circleFromImage(img);
    return { url: await canvasToUrl(canvas), skin: sampleSkin(canvas) };
  } finally {
    URL.revokeObjectURL(tmp);
  }
}

export const DEFAULT_SKIN = '#d9a27a';

export function applySkin(color: string | null): void {
  document.documentElement.style.setProperty('--skin', color ?? DEFAULT_SKIN);
}
