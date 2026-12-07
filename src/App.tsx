import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import {
  AppTab,
  ClonedVoice,
  ColabHealth,
  GenerationSettings,
  HistoryItem,
  ModelSize,
  SelectedVoice,
} from './types';
import { PRESET_VOICES, SAMPLE_SCRIPTS } from './data/voices';
import {
  clearAllHistory,
  deleteClonedVoice,
  deleteHistoryItem,
  getAllClonedVoices,
  getAllHistory,
  getSavedColabUrl,
  getSavedSettings,
  getSavedTheme,
  saveClonedVoice,
  saveHistoryItem,
  setSavedColabUrl,
  setSavedSettings,
  setSavedTheme,
} from './lib/storage';
import {
  checkHealth,
  generateCustomVoice,
  generateVoiceClone,
  generateVoiceDesign,
} from './lib/api';
import { MobileBottomNav, MobileHeader, Sidebar } from './components/Sidebar';
import { ColabModal } from './components/ColabModal';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { TextToSpeechView } from './components/TextToSpeechView';
import { VoiceDesignView } from './components/VoiceDesignView';
import { VoiceCloningView } from './components/VoiceCloningView';
import { VoiceLibraryView } from './components/VoiceLibraryView';
import { HistoryView } from './components/HistoryView';

