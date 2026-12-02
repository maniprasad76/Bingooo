export interface ImageAsset {
  base: string;
  widths: number[];
  formats: ('avif' | 'webp')[];
  fallback: string;
  width: number;
  height: number;
}

export const IMAGES: Record<string, ImageAsset> = {};

export function imageSrcSet(image: ImageAsset, format: string): string {
  if (image.widths.length === 1) return `${image.base}-${image.widths[0]}.${format}`;
  return image.widths.map((w) => `${image.base}-${w}.${format} ${w}w`).join(', ');
}
