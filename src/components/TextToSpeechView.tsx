import { useState } from 'react';
import {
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
      {/* Main Script Editor */}
      <div className="lg:flex-1 flex flex-col min-w-0 p-4 sm:p-6 lg:p-8 lg:overflow-y-auto">
        <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Text to Speech
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Synthesize expressive speech using Qwen3-TTS preset voices or your cloned voices.
              </p>
            </div>

            {!isConnected && (
              <button
                onClick={onOpenColabModal}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors"
              >
                Connect Colab GPU to generate →
              </button>
            )}
          </div>

          {/* Neon Voice Spectrum Banner */}
          <div className="mb-4 relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/80 dark:bg-[#0e0c18]/85 px-4 py-3.5 backdrop-blur-md">
            <div className="hidden dark:block pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(236,72,153,0.18),rgba(124,58,237,0.08)_50%,transparent_75%)]" />
            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isGenerating
                      ? 'bg-pink-500 animate-ping'
                      : isConnected
                      ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                      : 'bg-zinc-400 dark:bg-zinc-600'
                  }`}
                />
                <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-300 truncate">
                  {isGenerating
                    ? `Synthesizing with ${voiceName}...`
                    : `${voiceName} · ${settings.modelSize} · ${settings.language}`}
                </span>
              </div>

              <div className="flex items-center gap-[3px] h-7 shrink-0" aria-hidden="true">
                {[18, 28, 42, 68, 92, 100, 78, 96, 62, 44, 72, 88, 52, 30, 20].map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${Math.max(20, h)}%`,
                      animationDelay: `${i * 75}ms`,
                    }}
                    className={`w-[3px] rounded-full bg-zinc-400 dark:bg-gradient-to-t dark:from-violet-500 dark:via-fuchsia-500 dark:to-pink-400 ${
                      isGenerating ? 'animate-wave-bar-fast' : 'animate-wave-bar'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Sample Script Chips */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 mr-1">
              Try a script:
            </span>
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
                className="text-xs px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Editor Card */}
          <div className="flex-1 min-h-[260px] flex flex-col rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#11101a]/80 backdrop-blur-md shadow-2xs focus-within:border-zinc-400 dark:focus-within:border-fuchsia-400/50 transition-colors">
            <textarea
              value={text}
              onChange={(e) => onChangeText(e.target.value)}
              placeholder="Start typing or paste your script here... Qwen3-TTS supports 10 languages and natural-language emotion control."
              className="flex-1 w-full p-5 bg-transparent resize-none text-[15px] leading-relaxed text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none"
            />

            <div className="px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs text-zinc-400 dark:text-zinc-500 font-mono">
                <span>{text.length} chars</span>
                <span>·</span>
                <span>{text.trim() ? text.trim().split(/\s+/).length : 0} words</span>
              </div>

              <div className="flex items-center gap-2.5">
                {text.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onChangeText('')}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    Clear
                  </button>
                )}

                <button
                  type="button"
                  disabled={isGenerating || !text.trim()}
                  onClick={onGenerate}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium neon-cta hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm transition-all"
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
      <aside className="w-full lg:w-88 shrink-0 border-t lg:border-t-0 lg:border-l border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-[#0b0a11]/80 backdrop-blur-md p-6 overflow-y-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Voice & Settings
          </h2>
          <button
            type="button"
            onClick={() =>
              onChangeSettings({ language: 'English', modelSize: '1.7B', instruct: '' })
            }
            className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        {/* Active Voice Selector */}
        <div className="relative">
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Voice
          </label>
          <button
            type="button"
            onClick={() => setPickerOpen((o) => !o)}
            className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 flex items-center justify-between transition-colors text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-full bg-gradient-to-br ${voiceGradient} shrink-0 flex items-center justify-center text-white text-xs font-semibold`}
              >
                {voiceName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {voiceName}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                    {isCloned ? 'Cloned' : 'Preset'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {selectedVoice.kind === 'preset'
                    ? `${selectedVoice.voice.gender} · ${selectedVoice.voice.accent}`
                    : selectedVoice.voice.description || 'Custom cloned reference'}
                </p>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0 ml-2" />
          </button>

          {pickerOpen && (
            <div className="mt-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg max-h-72 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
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
                      className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left"
                    >
                      <div
                        className={`w-7 h-7 rounded-full bg-gradient-to-br ${cv.avatarGradient} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}
                      >
                        <Mic2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {cv.name}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">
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
                    className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-left"
                  >
                    <div
                      className={`w-7 h-7 rounded-full bg-gradient-to-br ${pv.avatarGradient} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}
                    >
                      {pv.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                        {pv.name}
                      </div>
                      <div className="text-[10px] text-zinc-500 truncate">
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
              className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 underline"
            >
              Browse Voice Library
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('voice-cloning')}
              className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 underline"
            >
              + Clone a voice
            </button>
          </div>
        </div>

        {/* Model Size */}
        <div>
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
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
                      ? 'border-zinc-900 dark:border-fuchsia-400/50 bg-white dark:bg-fuchsia-500/10 shadow-2xs dark:shadow-[0_0_16px_rgba(217,70,239,0.16)]'
                      : 'border-zinc-200 dark:border-white/10 text-zinc-500 hover:border-zinc-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 font-mono">
                    Qwen3 {size}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    {size === '1.7B' ? 'Highest quality' : 'Faster · Low VRAM'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language */}
        <div>
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Language
          </label>
          <select
            value={settings.language}
            onChange={(e) => onChangeSettings({ ...settings, language: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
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
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-zinc-400" />
                Style & Emotion Prompt
              </label>
            </div>
            <textarea
              rows={3}
              value={settings.instruct}
              onChange={(e) => onChangeSettings({ ...settings, instruct: e.target.value })}
              placeholder="Optional: e.g. 'Speak in a warm, cheerful tone' or 'Slow, dramatic documentary narrator'"
              className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs leading-relaxed text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white resize-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {STYLE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChangeSettings({ ...settings, instruct: preset.instruct })}
                  className={`text-[11px] px-2 py-1 rounded-md border transition-colors ${
                    settings.instruct === preset.instruct
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-fuchsia-400/50 dark:bg-fuchsia-500/20 dark:text-pink-200'
                      : 'border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Zero-Shot Voice Clone Active
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Generating with <strong className="text-zinc-700 dark:text-zinc-300">{voiceName}</strong> via{' '}
              <code className="font-mono">Qwen3-TTS-{settings.modelSize}-Base</code>. The voice timbre is matched directly from your saved reference clip.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
