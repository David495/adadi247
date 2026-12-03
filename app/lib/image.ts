export function getOptimizedImageUrl(
  src: string | null | undefined,
  _options: {
    width?: number;
    height?: number;
    quality?: number;
  } = {}
): string {
  if (!src) return "";
  return src;
}
