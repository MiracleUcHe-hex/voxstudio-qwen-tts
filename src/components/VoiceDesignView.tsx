import { useState } from 'react';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES, VOICE_DESIGN_TEMPLATES } from '../data/voices';

interface VoiceDesignViewProps {
  isGenerating: boolean;
  isConnected: boolean;
  onGenerate: (params: { text: string; instruct: string; language: string }) => Promise<void>;
  onOpenColabModal: () => void;
}

export function VoiceDesignView({
  isGenerating,
  isConnected,
  onGenerate,
  onOpenColabModal,
}: VoiceDesignViewProps) {
  const [description, setDescription] = useState(VOICE_DESIGN_TEMPLATES[0].description);
  const [text, setText] = useState(VOICE_DESIGN_TEMPLATES[0].sampleText);
  const [language, setLanguage] = useState('English');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !description.trim()) return;
    onGenerate({ text: text.trim(), instruct: description.trim(), language });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Voice Design
              </h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
                1.7B-VoiceDesign
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Invent a completely new voice from scratch by describing its age, gender, texture, accent, and delivery.
            </p>
          </div>

          {!isConnected && (
            <button
              onClick={onOpenColabModal}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
            >
              Connect Colab GPU →
            </button>
          )}
        </div>

        {/* Prompt Templates */}
        <div>
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">
            Starter Voice Prompts
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {VOICE_DESIGN_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setDescription(tpl.description);
                  setText(tpl.sampleText);
                }}
                className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-400 dark:hover:border-zinc-600 text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  <Wand2 className="w-3.5 h-3.5 text-indigo-500" />
                  {tpl.label}
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
                  {tpl.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Voice Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the voice you want to create (age, pitch, timbre, emotion, pacing, accent)..."
              className="w-full p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white resize-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Script to Speak
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-800 dark:text-zinc-200"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter the text your designed voice will speak..."
              className="w-full p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-[15px] leading-relaxed text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isGenerating || !text.trim() || !description.trim()}
              className="px-5 py-2.5 rounded-xl text-sm font-medium bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-40 flex items-center gap-2 shadow-sm"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Designing Voice...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Design & Generate
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
