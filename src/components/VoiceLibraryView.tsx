import { useMemo, useState } from 'react';
import { Check, Mic2, Search, Trash2, Volume2 } from 'lucide-react';
import { ClonedVoice, SelectedVoice } from '../types';
import { PRESET_VOICES } from '../data/voices';

interface VoiceLibraryViewProps {
  clonedVoices: ClonedVoice[];
  selectedVoice: SelectedVoice;
  onUseVoice: (voice: SelectedVoice) => void;
  onDeleteClonedVoice: (id: string) => Promise<void>;
}

export function VoiceLibraryView({
  clonedVoices,
  selectedVoice,
  onUseVoice,
  onDeleteClonedVoice,
}: VoiceLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [filterKind, setFilterKind] = useState<'all' | 'preset' | 'cloned'>('all');
  const [filterGender, setFilterGender] = useState<'all' | 'Female' | 'Male'>('all');

  const filteredPresets = useMemo(() => {
    if (filterKind === 'cloned') return [];
    return PRESET_VOICES.filter((v) => {
      if (filterGender !== 'all' && v.gender !== filterGender) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.nativeLanguage.toLowerCase().includes(q) ||
        v.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, filterKind, filterGender]);

  const filteredCloned = useMemo(() => {
    if (filterKind === 'preset' || filterGender !== 'all') return [];
    return clonedVoices.filter((v) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        v.name.toLowerCase().includes(q) || v.description.toLowerCase().includes(q)
      );
    });
  }, [clonedVoices, query, filterKind, filterGender]);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Voice Library
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Explore all 9 built-in Qwen3-TTS speakers and your custom cloned voices.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search voices by name, language, or style..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
            {(['all', 'preset', 'cloned'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilterKind(k)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                  filterKind === k
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
            {(['all', 'Female', 'Male'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setFilterGender(g)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  filterGender === g
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {g === 'all' ? 'Any Gender' : g}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCloned.map((cv) => {
            const isSelected =
              selectedVoice.kind === 'cloned' && selectedVoice.voice.id === cv.id;
            return (
              <div
                key={cv.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between bg-white dark:bg-[#11101a]/80 backdrop-blur-md ${
                  isSelected
                    ? 'border-zinc-900 dark:border-fuchsia-400/60 ring-1 ring-zinc-900 dark:ring-fuchsia-400/40 dark:shadow-[0_0_20px_rgba(217,70,239,0.18)]'
                    : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-fuchsia-500/35'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full bg-gradient-to-br ${cv.avatarGradient} flex items-center justify-center text-white shrink-0`}
                      >
                        <Mic2 className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {cv.name}
                        </h3>
                        <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                          Cloned Voice
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteClonedVoice(cv.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500"
                      title="Delete cloned voice"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
                    {cv.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onUseVoice({ kind: 'cloned', voice: cv })}
                  className={`w-full py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    isSelected
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {isSelected ? <Check className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {isSelected ? 'Selected' : 'Use Voice'}
                </button>
              </div>
            );
          })}

          {filteredPresets.map((pv) => {
            const isSelected =
              selectedVoice.kind === 'preset' && selectedVoice.voice.id === pv.id;
            return (
              <div
                key={pv.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between bg-white dark:bg-[#11101a]/80 backdrop-blur-md ${
                  isSelected
                    ? 'border-zinc-900 dark:border-fuchsia-400/60 ring-1 ring-zinc-900 dark:ring-fuchsia-400/40 dark:shadow-[0_0_20px_rgba(217,70,239,0.18)]'
                    : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-fuchsia-500/35'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-full bg-gradient-to-br ${pv.avatarGradient} flex items-center justify-center text-white text-xs font-bold shrink-0`}
                    >
                      {pv.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {pv.name}
                      </h3>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {pv.gender} · {pv.nativeLanguage}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-3">
                    {pv.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {pv.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onUseVoice({ kind: 'preset', voice: pv })}
                  className={`w-full py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                    isSelected
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {isSelected ? <Check className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {isSelected ? 'Selected' : 'Use Voice'}
                </button>
              </div>
            );
          })}
        </div>

        {filteredPresets.length === 0 && filteredCloned.length === 0 && (
          <div className="p-10 text-center text-sm text-zinc-500">
            No voices match your current search or filter.
          </div>
        )}
      </div>
    </div>
  );
}
