import React from 'react';
import { ProcessedImage } from '../types';
import { CheckCircle2, AlertTriangle, Loader2, X } from 'lucide-react';

interface ImageCardProps {
  item: ProcessedImage;
  onRemove: (id: string) => void;
}

export const ImageCard: React.FC<ImageCardProps> = ({ item, onRemove }) => {
  return (
    <div className="group relative bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-lg hover:shadow-xl hover:border-slate-600 transition-all duration-300">
      
      {/* Remove Button */}
      <button
        onClick={() => onRemove(item.id)}
        className="absolute top-2 right-2 z-10 p-1.5 bg-black/50 hover:bg-red-500/90 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
        title="Remove image"
      >
        <X size={14} />
      </button>

      {/* Image Preview */}
      <div className="relative aspect-square w-full bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] bg-slate-900">
        <img
          src={item.previewUrl}
          alt={item.originalFile.name}
          className="w-full h-full object-contain p-2"
        />
        
        {/* Status Overlay */}
        {item.status === 'processing' && (
          <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center backdrop-blur-[1px]">
            <Loader2 className="animate-spin text-primary-400" size={32} />
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-3 border-t border-slate-700">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h4 className="text-sm font-medium text-slate-200 truncate w-full" title={item.originalFile.name}>
            {item.originalFile.name}
          </h4>
          
          <div className="shrink-0">
             {item.status === 'done' && <CheckCircle2 size={16} className="text-emerald-500" />}
             {item.status === 'error' && <AlertTriangle size={16} className="text-amber-500" />}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>{item.status === 'done' ? `${item.processedWidth}x${item.processedHeight}` : `${item.originalWidth || '?'}x${item.originalHeight || '?'}`}</span>
          <span className="uppercase tracking-wide opacity-75">{item.originalFile.type.split('/')[1]}</span>
        </div>

        {item.error && (
          <p className="mt-1 text-[10px] text-amber-500 leading-tight">
            {item.error}
          </p>
        )}
      </div>
    </div>
  );
};