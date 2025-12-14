export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '4:5', // Instagram Portrait
  LANDSCAPE = '1.91:1', // Instagram Landscape / Link
  VIDEO_LANDSCAPE = '16:9',
  VIDEO_PORTRAIT = '9:16',
  STANDARD = '4:3',
  ORIGINAL = 'original'
}

export type ProcessingStatus = 'idle' | 'processing' | 'done' | 'error';

export interface ProcessedImage {
  id: string;
  originalFile: File;
  previewUrl: string; // The URL of the processed image (blob)
  originalWidth: number;
  originalHeight: number;
  processedWidth: number;
  processedHeight: number;
  status: ProcessingStatus;
  blob?: Blob;
  error?: string;
}

export interface CropSettings {
  ratio: AspectRatio;
  maxWidth: number; // 0 means no scaling down beyond crop
}