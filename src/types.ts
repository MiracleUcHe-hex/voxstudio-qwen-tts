export type AppTab = 'tts' | 'voice-design' | 'voice-cloning' | 'voices' | 'history';

export type ModelSize = '1.7B' | '0.6B';

export type GenerationMode = 'CustomVoice' | 'VoiceDesign' | 'VoiceClone';

export interface PresetVoice {
  id: string;
  name: string;
  gender: 'Female' | 'Male';
  nativeLanguage: string;
  accent: string;
  description: string;
  tags: string[];
  avatarGradient: string;
  sampleLine: string;
}

export interface ClonedVoice {
  id: string;
  name: string;
  description: string;
  refText: string;
  refAudioBlob: Blob;
  refAudioName: string;
  createdAt: number;
  avatarGradient: string;
}

export type SelectedVoice =
  | { kind: 'preset'; voice: PresetVoice }
  | { kind: 'cloned'; voice: ClonedVoice };

export interface HistoryItem {
  id: string;
  text: string;
  mode: GenerationMode;
  voiceName: string;
  language: string;
  instruct?: string;
  modelUsed: string;
  generationTime: number;
  createdAt: number;
  audioBlob: Blob;
}

export interface GenerationSettings {
  language: string;
  modelSize: ModelSize;
  instruct: string;
}

export interface ColabHealth {
  status: 'ok' | 'error';
  device: string;
  gpu_name: string | null;
  vram_gb: number | null;
  dtype: string;
  loaded_model: string | null;
  qwen_tts_installed: boolean;
  ffmpeg_installed: boolean;
  latencyMs?: number;
}
