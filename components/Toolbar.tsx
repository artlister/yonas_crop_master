import React from 'react';
import { AspectRatio, CropSettings } from '../types';
import { Settings2, Trash2, Download, RefreshCw, Layers } from 'lucide-react';

interface ToolbarProps {
  settings: CropSettings;
  onSettingsChange: (newSettings: CropSettings) => void;
  onClearAll: () => void;
  onProcessAll: () => void;
  onDownloadAll: () => void;
  hasImages: boolean;
  isProcessing: boolean;
  processedCount: number;
  totalCount: number;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  settings,
  onSettingsChange,
  onClearAll,
  onProcessAll,
  onDownloadAll,
  hasImages,
  isProcessing,
  processedCount,
  totalCount
}) => {
  const isAllProcessed = hasImages && processedCount === totalCount && totalCount > 0;

  const handleRatioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onSettingsChange({ ...settings, ratio: e.target.value as AspectRatio });
  };

  const handleMaxWidthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onSettingsChange({ ...settings, maxWidth: parseInt(e.target.value, 10) });
  };

  return (
    <div className="sticky top-4 z-20 bg-slate-800/80 backdrop-blur-md border border-slate-700 rounded-2xl p-4 shadow-xl mb-8 flex flex-wrap gap-4 items-center justify-between transition-all duration-300">
      
      {/* Settings Group */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
          <Settings2 size={18} className="text-primary-400 ml-1" />
          
          <div className="flex flex-col">
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-0.5">Aspect Ratio</label>
            <select
              value={settings.ratio}
              onChange={handleRatioChange}
              disabled={isProcessing}
              className="bg-transparent text-sm font-medium text-slate-200 outline-none cursor-pointer hover:text-primary-300 transition-colors"
            >
              <option value={AspectRatio.SQUARE}>1:1 (Square)</option>
              <option value={AspectRatio.PORTRAIT}>4:5 (IG Portrait)</option>
              <option value={AspectRatio.LANDSCAPE}>1.91:1 (Link Image)</option>
              <option value={AspectRatio.VIDEO_LANDSCAPE}>16:9 (Video)</option>
              <option value={AspectRatio.VIDEO_PORTRAIT}>9:16 (TikTok/Story)</option>
              <option value={AspectRatio.STANDARD}>4:3 (Standard)</option>
              <option value={AspectRatio.ORIGINAL}>Original Ratio</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
          <Layers size={18} className="text-primary-400 ml-1" />
          <div className="flex flex-col">
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-0.5">Max Width</label>
            <select
              value={settings.maxWidth}
              onChange={handleMaxWidthChange}
              disabled={isProcessing}
              className="bg-transparent text-sm font-medium text-slate-200 outline-none cursor-pointer hover:text-primary-300 transition-colors"
            >
              <option value={0}>Original Size</option>
              <option value={1080}>1080px</option>
              <option value={1920}>1920px</option>
              <option value={2048}>2048px (2K)</option>
              <option value={3840}>3840px (4K)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Actions Group */}
      <div className="flex items-center gap-3 ml-auto">
        {hasImages && (
          <button
            onClick={onClearAll}
            disabled={isProcessing}
            className="p-2.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors disabled:opacity-50"
            title="Clear All"
          >
            <Trash2 size={20} />
          </button>
        )}

        <div className="h-8 w-px bg-slate-700 mx-1 hidden sm:block"></div>

        <button
          onClick={onProcessAll}
          disabled={!hasImages || isProcessing || isAllProcessed}
          className={`
            flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium shadow-lg shadow-black/20
            transition-all duration-300
            ${!hasImages || isAllProcessed
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-50' 
              : 'bg-primary-600 hover:bg-primary-500 text-white hover:shadow-primary-500/25 active:scale-95'}
          `}
        >
          {isProcessing ? (
            <RefreshCw size={18} className="animate-spin" />
          ) : (
            <RefreshCw size={18} />
          )}
          {isProcessing ? 'Processing...' : isAllProcessed ? 'All Done' : 'Crop All'}
        </button>

        <button
          onClick={onDownloadAll}
          disabled={!hasImages || processedCount === 0 || isProcessing}
          className={`
            flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium shadow-lg shadow-black/20
            transition-all duration-300
            ${(!hasImages || processedCount === 0)
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700' 
              : 'bg-emerald-600 hover:bg-emerald-500 text-white hover:shadow-emerald-500/25 active:scale-95 border border-emerald-500'}
          `}
        >
          <Download size={18} />
          Download ZIP
        </button>
      </div>
    </div>
  );
};