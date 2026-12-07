import { useMemo, useState } from 'react';
import { Clock, Download, Pause, Play, Search, Trash2 } from 'lucide-react';
import { HistoryItem } from '../types';
import { downloadAudioBlob } from '../lib/storage';

interface HistoryViewProps {
  items: HistoryItem[];
  currentTrackId: string | null;
  isPlaying: boolean;
  onPlayItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export function HistoryView({
  items,
  currentTrackId,
  isPlaying,
  onPlayItem,
  onDeleteItem,
  onClearAll,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter(
      (i) =>
        i.text.toLowerCase().includes(q) ||
        i.voiceName.toLowerCase().includes(q) ||
        i.mode.toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Generation History
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              All generated audio clips are stored locally in your browser (IndexedDB).
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-red-600 hover:border-red-200 dark:hover:border-red-900"
            >
              Clear all
            </button>
          )}
        </div>

        {items.length > 0 && (
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search history by text, voice, or mode..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
            />
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="p-12 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-2">
            <Clock className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {items.length === 0 ? 'No generations yet' : 'No matching history items'}
            </p>
            <p className="text-xs text-zinc-500">
              {items.length === 0
                ? 'Generate speech in Text to Speech, Voice Design, or Voice Cloning to see it here.'
                : 'Try a different search term.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const active = currentTrackId === item.id;
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border bg-white dark:bg-[#11101a]/80 backdrop-blur-md flex items-start justify-between gap-4 transition-colors ${
                    active
                      ? 'border-zinc-900 dark:border-fuchsia-400/60 dark:shadow-[0_0_20px_rgba(217,70,239,0.18)]'
                      : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-fuchsia-500/35'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onPlayItem(item)}
                      className="w-10 h-10 rounded-full bg-zinc-950 dark:bg-gradient-to-br dark:from-pink-500 dark:via-fuchsia-600 dark:to-violet-600 text-white flex items-center justify-center shrink-0 mt-0.5 hover:scale-105 transition-transform dark:shadow-[0_0_16px_rgba(217,70,239,0.4)]"
                    >
                      {active && isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {item.voiceName}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          {item.mode}
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          {item.language}
                        </span>
                        {item.generationTime > 0 && (
                          <span className="text-[11px] font-mono text-zinc-400">
                            · {item.generationTime.toFixed(1)}s gen
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-zinc-700 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                        {item.text}
                      </p>

                      <div className="text-[11px] text-zinc-400 mt-1.5 font-mono">
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        downloadAudioBlob(
                          item.audioBlob,
                          `voxstudio-${item.voiceName.toLowerCase().replace(/\s+/g, '-')}-${item.createdAt}.wav`,
                        )
                      }
                      className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      title="Download WAV"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      className="p-2 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
