import React, { useCallback, useState } from 'react';
import { Upload, FileImage, AlertCircle } from 'lucide-react';

interface DropZoneProps {
  onFilesDropped: (files: File[]) => void;
  disabled?: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesDropped, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files) as File[];
      const validFiles = droppedFiles.filter(f => f.type.startsWith('image/'));
      onFilesDropped(validFiles);
    }
  }, [onFilesDropped, disabled]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      onFilesDropped(selectedFiles);
    }
    // Reset input so same files can be selected again if needed
    e.target.value = '';
  }, [onFilesDropped]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative border-2 border-dashed rounded-xl p-10 text-center transition-all duration-300
        flex flex-col items-center justify-center min-h-[200px] cursor-pointer group
        ${disabled ? 'opacity-50 cursor-not-allowed border-slate-700 bg-slate-900' : ''}
        ${isDragging 
          ? 'border-primary-500 bg-primary-500/10 scale-[1.01] shadow-2xl shadow-primary-500/20' 
          : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 bg-slate-900'}
      `}
    >
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileSelect}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        disabled={disabled}
      />
      
      <div className={`p-4 rounded-full mb-4 transition-colors duration-300 ${isDragging ? 'bg-primary-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-primary-400'}`}>
        {isDragging ? <Upload size={32} /> : <FileImage size={32} />}
      </div>
      
      <h3 className="text-lg font-semibold text-slate-200 mb-2">
        {isDragging ? 'Drop images now' : 'Drag & drop images here'}
      </h3>
      <p className="text-slate-400 text-sm max-w-sm">
        Or click to browse. Supported formats: JPG, PNG, WEBP.
        <br />
        <span className="text-xs text-slate-500 mt-1 block">Max 50 images per batch.</span>
      </p>

      {disabled && (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center rounded-xl">
           <span className="flex items-center gap-2 text-slate-300 font-medium px-4 py-2 bg-slate-800 rounded-lg shadow-lg border border-slate-700">
             <AlertCircle size={18} /> Processing in progress...
           </span>
        </div>
      )}
    </div>
  );
};