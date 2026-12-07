import { useState } from 'react';
import {
  AudioLines,
  ChevronDown,
  Loader2,
  Mic2,
  RotateCcw,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  ClonedVoice,
  GenerationSettings,
  PresetVoice,
  SelectedVoice,
} from '../types';
import {
  PRESET_VOICES,
  SAMPLE_SCRIPTS,
  STYLE_PRESETS,
  SUPPORTED_LANGUAGES,
} from '../data/voices';

interface TextToSpeechViewProps {
  text: string;
  onChangeText: (text: string) => void;
  selectedVoice: SelectedVoice;
  onSelectVoice: (voice: SelectedVoice) => void;
  clonedVoices: ClonedVoice[];
  settings: GenerationSettings;
  onChangeSettings: (settings: GenerationSettings) => void;
  isGenerating: boolean;
  isConnected: boolean;
  onGenerate: () => void;
  onOpenColabModal: () => void;
  onNavigateTab: (tab: 'voice-cloning' | 'voices') => void;
}

const HERO_WAVE_BARS = [
  10, 14, 18, 16, 22, 28, 24, 34, 46, 38, 56, 72, 62, 86, 98, 76, 100, 84, 92,
  68, 78, 54, 64, 42, 50, 34, 40, 26, 30, 20, 22, 16, 14, 10, 8,
];

