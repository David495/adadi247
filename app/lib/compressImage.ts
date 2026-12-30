export type ImageCompressionOptions = {
  maxWidth: number;
  maxHeight: number;
  maxBytes: number;
  quality?: number;
};

export async function compressImageFile(
  file: File,
  options: ImageCompressionOptions
): Promise<File> {
  if (file.size <= options.maxBytes) return file;

  const bitmap = await createImageBitmap(file);
  const dimensionScales = [1, 0.85, 0.7, 0.55, 0.45];
  const qualities = [options.quality ?? 0.62, 0.52, 0.42, 0.32];
  let bestBlob: Blob | null = null;

  try {
    for (const dimensionScale of dimensionScales) {
      const scale = Math.min(
        1,
        (options.maxWidth * dimensionScale) / bitmap.width,
        (options.maxHeight * dimensionScale) / bitmap.height
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));

      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image compression is unavailable in this browser.");

      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of qualities) {
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(resolve, "image/webp", quality);
        });

        if (!blob) continue;
        if (!bestBlob || blob.size < bestBlob.size) bestBlob = blob;
        if (blob.size <= options.maxBytes) {
          const baseName = file.name.replace(/\\.[^.]+$/, "");
          return new File([blob], `${baseName}.webp`, {
            type: "image/webp",
            lastModified: Date.now(),
          });
        }
      }
    }
  } finally {
    bitmap.close();
  }

  if (!bestBlob) {
    throw new Error("We couldn't process this image. Please choose another image.");
  }

  const baseName = file.name.replace(/\\.[^.]+$/, "");
  return new File([bestBlob], `${baseName}.webp`, {
    type: "image/webp",
    lastModified: Date.now(),
  });
}
