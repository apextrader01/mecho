/**
 * Automatically resizes and compresses uploaded photos in the browser
 * so 5MB–15MB phone camera images shrink to ~40KB–150KB before saving.
 */
export async function compressImageFile(
  file: File,
  maxSizePx = 1000,
  quality = 0.75
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result as string);
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSizePx || height > maxSizePx) {
          if (width >= height) {
            height = Math.round((height * maxSizePx) / width);
            width = maxSizePx;
          } else {
            width = Math.round((width * maxSizePx) / height);
            height = maxSizePx;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