export function TextToSpeechView({
  text,
  onChangeText,
  selectedVoice,
  onSelectVoice,
  clonedVoices,
  settings,
  onChangeSettings,
  isGenerating,
  isConnected,
  onGenerate,
  onOpenColabModal,
  onNavigateTab,
}: TextToSpeechViewProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const voiceName = selectedVoice.voice.name;
  const voiceGradient = selectedVoice.voice.avatarGradient;
  const isCloned = selectedVoice.kind === 'cloned';

  const handleSelectPreset = (v: PresetVoice) => {
    onSelectVoice({ kind: 'preset', voice: v });
    setPickerOpen(false);
  };

  const handleSelectCloned = (v: ClonedVoice) => {
    onSelectVoice({ kind: 'cloned', voice: v });
    setPickerOpen(false);
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto lg:overflow-hidden">
      {/* Main Studio Hero + Script Editor */}
      <div className="lg:flex-1 flex flex-col min-w-0 p-4 sm:p-6 lg:p-8 lg:overflow-y-auto">
        <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col justify-center">
          {/* Top Hero Header (inspired by reference landing page) */}
          <div className="text-center space-y-2.5 pt-1 pb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-fuchsia-500/25 bg-fuchsia-500/10 text-[11px] font-mono text-pink-200/90 shadow-[0_0_20px_rgba(217,70,239,0.16)]">
              <AudioLines className="w-3.5 h-3.5 text-pink-400" />
              <span>Qwen3-TTS · Neural Voice Studio</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight">
              <span className="text-white">AI Voice Studio</span>
              <span className="block text-[#a395b2] font-normal">
                for Any Voice or Script
              </span>
            </h1>
          </div>

          {/* Wide Centerpiece Glowing Magenta-to-Purple Waveform */}
          <div className="relative my-2 py-5 px-2 flex items-center justify-center overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(244,63,142,0.34),rgba(147,51,234,0.18)_48%,transparent_75%)]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-x-8 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-transparent via-pink-400/45 to-transparent"
              aria-hidden="true"
            />
            <div className="relative flex items-center justify-center gap-[4px] sm:gap-[6px] h-20 sm:h-24 w-full">
              {HERO_WAVE_BARS.map((h, i) => (
                <span
                  key={i}
                  style={{
                    height: `${Math.max(12, h)}%`,
                    animationDelay: `${i * 55}ms`,
                  }}
                  className={`w-[3px] sm:w-[4px] rounded-full bg-gradient-to-t from-indigo-500 via-fuchsia-500 to-pink-300 shadow-[0_0_12px_rgba(244,63,142,0.45)] ${
                    isGenerating ? 'animate-wave-bar-fast' : 'animate-wave-bar'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Prompt Heading + Hashtag Chips */}
          <div className="text-center mt-1 mb-3">
            <p className="text-xs sm:text-sm font-medium text-zinc-200 mb-2.5">
              {isGenerating
                ? `Synthesizing with ${voiceName}...`
                : 'What would you like me to say?'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SAMPLE_SCRIPTS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    onChangeText(s.text);
                    onChangeSettings({
                      ...settings,
                      language: s.language,
                      instruct: isCloned ? settings.instruct : s.instruct,
                    });
                  }}
                  className="text-[11px] font-mono px-3 py-1 rounded-full border border-fuchsia-400/20 bg-fuchsia-500/10 text-pink-200/90 hover:border-pink-400/50 hover:bg-fuchsia-500/20 shadow-[0_0_16px_rgba(168,85,247,0.14)] transition-all"
                >
                  #{s.label.replace(/\s+/g, '')}
                </button>
              ))}
            </div>
          </div>

          {/* Obsidian Glass Script Editor Card */}
          <div className="flex-1 min-h-[210px] flex flex-col rounded-2xl border border-white/10 bg-[#0f0d18]/85 backdrop-blur-xl shadow-[0_0_40px_rgba(0,0,0,0.45)] focus-within:border-fuchsia-400/50 transition-colors">
            <textarea
              value={text}
              onChange={(e) => onChangeText(e.target.value)}
              placeholder="Start typing or paste your script here... Qwen3-TTS supports 10 languages and natural-language emotion control."
              className="flex-1 w-full p-4 sm:p-5 bg-transparent resize-none text-sm sm:text-[15px] leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />

            <div className="px-4 sm:px-5 py-3 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenColabModal}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/10 bg-white/[0.04] text-[11px] font-medium text-zinc-300 hover:border-white/25"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isConnected
                        ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                        : 'bg-amber-400'
                    }`}
                  />
                  <span>{isConnected ? 'GPU Ready' : 'Connect GPU'}</span>
                </button>

                <span className="hidden sm:inline text-xs text-zinc-500 font-mono">
                  {text.length} chars · {text.trim() ? text.trim().split(/\s+/).length : 0} words
                </span>
              </div>

              <div className="flex items-center gap-2">
                {text.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChangeText('')}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06]"
                  >
                    Clear
                  </button>
                )}

                <button
                  type="button"
                  disabled={isGenerating || !text.trim()}
                  onClick={onGenerate}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium neon-cta hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Synthesizing...
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      Generate speech
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Settings Panel */}
      <aside className="w-full lg:w-88 shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0b0a11]/85 backdrop-blur-xl p-6 lg:overflow-y-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Voice &amp; Settings
          </h2>
          <button
            type="button"
            onClick={() =>
              onChangeSettings({ language: 'English', modelSize: '1.7B', instruct: '' })
            }
            className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        {/* Active Voice Selector */}
        <div className="relative">
          <label className="block text-xs font-medium text-zinc-300 mb-2">
            Voice
          </label>
          <button
            type="button"
            onClick={() => setPickerOpen((o) => !o)}
            className="w-full p-3 rounded-xl border border-white/10 bg-white/[0.04] hover:border-fuchsia-400/40 flex items-center justify-between transition-colors text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-full bg-gradient-to-br ${voiceGradient} shrink-0 flex items-center justify-center text-white text-xs font-semibold`}
              >
                {voiceName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-zinc-100 truncate">
                    {voiceName}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-pink-200">
                    {isCloned ? 'Cloned' : 'Preset'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 truncate">
                  {selectedVoice.kind === 'preset'
                    ? `${selectedVoice.voice.gender} · ${selectedVoice.voice.accent}`
                    : selectedVoice.voice.description || 'Custom cloned reference'}
                </p>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0 ml-2" />
          </button>

          {pickerOpen && (
            <div className="mt-2 rounded-xl border border-white/10 bg-[#12101d] shadow-2xl max-h-72 overflow-y-auto divide-y divide-white/8">
              {clonedVoices.length > 0 && (
                <div className="p-2">
                  <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Your Cloned Voices
                  </div>
                  {clonedVoices.map((cv) => (
                    <button
                      key={cv.id}
                      type="button"
                      onClick={() => handleSelectCloned(cv)}
                      className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 hover:bg-white/[0.06] text-left"
                    >
                      <div
                        className={`w-7 h-7 rounded-full bg-gradient-to-br ${cv.avatarGradient} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}
                      >
                        <Mic2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-zinc-100 truncate">
                          {cv.name}
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate">
                          Cloned Voice
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="p-2">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Qwen3-TTS Preset Voices
                </div>
                {PRESET_VOICES.map((pv) => (
                  <button
                    key={pv.id}
                    type="button"
                    onClick={() => handleSelectPreset(pv)}
                    className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 hover:bg-white/[0.06] text-left"
                  >
                    <div
                      className={`w-7 h-7 rounded-full bg-gradient-to-br ${pv.avatarGradient} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}
                    >
                      {pv.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-zinc-100">
                        {pv.name}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {pv.gender} · {pv.nativeLanguage}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-2 flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => onNavigateTab('voices')}
              className="text-zinc-400 hover:text-pink-300 underline"
            >
              Browse Voice Library
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('voice-cloning')}
              className="text-zinc-400 hover:text-pink-300 underline"
            >
              + Clone a voice
            </button>
          </div>
        </div>

        {/* Model Size */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-2">
            Model Checkpoint
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['1.7B', '0.6B'] as const).map((size) => {
              const active = settings.modelSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onChangeSettings({ ...settings, modelSize: size })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-fuchsia-400/50 bg-fuchsia-500/15 shadow-[0_0_16px_rgba(217,70,239,0.18)]'
                      : 'border-white/10 text-zinc-400 hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-semibold text-zinc-100 font-mono">
                    Qwen3 {size}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">
                    {size === '1.7B' ? 'Highest quality' : 'Faster · Low VRAM'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-2">
            Language
          </label>
          <select
            value={settings.language}
            onChange={(e) => onChangeSettings({ ...settings, language: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-[#12101d] text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        {/* Style / Emotion Prompt */}
        {!isCloned ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-pink-400" />
                Style &amp; Emotion Prompt
              </label>
            </div>
            <textarea
              rows={3}
              value={settings.instruct}
              onChange={(e) => onChangeSettings({ ...settings, instruct: e.target.value })}
              placeholder="Optional: e.g. 'Speak in a warm, cheerful tone' or 'Slow, dramatic documentary narrator'"
              className="w-full p-3 rounded-xl border border-white/10 bg-[#12101d] text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 resize-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {STYLE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChangeSettings({ ...settings, instruct: preset.instruct })}
                  className={`text-[11px] px-2 py-1 rounded-md border transition-colors ${
                    settings.instruct === preset.instruct
                      ? 'border-fuchsia-400/50 bg-fuchsia-500/20 text-pink-200'
                      : 'border-white/10 text-zinc-400 hover:bg-white/[0.06]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl border border-white/10 bg-white/[0.03] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              Zero-Shot Voice Clone Active
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Generating with <strong className="text-zinc-200">{voiceName}</strong> via{' '}
              <code className="font-mono">Qwen3-TTS-{settings.modelSize}-Base</code>. The voice timbre is matched directly from your saved reference clip.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
