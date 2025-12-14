import React, { useState, useCallback, useRef } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver'; // Note: In a real environment you'd npm install file-saver @types/file-saver
// But for this demo without package.json, we will implement a simple save helper if needed, 
// or assume standard module availability. Let's use a simple anchor tag hack for download if file-saver isn't present,
// but since I can't install packages, I will implement the download logic natively using Blob URLs.

import { DropZone } from './components/DropZone';
import { Toolbar } from './components/Toolbar';
import { ImageCard } from './components/ImageCard';
import { ProcessedImage, AspectRatio, CropSettings } from './types';
import { processImage } from './utils/imageProcessor';
import { Scissors, Github } from 'lucide-react';

const MAX_IMAGES = 50;

function App() {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cropSettings, setCropSettings] = useState<CropSettings>({
    ratio: AspectRatio.SQUARE,
    maxWidth: 0
  });

  const processedCount = images.filter(img => img.status === 'done').length;

  // Handle file uploads
  const handleFilesDropped = useCallback((files: File[]) => {
    if (images.length + files.length > MAX_IMAGES) {
      alert(`Limit exceeded. You can only process up to ${MAX_IMAGES} images at once.`);
      return;
    }

    const newImages: ProcessedImage[] = files.map(file => ({
      id: crypto.randomUUID(),
      originalFile: file,
      previewUrl: URL.createObjectURL(file), // Initially show original
      originalWidth: 0, // Will be set on first load/process attempt or could read beforehand
      originalHeight: 0,
      processedWidth: 0,
      processedHeight: 0,
      status: 'idle'
    }));

    setImages(prev => [...prev, ...newImages]);
  }, [images.length]);

  // Handle removing a single image
  const handleRemoveImage = useCallback((id: string) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img?.previewUrl) URL.revokeObjectURL(img.previewUrl);
      return prev.filter(i => i.id !== id);
    });
  }, []);

  // Handle clearing all
  const handleClearAll = useCallback(() => {
    images.forEach(img => URL.revokeObjectURL(img.previewUrl));
    setImages([]);
  }, [images]);

  // Process a single image
  const processSingleImage = async (img: ProcessedImage, settings: CropSettings): Promise<ProcessedImage> => {
    try {
      const result = await processImage(img.originalFile, settings);
      
      // Revoke old URL to avoid leaks
      if (img.previewUrl && img.previewUrl !== result.url) {
        // Only revoke if it was a blob url we created.
        // For simplicity, we just manage URLs carefully.
      }

      return {
        ...img,
        status: 'done',
        blob: result.blob,
        processedWidth: result.width,
        processedHeight: result.height,
        previewUrl: result.url,
        // We might want to capture original dimensions if we haven't yet
        originalWidth: img.originalWidth || 0, // In a real app we'd get this during the image load
        originalHeight: img.originalHeight || 0,
      };
    } catch (error) {
      console.error(error);
      return {
        ...img,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  // Process All Images
  const handleProcessAll = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    // We process sequentially to avoid freezing the UI with 50 heavy canvas operations
    // and to show progress.
    // We update state after each image to show progress.
    
    // Create a copy of current images to iterate
    const currentImages = [...images];
    
    // Create a new array to store updates
    // Actually, we need to update the main state index by index
    
    for (let i = 0; i < currentImages.length; i++) {
      const img = currentImages[i];
      
      // Update status to processing
      setImages(prev => prev.map(p => p.id === img.id ? { ...p, status: 'processing' } : p));

      // Process
      const processed = await processSingleImage(img, cropSettings);

      // Update result
      setImages(prev => prev.map(p => p.id === img.id ? processed : p));
      
      // Small delay to allow UI render
      await new Promise(r => setTimeout(r, 50));
    }

    setIsProcessing(false);
  };

  // Whenever settings change, we reset status to 'idle' so user knows they need to re-process
  // Or we could auto-process. Let's manual process to avoid lag on dropdown change.
  const handleSettingsChange = (newSettings: CropSettings) => {
    setCropSettings(newSettings);
    // Reset status of processed images to idle indicating they are stale relative to new settings
    setImages(prev => prev.map(img => ({ ...img, status: 'idle' })));
  };

  // Download All as Zip
  const handleDownloadAll = async () => {
    const zip = new JSZip();
    const processedImages = images.filter(img => img.status === 'done' && img.blob);
    
    if (processedImages.length === 0) return;

    processedImages.forEach((img, index) => {
      const ext = img.originalFile.type.split('/')[1] || 'jpg';
      const originalName = img.originalFile.name.substring(0, img.originalFile.name.lastIndexOf('.')) || `image-${index}`;
      const fileName = `${originalName}_cropped.${ext}`;
      if (img.blob) {
        zip.file(fileName, img.blob);
      }
    });

    const content = await zip.generateAsync({ type: 'blob' });
    
    // Simple download trigger
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = `cropped_images_${new Date().getTime()}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Header */}
      <header className="py-8 flex items-center justify-between border-b border-slate-800 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Scissors className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
              CropMaster Pro
            </h1>
            <p className="text-sm text-slate-500 font-medium">Bulk Image Processor</p>
          </div>
        </div>
        
        <div className="text-right hidden sm:block">
           <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
            React 18 + Canvas API
           </span>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {images.length === 0 ? (
          <div className="max-w-2xl mx-auto mt-20">
            <DropZone onFilesDropped={handleFilesDropped} />
          </div>
        ) : (
          <>
            <Toolbar
              settings={cropSettings}
              onSettingsChange={handleSettingsChange}
              onClearAll={handleClearAll}
              onProcessAll={handleProcessAll}
              onDownloadAll={handleDownloadAll}
              hasImages={images.length > 0}
              isProcessing={isProcessing}
              processedCount={processedCount}
              totalCount={images.length}
            />

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {images.map(img => (
                <ImageCard 
                  key={img.id} 
                  item={img} 
                  onRemove={isProcessing ? () => {} : handleRemoveImage} 
                />
              ))}
              
              {/* Add More Button */}
              {images.length < MAX_IMAGES && !isProcessing && (
                <div className="relative group">
                  <div className="absolute inset-0 border-2 border-dashed border-slate-700 rounded-xl group-hover:border-slate-500 transition-colors"></div>
                   <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files) handleFilesDropped(Array.from(e.target.files));
                      e.target.value = '';
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 group-hover:text-slate-300">
                    <span className="text-4xl mb-1">+</span>
                    <span className="text-xs font-medium">Add Images</span>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>
      
      <div className="fixed bottom-4 right-4 text-slate-700 text-xs select-none">
        {images.length} / {MAX_IMAGES}
      </div>
    </div>
  );
}

export default App;