import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

export interface ResponsiveImageData {
  src: string;
  srcSet: string;
  width: number;
  height: number;
}

export async function getResponsiveImage(
  source: ImageMetadata,
  requestedWidths: number[],
  quality = 72,
): Promise<ResponsiveImageData> {
  const widths = [...new Set(requestedWidths)]
    .filter((width) => width > 0 && width < source.width)
    .sort((a, b) => a - b);

  if (widths.length === 0) {
    widths.push(source.width);
  }

  const variants = await Promise.all(
    widths.map(async (width) => {
      const image = await getImage({
        src: source,
        width,
        format: 'webp',
        quality,
      });

      return { src: image.src, width: image.attributes.width };
    }),
  );

  const fallback = variants.find((variant) => variant.width >= 640) || variants.at(-1)!;

  return {
    src: fallback.src,
    srcSet: variants.map(({ src, width }) => `${src} ${width}w`).join(', '),
    width: source.width,
    height: source.height,
  };
}
