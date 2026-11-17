/** Taille maximale acceptée avant compression (les photos de téléphone font 3 à 8 Mo). */
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export type ImageError = "type" | "size" | "read";

/** Réduit une photo à 1280 px de côté maximum en JPEG (≈ 150 Ko). Rejette avec un code ImageError. */
export async function compressImage(file: File, maxSide = 1280, quality = 0.8): Promise<string> {
  if (!file.type.startsWith("image/")) throw "type" as ImageError;
  if (file.size > MAX_IMAGE_BYTES) throw "size" as ImageError;
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode"));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", quality);
  } catch {
    throw "read" as ImageError;
  } finally {
    URL.revokeObjectURL(url);
  }
}