interface Toast {
  id: number;
  type: 'error' | 'success';
  message: string;
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('tts');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());

  const [colabUrl, setColabUrl] = useState<string>(() => getSavedColabUrl());
  const [colabHealth, setColabHealth] = useState<ColabHealth | null>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);
  const [colabModalOpen, setColabModalOpen] = useState(false);

  const [text, setText] = useState<string>(SAMPLE_SCRIPTS[1].text);
  const [settings, setSettings] = useState<GenerationSettings>(() => getSavedSettings());
  const [selectedVoice, setSelectedVoice] = useState<SelectedVoice>({
    kind: 'preset',
    voice: PRESET_VOICES[0],
  });

  const [clonedVoices, setClonedVoices] = useState<ClonedVoice[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [currentTrack, setCurrentTrack] = useState<HistoryItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = useCallback((type: 'error' | 'success', message: string) => {
    const id = Date.now();
    setToast({ id, type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 5000);
  }, []);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    setSavedTheme(theme);
  }, [theme]);

  // Persist settings
  useEffect(() => {
    setSavedSettings(settings);
  }, [settings]);

  // Load IndexedDB data and check saved Colab URL on mount
  useEffect(() => {
    getAllHistory().then(setHistory).catch(() => {});
    getAllClonedVoices().then(setClonedVoices).catch(() => {});

    if (colabUrl) {
      setIsCheckingHealth(true);
      checkHealth(colabUrl)
        .then((health) => setColabHealth(health))
        .catch(() => setColabHealth(null))
        .finally(() => setIsCheckingHealth(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnectColab = async (url: string) => {
    const health = await checkHealth(url);
    setColabUrl(url);
    setSavedColabUrl(url);
    setColabHealth(health);
    setColabModalOpen(false);
    showToast('success', `Connected to ${health.gpu_name || 'Colab backend'} (${health.latencyMs}ms)`);
  };

  const handleDisconnectColab = () => {
    setColabUrl('');
    setSavedColabUrl('');
    setColabHealth(null);
  };

  const ensureConnected = (): boolean => {
    if (!colabUrl || colabHealth?.status !== 'ok') {
      setColabModalOpen(true);
      showToast('error', 'Connect your Google Colab tunnel URL first.');
      return false;
    }
    return true;
  };

  const pushHistoryAndPlay = async (item: HistoryItem) => {
    await saveHistoryItem(item);
    setHistory((prev) => [item, ...prev]);
    setCurrentTrack(item);
    setIsPlaying(true);
  };

  const handleGenerateTts = async () => {
    if (!ensureConnected() || !text.trim()) return;
    setIsGenerating(true);
    try {
      if (selectedVoice.kind === 'preset') {
        const res = await generateCustomVoice(colabUrl, {
          text: text.trim(),
          speaker: selectedVoice.voice.id,
          language: settings.language,
          instruct: settings.instruct,
          modelSize: settings.modelSize,
        });
        await pushHistoryAndPlay({
          id: `gen-${Date.now()}`,
          text: text.trim(),
          mode: 'CustomVoice',
          voiceName: selectedVoice.voice.name,
          language: settings.language,
          instruct: settings.instruct,
          modelUsed: res.modelUsed,
          generationTime: res.generationTime,
          createdAt: Date.now(),
          audioBlob: res.blob,
        });
      } else {
        const res = await generateVoiceClone(colabUrl, {
          text: text.trim(),
          language: settings.language,
          refAudio: selectedVoice.voice.refAudioBlob,
          refAudioName: selectedVoice.voice.refAudioName,
          refText: selectedVoice.voice.refText,
          modelSize: settings.modelSize,
        });
        await pushHistoryAndPlay({
          id: `gen-${Date.now()}`,
          text: text.trim(),
          mode: 'VoiceClone',
          voiceName: selectedVoice.voice.name,
          language: settings.language,
          modelUsed: res.modelUsed,
          generationTime: res.generationTime,
          createdAt: Date.now(),
          audioBlob: res.blob,
        });
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateVoiceDesign = async (params: {
    text: string;
    instruct: string;
    language: string;
  }) => {
    if (!ensureConnected()) return;
    setIsGenerating(true);
    try {
      const res = await generateVoiceDesign(colabUrl, params);
      await pushHistoryAndPlay({
        id: `gen-${Date.now()}`,
        text: params.text,
        mode: 'VoiceDesign',
        voiceName: 'Designed Voice',
        language: params.language,
        instruct: params.instruct,
        modelUsed: res.modelUsed,
        generationTime: res.generationTime,
        createdAt: Date.now(),
        audioBlob: res.blob,
      });
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Voice design failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTestClone = async (params: {
    text: string;
    language: string;
    refAudio: Blob;
    refAudioName: string;
    refText: string;
    modelSize: ModelSize;
    voiceName: string;
  }) => {
    if (!ensureConnected()) return;
    setIsGenerating(true);
    try {
      const res = await generateVoiceClone(colabUrl, {
        text: params.text,
        language: params.language,
        refAudio: params.refAudio,
        refAudioName: params.refAudioName,
        refText: params.refText,
        modelSize: params.modelSize,
      });
      await pushHistoryAndPlay({
        id: `gen-${Date.now()}`,
        text: params.text,
        mode: 'VoiceClone',
        voiceName: params.voiceName,
        language: params.language,
        modelUsed: res.modelUsed,
        generationTime: res.generationTime,
        createdAt: Date.now(),
        audioBlob: res.blob,
      });
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Voice cloning failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveClonedVoice = async (voice: ClonedVoice) => {
    await saveClonedVoice(voice);
    setClonedVoices((prev) => [voice, ...prev]);
    showToast('success', `Saved "${voice.name}" to your Voice Library.`);
  };

  const handleDeleteClonedVoice = async (id: string) => {
    await deleteClonedVoice(id);
    setClonedVoices((prev) => prev.filter((v) => v.id !== id));
    if (selectedVoice.kind === 'cloned' && selectedVoice.voice.id === id) {
      setSelectedVoice({ kind: 'preset', voice: PRESET_VOICES[0] });
    }
  };

  const handleDeleteHistoryItem = async (id: string) => {
    await deleteHistoryItem(id);
    setHistory((prev) => prev.filter((i) => i.id !== id));
    if (currentTrack?.id === id) {
      setCurrentTrack(null);
      setIsPlaying(false);
    }
  };

  const handleClearHistory = async () => {
    await clearAllHistory();
    setHistory([]);
    setCurrentTrack(null);
    setIsPlaying(false);
  };

  const handlePlayHistoryItem = (item: HistoryItem) => {
    if (currentTrack?.id === item.id) {
      setIsPlaying((p) => !p);
    } else {
      setCurrentTrack(item);
      setIsPlaying(true);
    }
  };

  return (
    <div className="h-[100dvh] w-screen overflow-hidden flex flex-col bg-white dark:bg-[#07060a] text-zinc-900 dark:text-zinc-100">
      <MobileHeader
        colabHealth={colabHealth}
        isCheckingHealth={isCheckingHealth}
        onOpenColabModal={() => setColabModalOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          historyCount={history.length}
          clonedCount={clonedVoices.length}
          colabUrl={colabUrl}
          colabHealth={colabHealth}
          isCheckingHealth={isCheckingHealth}
          onOpenColabModal={() => setColabModalOpen(true)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden studio-atmosphere">
          {activeTab === 'tts' && (
            <TextToSpeechView
              text={text}
              onChangeText={setText}
              selectedVoice={selectedVoice}
              onSelectVoice={setSelectedVoice}
              clonedVoices={clonedVoices}
              settings={settings}
              onChangeSettings={setSettings}
              isGenerating={isGenerating}
              isConnected={colabHealth?.status === 'ok'}
              onGenerate={handleGenerateTts}
              onOpenColabModal={() => setColabModalOpen(true)}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'voice-design' && (
            <VoiceDesignView
              isGenerating={isGenerating}
              isConnected={colabHealth?.status === 'ok'}
              onGenerate={handleGenerateVoiceDesign}
              onOpenColabModal={() => setColabModalOpen(true)}
            />
          )}

          {activeTab === 'voice-cloning' && (
            <VoiceCloningView
              clonedVoices={clonedVoices}
              onSaveVoice={handleSaveClonedVoice}
              onDeleteVoice={handleDeleteClonedVoice}
              onUseInTts={(cv) => {
                setSelectedVoice({ kind: 'cloned', voice: cv });
                setActiveTab('tts');
              }}
              onTestClone={handleTestClone}
              isGenerating={isGenerating}
              isConnected={colabHealth?.status === 'ok'}
              onOpenColabModal={() => setColabModalOpen(true)}
            />
          )}

          {activeTab === 'voices' && (
            <VoiceLibraryView
              clonedVoices={clonedVoices}
              selectedVoice={selectedVoice}
              onUseVoice={(v) => {
                setSelectedVoice(v);
                setActiveTab('tts');
              }}
              onDeleteClonedVoice={handleDeleteClonedVoice}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              items={history}
              currentTrackId={currentTrack?.id || null}
              isPlaying={isPlaying}
              onPlayItem={handlePlayHistoryItem}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
            />
          )}
        </main>
      </div>

      {/* Persistent Waveform Player */}
      <AudioPlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        theme={theme}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onPlaybackEnded={() => setIsPlaying(false)}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Colab Connection Modal */}
      <ColabModal
        isOpen={colabModalOpen}
        onClose={() => setColabModalOpen(false)}
        colabUrl={colabUrl}
        colabHealth={colabHealth}
        onConnect={handleConnectColab}
        onDisconnect={handleDisconnectColab}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 max-w-md px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2.5 text-xs font-medium ${
            toast.type === 'error'
              ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
              : 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => setToast(null)} className="opacity-60 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
