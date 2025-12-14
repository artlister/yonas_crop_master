import { AspectRatio, CropSettings } from '../types';

export const getRatioValue = (ratio: AspectRatio): number | null => {
  switch (ratio) {
    case AspectRatio.SQUARE: return 1;
    case AspectRatio.PORTRAIT: return 4 / 5;
    case AspectRatio.LANDSCAPE: return 1.91;
    case AspectRatio.VIDEO_LANDSCAPE: return 16 / 9;
    case AspectRatio.VIDEO_PORTRAIT: return 9 / 16;
    case AspectRatio.STANDARD: return 4 / 3;
    case AspectRatio.ORIGINAL: return null;
    default: return 1;
  }
};

export const processImage = async (
  file: File,
  settings: CropSettings
): Promise<{ blob: Blob; width: number; height: number; url: string }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const targetRatio = getRatioValue(settings.ratio);
      const srcW = img.naturalWidth;
      const srcH = img.naturalHeight;
      const srcRatio = srcW / srcH;

      let drawW, drawH, startX, startY;
      let finalW, finalH;

      // 1. Calculate Crop Dimensions
      if (targetRatio === null) {
        // Original aspect ratio
        drawW = srcW;
        drawH = srcH;
        startX = 0;
        startY = 0;
      } else {
        // Center Crop Logic
        if (srcRatio > targetRatio) {
          // Source is wider than target: Crop width
          drawH = srcH;
          drawW = srcH * targetRatio;
          startX = (srcW - drawW) / 2;
          startY = 0;
        } else {
          // Source is taller than target: Crop height
          drawW = srcW;
          drawH = srcW / targetRatio;
          startX = 0;
          startY = (srcH - drawH) / 2;
        }
      }

      // 2. Handle Scaling Down (if needed/requested)
      // Here we set the Canvas size. 
      // If settings.maxWidth is set and smaller than crop width, we scale down.
      finalW = drawW;
      finalH = drawH;

      if (settings.maxWidth > 0 && finalW > settings.maxWidth) {
        const scale = settings.maxWidth / finalW;
        finalW = settings.maxWidth;
        finalH = finalH * scale;
      }

      // 3. Enforce Even Resolutions (No odd numbers)
      finalW = Math.floor(finalW);
      finalH = Math.floor(finalH);

      if (finalW % 2 !== 0) finalW--;
      if (finalH % 2 !== 0) finalH--;

      // Prevent 0 dimensions
      finalW = Math.max(2, finalW);
      finalH = Math.max(2, finalH);

      const canvas = document.createElement('canvas');
      canvas.width = finalW;
      canvas.height = finalH;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // High quality smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Draw the cropped portion resized to the canvas
      ctx.drawImage(img, startX, startY, drawW, drawH, 0, 0, finalW, finalH);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve({
              blob,
              width: finalW,
              height: finalH,
              url: URL.createObjectURL(blob),
            });
          } else {
            reject(new Error('Canvas serialization failed'));
          }
        },
        file.type === 'image/png' ? 'image/png' : 'image/jpeg',
        0.92 // Quality for JPEGs
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };

    img.src = objectUrl;
  });
};
