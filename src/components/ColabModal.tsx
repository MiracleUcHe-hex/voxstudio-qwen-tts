import { useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Link2,
  Loader2,
  Unplug,
  X,
} from 'lucide-react';
import { ColabHealth } from '../types';
import { normalizeBaseUrl } from '../lib/api';

interface ColabModalProps {
  isOpen: boolean;
  onClose: () => void;
  colabUrl: string;
  colabHealth: ColabHealth | null;
  onConnect: (url: string) => Promise<void>;
  onDisconnect: () => void;
}

export function ColabModal({
  isOpen,
  onClose,
  colabUrl,
  colabHealth,
  onConnect,
  onDisconnect,
}: ColabModalProps) {
  const [inputUrl, setInputUrl] = useState(colabUrl);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(!colabUrl);

  useEffect(() => {
    if (isOpen) {
      setInputUrl(colabUrl);
      setError(null);
    }
  }, [isOpen, colabUrl]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeBaseUrl(inputUrl);
    if (!normalized) {
      setError('Paste your ngrok static URL (e.g. https://your-app.ngrok-free.app) or trycloudflare.com URL.');
      return;
    }
    setTesting(true);
    setError(null);
    try {
      await onConnect(normalized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to Colab backend.');
    } finally {
      setTesting(false);
    }
  };

  const isConnected = colabHealth?.status === 'ok';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center">
              <Cpu className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Google Colab GPU Connection
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Connect via permanent ngrok domain or Cloudflare Quick Tunnel
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Tunnel URL
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="https://your-studio.ngrok-free.app"
                  className="w-full pl-9 pr-3 py-2.5 text-sm font-mono rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                />
              </div>
              <button
                type="submit"
                disabled={testing}
                className="px-4 py-2.5 rounded-xl text-sm font-medium bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-50 flex items-center gap-2 shrink-0 transition-opacity"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Testing
                  </>
                ) : (
                  'Test & Connect'
                )}
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {isConnected && colabHealth && (
              <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    Connected to Colab Backend
                  </span>
                  {colabHealth.latencyMs !== undefined && (
                    <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                      {colabHealth.latencyMs} ms
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-700 dark:text-zinc-300">
                  <div>
                    <span className="text-zinc-500">GPU:</span>{' '}
                    <span className="font-mono">{colabHealth.gpu_name || colabHealth.device}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">VRAM / Dtype:</span>{' '}
                    <span className="font-mono">
                      {colabHealth.vram_gb ? `${colabHealth.vram_gb} GB` : 'CPU'} · {colabHealth.dtype}
                    </span>
                  </div>
                  <div className="col-span-2 truncate">
                    <span className="text-zinc-500">Loaded Model:</span>{' '}
                    <span className="font-mono">
                      {colabHealth.loaded_model || 'None yet (lazy-loads on first request)'}
                    </span>
                  </div>
                </div>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onDisconnect();
                      setInputUrl('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Unplug className="w-3 h-3" />
                    Disconnect
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Collapsible Setup Guide */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <span>How to start your Qwen3-TTS backend in Google Colab</span>
              {showGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showGuide && (
              <ol className="p-4 space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400 list-decimal list-inside">
                <li>
                  Upload <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200">colab/Qwen3_TTS_Colab_Backend.ipynb</code> to{' '}
                  <a
                    href="https://colab.research.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-zinc-900 dark:text-zinc-200"
                  >
                    Google Colab
                  </a>.
                </li>
                <li>
                  Go to <strong>Runtime → Change runtime type</strong> and select a GPU (<strong>T4</strong>, <strong>L4</strong>, or <strong>A100</strong>).
                </li>
                <li>
                  Click <strong>Runtime → Run all</strong>. Choose <code className="font-mono">ngrok</code> in Cell 4 with your free static domain (permanent URL—paste once forever!) or <code className="font-mono">cloudflare</code> (no account needed).
                </li>
                <li>
                  Copy the printed HTTPS URL from Cell 4 and paste it above.
                </li>
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
