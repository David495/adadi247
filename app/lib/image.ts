const SUPABASE_IMAGE_HOST = "jlrengogaquvztdryzkh.supabase.co";

const ALLOWED_IMAGE_WIDTHS = [
  16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840,
];

export function getOptimizedImageUrl(
  src: string | null | undefined,
  options: {
    width?: number;
    height?: number;
    quality?: number;
  } = {}
): string {
  if (!src) return "";

  try {
    const imageUrl = new URL(src);

    if (
      imageUrl.protocol !== "https:" ||
      imageUrl.hostname !== SUPABASE_IMAGE_HOST ||
      !imageUrl.pathname.startsWith("/storage/v1/object/public/")
    ) {
      return src;
    }

    const requestedWidth = Math.max(1, Math.round(options.width ?? 640));
    const width =
      ALLOWED_IMAGE_WIDTHS.find((allowedWidth) => allowedWidth >= requestedWidth) ??
      3840;
    const requestedQuality = Math.round(options.quality ?? 75);
    const quality =
      requestedQuality >= 60 && requestedQuality <= 75
        ? requestedQuality
        : 75;

    return `/_next/image?url=${encodeURIComponent(imageUrl.toString())}&w=${width}&q=${quality}`;
  } catch {
    return src;
  }
}