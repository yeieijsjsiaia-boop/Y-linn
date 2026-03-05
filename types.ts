
export type VideoResolution = '720p' | '1080p';
export type AspectRatio = '16:9' | '9:16';

export interface VideoGenerationConfig {
  prompt: string;
  resolution: VideoResolution;
  aspectRatio: AspectRatio;
  model: 'veo-3.1-fast-generate-preview' | 'veo-3.1-generate-preview';
}

export interface GeneratedVideo {
  id: string;
  uri: string;
  prompt: string;
  timestamp: number;
  config: VideoGenerationConfig;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  GENERATING = 'GENERATING',
  POLLING = 'POLLING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
