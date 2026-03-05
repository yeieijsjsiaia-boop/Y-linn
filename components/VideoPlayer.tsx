
import React, { useState } from 'react';
import { GeneratedVideo } from '../types';
import { Icons } from '../constants';

interface VideoPlayerProps {
  video: GeneratedVideo;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ video }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="group glass-panel rounded-2xl overflow-hidden border border-slate-800 flex flex-col transition-all hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-900/10 animate-in fade-in zoom-in-95 duration-500">
      <div className={`relative bg-slate-900 overflow-hidden ${video.config.aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16] max-h-[500px]'}`}>
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          </div>
        )}
        <video
          src={video.uri}
          className={`w-full h-full object-cover transition-opacity duration-700 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
          controls
          onLoadedData={() => setIsLoaded(true)}
          autoPlay
          loop
          muted
        />
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <a 
            href={video.uri} 
            download={`video-${video.id}.mp4`}
            target="_blank"
            className="w-10 h-10 bg-black/60 backdrop-blur hover:bg-blue-600 rounded-full flex items-center justify-center text-white shadow-xl"
            title="Download Video"
          >
            {Icons.Download}
          </a>
        </div>
      </div>
      
      <div className="p-4 md:p-6 bg-slate-900/50">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
            {video.config.resolution} • {video.config.aspectRatio}
          </span>
          <span className="text-[10px] text-slate-500 font-medium">
            {new Date(video.timestamp).toLocaleTimeString()}
          </span>
        </div>
        <p className="text-sm text-slate-300 line-clamp-2 italic leading-relaxed">
          "{video.prompt}"
        </p>
      </div>
    </div>
  );
};
