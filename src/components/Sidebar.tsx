import {
  AudioWaveform,
  Clock,
  Cpu,
  Library,
  Mic2,
  Moon,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react';
import { AppTab, ColabHealth } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  historyCount: number;
  clonedCount: number;
  colabUrl: string;
  colabHealth: ColabHealth | null;
  isCheckingHealth: boolean;
  onOpenColabModal: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: typeof Volume2;
}[] = [
  { id: 'tts', label: 'Text to Speech', shortLabel: 'TTS', icon: Volume2 },
  { id: 'voice-design', label: 'Voice Design', shortLabel: 'Design', icon: Sparkles },
  { id: 'voice-cloning', label: 'Voice Cloning', shortLabel: 'Clone', icon: Mic2 },
  { id: 'voices', label: 'Voice Library', shortLabel: 'Voices', icon: Library },
  { id: 'history', label: 'History', shortLabel: 'History', icon: Clock },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  historyCount,
  clonedCount,
  colabUrl,
  colabHealth,
  isCheckingHealth,
  onOpenColabModal,
  theme,
  onToggleTheme,
}: SidebarProps) {
  const isConnected = colabHealth?.status === 'ok';

  return (
    <aside className="hidden md:flex w-64 shrink-0 border-r border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-[#0b0a11]/95 backdrop-blur-xl flex-col justify-between select-none">
      <div>
        {/* Brand Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200/80 dark:border-white/8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 dark:bg-gradient-to-br dark:from-pink-500 dark:via-fuchsia-600 dark:to-violet-600 text-white flex items-center justify-center shadow-sm dark:shadow-[0_0_16px_rgba(217,70,239,0.45)]">
              <AudioWaveform className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-none">
                VoxStudio
              </span>
              <span className="text-[10px] font-mono text-zinc-500 dark:text-fuchsia-300/75 mt-1">
                Qwen3-TTS
              </span>
            </div>
          </div>

          <button
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-white/10 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>

        {/* Primary Navigation */}
        <nav className="p-3 space-y-1">
          <div className="px-2.5 pb-1.5 pt-1 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Studio
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === 'voice-cloning' && clonedCount > 0
                ? clonedCount
                : item.id === 'history' && historyCount > 0
                ? historyCount
                : undefined;

            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
                  active
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-gradient-to-r dark:from-fuchsia-500/20 dark:to-violet-500/20 dark:border-fuchsia-400/35 dark:text-white dark:shadow-[0_0_18px_rgba(217,70,239,0.18)]'
                    : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-white/[0.04]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'dark:text-pink-400' : ''}`} />
                  <span>{item.label}</span>
                </span>
                {badge !== undefined && (
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-white/20 text-white dark:bg-fuchsia-500/25 dark:text-pink-200'
                        : 'bg-zinc-200/80 text-zinc-600 dark:bg-white/8 dark:text-zinc-400'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Colab GPU Status Card */}
      <div className="p-3 border-t border-zinc-200/80 dark:border-white/8">
        <button
          onClick={onOpenColabModal}
          className="w-full text-left p-3 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-zinc-300 dark:hover:border-fuchsia-500/35 transition-all shadow-2xs group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              <Cpu className="w-3.5 h-3.5 text-zinc-500 dark:text-fuchsia-400" />
              Colab GPU Backend
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-medium">
              <span
                className={`w-2 h-2 rounded-full ${
                  isCheckingHealth
                    ? 'bg-amber-400 animate-pulse'
                    : isConnected
                    ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]'
                    : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              />
              <span
                className={
                  isConnected
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-500 dark:text-zinc-400'
                }
              >
                {isCheckingHealth ? 'Checking' : isConnected ? 'Online' : 'Offline'}
              </span>
            </span>
          </div>

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
            {isConnected && colabHealth?.gpu_name
              ? `${colabHealth.gpu_name} · ${colabHealth.vram_gb ?? '?'} GB`
              : colabUrl
              ? 'Tunnel unreachable — click to reconnect'
              : 'Click to connect Colab tunnel'}
          </p>
        </button>
      </div>
    </aside>
  );
}

export function MobileHeader({
  colabHealth,
  isCheckingHealth,
  onOpenColabModal,
  theme,
  onToggleTheme,
}: Pick<
  SidebarProps,
  'colabHealth' | 'isCheckingHealth' | 'onOpenColabModal' | 'theme' | 'onToggleTheme'
>) {
  const isConnected = colabHealth?.status === 'ok';

  return (
    <header className="flex md:hidden h-13 shrink-0 px-4 border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0b0a11]/95 backdrop-blur-xl items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-zinc-950 dark:bg-gradient-to-br dark:from-pink-500 dark:via-fuchsia-600 dark:to-violet-600 text-white flex items-center justify-center dark:shadow-[0_0_14px_rgba(217,70,239,0.45)]">
          <AudioWaveform className="w-3.5 h-3.5" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          VoxStudio
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onOpenColabModal}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.04] text-[11px] font-medium text-zinc-800 dark:text-zinc-200"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isCheckingHealth
                ? 'bg-amber-400 animate-pulse'
                : isConnected
                ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]'
                : 'bg-zinc-400 dark:bg-zinc-600'
            }`}
          />
          <span>{isCheckingHealth ? 'Checking' : isConnected ? 'GPU Online' : 'Connect GPU'}</span>
        </button>

        <button
          onClick={onToggleTheme}
          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
}: Pick<SidebarProps, 'activeTab' | 'onSelectTab'>) {
  return (
    <nav className="flex md:hidden shrink-0 border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0b0a11]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            className={`flex-1 py-2 flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
              active
                ? 'text-zinc-950 dark:text-pink-400'
                : 'text-zinc-400 dark:text-zinc-500'
            }`}
          >
            <Icon className={`w-4 h-4 ${active ? 'stroke-[2.25]' : ''}`} />
            <span>{item.shortLabel}</span>
          </button>
        );
      })}
    </nav>
  );
}
