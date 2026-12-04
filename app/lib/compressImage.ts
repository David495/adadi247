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
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    options.maxWidth / bitmap.width,
    options.maxHeight / bitmap.height
  );

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Image compression is unavailable in this browser.");
  }

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const qualities = [
    options.quality ?? 0.76,
    0.66,
    0.56,
    0.46,
  ];

  let blob: Blob | null = null;
  for (const quality of qualities) {
    blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", quality);
    });

    if (blob && blob.size <= options.maxBytes) break;
  }

  if (!blob) {
    throw new Error("We couldn't process this image. Please choose another image.");
  }

  if (blob.size >= file.size) return file;

  const extension = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  const baseName = file.name.replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}.${extension}`, {
    type: blob.type,
    lastModified: Date.now(),
  });
}
