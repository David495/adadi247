const NEXT_IMAGE_WIDTHS = [128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840];

function getAllowedWidth(requestedWidth: number): number {
  return NEXT_IMAGE_WIDTHS.find((width) => width >= requestedWidth) ?? 3840;
}

export function getOptimizedImageUrl(
  src: string | null | undefined,
  options: {
    width?: number;
    height?: number;
    quality?: number;
  } = {}
): string {
  if (!src) return "";

  let imageUrl: URL;

  try {
    imageUrl = new URL(src);
  } catch {
    return src;
  }

  if (
    imageUrl.protocol !== "https:" ||
    imageUrl.hostname !== "jlrengogaquvztdryzkh.supabase.co" ||
    !imageUrl.pathname.startsWith("/storage/v1/object/public/")
  ) {
    return src;
  }

  const width = getAllowedWidth(options.width ?? 640);
  const quality = [60, 70, 75].includes(options.quality ?? 70)
    ? options.quality ?? 70
    : 70;

  return `/_next/image?url=${encodeURIComponent(imageUrl.toString())}&w=${width}&q=${quality}`;
}
