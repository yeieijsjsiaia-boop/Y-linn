
import React from 'react';
import { VideoResolution, AspectRatio } from '../types';
import { Icons } from '../constants';

interface ConfigPanelProps {
  resolution: VideoResolution;
  setResolution: (res: VideoResolution) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ratio: AspectRatio) => void;
  modelType: 'veo-3.1-fast-generate-preview' | 'veo-3.1-generate-preview';
  setModelType: (type: 'veo-3.1-fast-generate-preview' | 'veo-3.1-generate-preview') => void;
  onClose: () => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  resolution,
  setResolution,
  aspectRatio,
  setAspectRatio,
  modelType,
  setModelType,
  onClose
}) => {
  return (
    <div className="flex flex-col h-full p-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-lg font-bold flex items-center gap-2">
          {Icons.Settings} Settings
        </h2>
        <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
          <i className="fas fa-xmark"></i>
        </button>
      </div>

      <div className="space-y-8 flex-1">
        {/* Model Selection */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Generation Model</label>
          <div className="flex flex-col gap-2">
            {[
              { id: 'veo-3.1-fast-generate-preview', name: 'Fast Preview', desc: 'Speed-optimized generation' },
              { id: 'veo-3.1-generate-preview', name: 'High Quality', desc: 'Max fidelity, more reference options' }
            ].map(model => (
              <button
                key={model.id}
                onClick={() => setModelType(model.id as any)}
                className={`p-3 text-left rounded-xl border transition-all ${
                  modelType === model.id 
                    ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' 
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="text-sm font-semibold">{model.name}</div>
                <div className="text-[10px] opacity-70">{model.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Resolution Selection */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Resolution</label>
          <div className="grid grid-cols-2 gap-2">
            {(['720p', '1080p'] as VideoResolution[]).map(res => (
              <button
                key={res}
                onClick={() => setResolution(res)}
                className={`py-2 px-4 rounded-lg border text-sm font-medium transition-all ${
                  resolution === res 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' 
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400'
                }`}
              >
                {res}
              </button>
            ))}
          </div>
        </div>

        {/* Aspect Ratio Selection */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Aspect Ratio</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: '16:9', label: 'Landscape', icon: 'fa-rectangle-list' },
              { id: '9:16', label: 'Portrait', icon: 'fa-mobile-screen-button' }
            ].map(ratio => (
              <button
                key={ratio.id}
                onClick={() => setAspectRatio(ratio.id as AspectRatio)}
                className={`py-4 px-2 rounded-lg border text-center transition-all ${
                  aspectRatio === ratio.id 
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' 
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="mb-2 text-lg"><i className={`fas ${ratio.icon}`}></i></div>
                <div className="text-xs font-bold">{ratio.id}</div>
                <div className="text-[10px] opacity-60 uppercase tracking-tighter">{ratio.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4">
          <div className="flex gap-2 text-blue-400 mb-2">
            <span className="text-sm">{Icons.Info}</span>
            <span className="text-xs font-bold uppercase tracking-wider">Tips</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Detailed prompts work best. Include lighting, camera angles, and specific visual styles like "cinematic", "cyberpunk", or "hand-held camera".
          </p>
        </div>
      </div>
    </div>
  );
};
