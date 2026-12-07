import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  Mic,
  Mic2,
  Play,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { ClonedVoice, ModelSize } from '../types';
import { CLONE_AVATAR_GRADIENTS, SUPPORTED_LANGUAGES } from '../data/voices';

interface VoiceCloningViewProps {
  clonedVoices: ClonedVoice[];
  onSaveVoice: (voice: ClonedVoice) => Promise<void>;
  onDeleteVoice: (id: string) => Promise<void>;
  onUseInTts: (voice: ClonedVoice) => void;
  onTestClone: (params: {
    text: string;
    language: string;
    refAudio: Blob;
    refAudioName: string;
    refText: string;
    modelSize: ModelSize;
    voiceName: string;
  }) => Promise<void>;
  isGenerating: boolean;
  isConnected: boolean;
  onOpenColabModal: () => void;
}

export function VoiceCloningView({
  clonedVoices,
  onSaveVoice,
  onDeleteVoice,
  onUseInTts,
  onTestClone,
  isGenerating,
  isConnected,
  onOpenColabModal,
}: VoiceCloningViewProps) {
  const [voiceName, setVoiceName] = useState('');
  const [description, setDescription] = useState('');
  const [refText, setRefText] = useState('');
  const [refAudioBlob, setRefAudioBlob] = useState<Blob | null>(null);
  const [refAudioName, setRefAudioName] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [testText, setTestText] = useState(
    'Hello! This is a synthesized sample using my newly cloned Qwen3-TTS voice.',
  );
  const [testLanguage, setTestLanguage] = useState('English');
  const [modelSize, setModelSize] = useState<ModelSize>('1.7B');

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [previewUrl]);

  const attachAudio = (blob: Blob, name: string) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setRefAudioBlob(blob);
    setRefAudioName(name);
    setPreviewUrl(URL.createObjectURL(blob));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      attachAudio(file, file.name);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        attachAudio(blob, `mic-recording-${Date.now()}.webm`);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      alert('Microphone permission is required to record a voice sample.');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleSave = async () => {
    if (!refAudioBlob || !voiceName.trim()) return;
    const gradient =
      CLONE_AVATAR_GRADIENTS[clonedVoices.length % CLONE_AVATAR_GRADIENTS.length];
    const newVoice: ClonedVoice = {
      id: `clone-${Date.now()}`,
      name: voiceName.trim(),
      description: description.trim() || 'Instant cloned voice',
      refText: refText.trim(),
      refAudioBlob,
      refAudioName: refAudioName || 'reference.wav',
      createdAt: Date.now(),
      avatarGradient: gradient,
    };
    await onSaveVoice(newVoice);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleTest = async () => {
    if (!refAudioBlob || !testText.trim()) return;
    await onTestClone({
      text: testText.trim(),
      language: testLanguage,
      refAudio: refAudioBlob,
      refAudioName: refAudioName || 'reference.wav',
      refText: refText.trim(),
      modelSize,
      voiceName: voiceName.trim() || 'Instant Clone',
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Instant Voice Cloning
              </h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                3s Zero-Shot · Base
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Upload or record a clean 3–15 second reference clip to clone any voice and save it to your library.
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

        {/* Clone Creator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Reference Audio + Metadata */}
          <div className="p-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#11101a]/80 backdrop-blur-md space-y-4">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              1. Reference Audio Sample
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-zinc-300 dark:border-white/15 hover:border-zinc-500 dark:hover:border-fuchsia-400/50 cursor-pointer text-center transition-colors">
                <Upload className="w-5 h-5 text-zinc-500 dark:text-zinc-400 mb-1.5" />
                <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  Upload Audio
                </span>
                <span className="text-[10px] text-zinc-400 mt-0.5">WAV, MP3, M4A, WEBM</span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                  isRecording
                    ? 'border-pink-500 bg-pink-50 dark:bg-pink-500/15 text-pink-600 dark:text-pink-300 shadow-[0_0_24px_rgba(244,63,142,0.3)]'
                    : 'border-zinc-200 dark:border-white/10 hover:border-zinc-400 dark:hover:border-fuchsia-400/50'
                }`}
              >
                {isRecording ? (
                  <>
                    <div className="w-9 h-9 rounded-full bg-pink-500 text-white flex items-center justify-center mb-1.5 animate-pulse shadow-[0_0_18px_rgba(244,63,142,0.65)]">
                      <Square className="w-4 h-4 fill-current" />
                    </div>
                    <span className="text-xs font-semibold">Stop ({recordSeconds}s)</span>
                    <span className="text-[10px] opacity-80 mt-0.5">Recording...</span>
                  </>
                ) : (
                  <>
                    <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-gradient-to-br dark:from-pink-500/30 dark:to-violet-600/40 dark:border dark:border-fuchsia-400/40 flex items-center justify-center mb-1.5 dark:shadow-[0_0_20px_rgba(192,38,211,0.35)]">
                      <Mic className="w-4 h-4 text-zinc-700 dark:text-pink-300" />
                    </div>
                    <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                      Record Mic
                    </span>
                    <span className="text-[10px] text-zinc-400 mt-0.5">3–15s clean speech</span>
                  </>
                )}
              </button>
            </div>

            {previewUrl && (
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-zinc-600 dark:text-zinc-300 truncate">
                    {refAudioName}
                  </span>
                </div>
                <audio controls src={previewUrl} className="w-full h-8" />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Reference Transcript <span className="text-zinc-400 font-normal">(recommended)</span>
              </label>
              <textarea
                rows={2}
                value={refText}
                onChange={(e) => setRefText(e.target.value)}
                placeholder="Type the exact words spoken in the reference clip for higher similarity..."
                className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Voice Name
                </label>
                <input
                  type="text"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  placeholder="e.g. My Narrator"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Notes
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={!refAudioBlob || !voiceName.trim()}
              onClick={handleSave}
              className="w-full py-2.5 rounded-xl text-xs font-semibold border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 flex items-center justify-center gap-1.5 transition-colors"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" />
                  Saved to Voice Library!
                </>
              ) : (
                <>
                  <Mic2 className="w-4 h-4" />
                  Save Cloned Voice
                </>
              )}
            </button>
          </div>

          {/* Right: Test Clone Immediately */}
          <div className="p-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#11101a]/80 backdrop-blur-md flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  2. Test Cloned Voice
                </h2>
                <div className="flex items-center gap-2">
                  <select
                    value={modelSize}
                    onChange={(e) => setModelSize(e.target.value as ModelSize)}
                    className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px] font-mono"
                  >
                    <option value="1.7B">1.7B-Base</option>
                    <option value="0.6B">0.6B-Base</option>
                  </select>
                  <select
                    value={testLanguage}
                    onChange={(e) => setTestLanguage(e.target.value)}
                    className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[11px]"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                rows={7}
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
                placeholder="Enter text to synthesize in the cloned voice..."
                className="w-full p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm leading-relaxed text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white resize-none"
              />
            </div>

            <button
              type="button"
              disabled={isGenerating || !refAudioBlob || !testText.trim()}
              onClick={handleTest}
              className="w-full py-2.5 rounded-xl text-sm font-medium neon-cta hover:opacity-95 disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Cloning & Generating...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Generate Test Clip
                </>
              )}
            </button>
          </div>
        </div>

        {/* Saved Cloned Voices List */}
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
            Saved Cloned Voices ({clonedVoices.length})
          </h2>
          {clonedVoices.length === 0 ? (
            <div className="p-6 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
              No saved cloned voices yet. Upload or record a reference sample above and click{' '}
              <strong>Save Cloned Voice</strong>.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {clonedVoices.map((cv) => (
                <div
                  key={cv.id}
                  className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full bg-gradient-to-br ${cv.avatarGradient} flex items-center justify-center text-white shrink-0`}
                    >
                      <Mic2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {cv.name}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {cv.description} · {cv.refAudioName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUseInTts(cv)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90"
                    >
                      Use in TTS
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteVoice(cv.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      title="Delete voice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
