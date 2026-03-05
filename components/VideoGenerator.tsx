
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { VideoResolution, AspectRatio, VideoGenerationConfig, GeneratedVideo, GenerationStatus } from '../types';
import { Icons, REASSURING_MESSAGES } from '../constants';
import { ConfigPanel } from './ConfigPanel';
import { VideoPlayer } from './VideoPlayer';

export const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [resolution, setResolution] = useState<VideoResolution>('720p');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [modelType, setModelType] = useState<'veo-3.1-fast-generate-preview' | 'veo-3.1-generate-preview'>('veo-3.1-fast-generate-preview');
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  const messageIntervalRef = useRef<number | null>(null);

  const startReassuringMessages = () => {
    let index = 0;
    setProgressMessage(REASSURING_MESSAGES[0]);
    messageIntervalRef.current = window.setInterval(() => {
      index = (index + 1) % REASSURING_MESSAGES.length;
      setProgressMessage(REASSURING_MESSAGES[index]);
    }, 8000);
  };

  const stopReassuringMessages = () => {
    if (messageIntervalRef.current) {
      clearInterval(messageIntervalRef.current);
      messageIntervalRef.current = null;
    }
  };

  const generateVideo = async () => {
    if (!prompt.trim()) return;

    setStatus(GenerationStatus.GENERATING);
    setError(null);
    startReassuringMessages();

    try {
      // Create fresh instance with latest key right before call
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

      let operation;
      try {
        operation = await ai.models.generateVideos({
          model: modelType,
          prompt: prompt,
          config: {
            numberOfVideos: 1,
            resolution: resolution,
            aspectRatio: aspectRatio
          }
        });
      } catch (genError: any) {
        // Handle initial call errors (Permissions/Billing)
        if (genError.message?.toLowerCase().includes("permission denied") || genError.message?.includes("403")) {
          // @ts-ignore
          await window.aistudio.openSelectKey();
          throw new Error("Permission Denied: Ensure you have selected a API key from a paid project with billing enabled.");
        }
        throw genError;
      }

      setStatus(GenerationStatus.POLLING);

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        try {
          operation = await ai.operations.getVideosOperation({ operation: operation });
        } catch (pollError: any) {
          if (pollError.message?.includes("Requested entity was not found")) {
            // @ts-ignore
            await window.aistudio.openSelectKey();
            throw new Error("API Key session expired or entity missing. Please re-select your key.");
          }
          if (pollError.message?.toLowerCase().includes("permission denied")) {
            // @ts-ignore
            await window.aistudio.openSelectKey();
            throw new Error("Access revoked or missing permissions. Use a paid project key.");
          }
          throw pollError;
        }
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      
      if (!downloadLink) {
        throw new Error("Operation completed but no video URI was returned.");
      }

      // Important: Append API key to download link
      const finalUri = `${downloadLink}&key=${process.env.API_KEY}`;
      
      const newVideo: GeneratedVideo = {
        id: Math.random().toString(36).substr(2, 9),
        uri: finalUri,
        prompt: prompt,
        timestamp: Date.now(),
        config: {
          prompt,
          resolution,
          aspectRatio,
          model: modelType
        }
      };

      setGeneratedVideos(prev => [newVideo, ...prev]);
      setStatus(GenerationStatus.SUCCESS);
      setPrompt('');
    } catch (err: any) {
      console.error("Studio Error:", err);
      setError(err.message || "An unexpected error occurred. Please check your network or API key.");
      setStatus(GenerationStatus.ERROR);
    } finally {
      stopReassuringMessages();
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row bg-slate-950 overflow-hidden">
      <div className={`md:w-80 glass-panel border-r border-slate-800 transition-all duration-300 ${isPanelOpen ? 'translate-x-0' : '-translate-x-full absolute z-40 h-full'}`}>
        <ConfigPanel 
          resolution={resolution}
          setResolution={setResolution}
          aspectRatio={aspectRatio}
          setAspectRatio={setAspectRatio}
          modelType={modelType}
          setModelType={setModelType}
          onClose={() => setIsPanelOpen(false)}
        />
      </div>

      <div className="flex-1 flex flex-col relative overflow-hidden">
        {!isPanelOpen && (
          <button 
            onClick={() => setIsPanelOpen(true)}
            className="absolute left-4 top-4 z-40 w-10 h-10 bg-slate-800 hover:bg-blue-600 rounded-full flex items-center justify-center transition-all border border-slate-700"
          >
            {Icons.Settings}
          </button>
        )}

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-4xl mx-auto space-y-8 pb-24">
            {(status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING) && (
              <div className="glass-panel border-blue-500/30 rounded-2xl p-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-2xl shadow-blue-500/5">
                <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto mb-6"></div>
                <h2 className="text-2xl font-bold mb-2">Creating Your Vision</h2>
                <p className="text-blue-400 font-medium animate-pulse">{progressMessage}</p>
                <div className="mt-8 grid grid-cols-4 gap-2 max-w-xs mx-auto">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className={`h-1 rounded-full bg-blue-500/30 overflow-hidden`}>
                      <div className="h-full bg-blue-500 animate-[loading_2s_infinite]" style={{ animationDelay: `${i * 0.2}s` }}></div>
                    </div>
                  ))}
                </div>
                <p className="mt-6 text-sm text-slate-500 italic">This usually takes 1-3 minutes. High quality renders may take longer.</p>
              </div>
            )}

            {status === GenerationStatus.ERROR && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 flex gap-4 items-start animate-in zoom-in-95 duration-300 shadow-lg">
                <div className="text-red-400 text-xl pt-1">{Icons.Warning}</div>
                <div className="flex-1">
                  <h3 className="text-red-400 font-bold mb-1">Access or Configuration Error</h3>
                  <p className="text-red-200/70 text-sm mb-4 leading-relaxed">{error}</p>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setStatus(GenerationStatus.IDLE)}
                      className="text-xs px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors font-semibold"
                    >
                      Dismiss
                    </button>
                    {error?.includes("Permission Denied") && (
                      <button 
                        // @ts-ignore
                        onClick={() => window.aistudio.openSelectKey().then(() => setStatus(GenerationStatus.IDLE))}
                        className="text-xs px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors font-semibold"
                      >
                        {Icons.Key} Switch to Paid Key
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {generatedVideos.map(video => (
                <VideoPlayer key={video.id} video={video} />
              ))}
            </div>

            {generatedVideos.length === 0 && status === GenerationStatus.IDLE && (
              <div className="py-20 text-center text-slate-500">
                <div className="text-6xl mb-6 opacity-20">{Icons.Video}</div>
                <h3 className="text-xl font-medium mb-2">Ready to direct?</h3>
                <p>Describe a cinematic scene below to begin.</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 md:p-6 glass-panel border-t border-slate-800 shadow-2xl absolute bottom-0 w-full z-30">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A breathtaking cinematic shot of a neon cyberpunk city during sunset..."
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl p-4 pr-12 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none h-14 md:h-20 transition-all placeholder:text-slate-600 text-sm md:text-base"
                disabled={status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        generateVideo();
                    }
                }}
              />
              <div className="absolute right-4 bottom-4 text-[10px] text-slate-600 font-mono">
                {prompt.length}/500
              </div>
            </div>
            <button
              onClick={generateVideo}
              disabled={!prompt.trim() || status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING}
              className={`md:w-32 py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                !prompt.trim() || status === GenerationStatus.GENERATING || status === GenerationStatus.POLLING
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20'
              }`}
            >
              {status === GenerationStatus.POLLING ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <> {Icons.Magic} Create </>
              )}
            </button>
          </div>
          <div className="max-w-4xl mx-auto mt-2 px-2 flex justify-between items-center text-[10px] uppercase tracking-wider text-slate-600 font-bold">
            <div className="flex gap-4">
              <span>Resolution: {resolution}</span>
              <span>Ratio: {aspectRatio}</span>
            </div>
            <span>Press Enter to start generation</span>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};
