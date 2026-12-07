import { PresetVoice } from '../types';

export const PRESET_VOICES: PresetVoice[] = [
  {
    id: 'Aiden',
    name: 'Aiden',
    gender: 'Male',
    nativeLanguage: 'English',
    accent: 'American',
    description: 'Sunny American male voice with a clear, balanced midrange ideal for narration and explainers.',
    tags: ['Narration', 'Clear', 'American'],
    avatarGradient: 'from-sky-500 to-indigo-600',
    sampleLine: 'Welcome to VoxStudio. Everything you hear is synthesized by Qwen3-TTS running on your GPU.',
  },
  {
    id: 'Ryan',
    name: 'Ryan',
    gender: 'Male',
    nativeLanguage: 'English',
    accent: 'Neutral English',
    description: 'Dynamic male voice with strong rhythmic drive, suited for trailers, podcasts, and storytelling.',
    tags: ['Dynamic', 'Storytelling', 'Podcast'],
    avatarGradient: 'from-amber-500 to-orange-600',
    sampleLine: 'At midnight, the signal finally appeared on the radar—faint, steady, and unmistakably real.',
  },
  {
    id: 'Serena',
    name: 'Serena',
    gender: 'Female',
    nativeLanguage: 'Chinese',
    accent: 'Mandarin / Multilingual',
    description: 'Warm, gentle young female voice with smooth pacing and expressive conversational clarity.',
    tags: ['Warm', 'Conversational', 'Gentle'],
    avatarGradient: 'from-rose-400 to-pink-600',
    sampleLine: 'Take a deep breath. Today we are walking through how modern neural speech comes to life.',
  },
  {
    id: 'Vivian',
    name: 'Vivian',
    gender: 'Female',
    nativeLanguage: 'Chinese',
    accent: 'Mandarin / Multilingual',
    description: 'Bright, slightly edgy young female voice with crisp articulation for modern brand reads.',
    tags: ['Bright', 'Crisp', 'Modern'],
    avatarGradient: 'from-fuchsia-500 to-purple-600',
    sampleLine: 'Fast, expressive, and remarkably natural—your personal voice studio is ready whenever you are.',
  },
  {
    id: 'Uncle Fu',
    name: 'Uncle Fu',
    gender: 'Male',
    nativeLanguage: 'Chinese',
    accent: 'Mandarin / Multilingual',
    description: 'Seasoned mature male voice with a low, mellow timbre suited for documentaries and wisdom.',
    tags: ['Deep', 'Mellow', 'Documentary'],
    avatarGradient: 'from-stone-600 to-zinc-800',
    sampleLine: 'Decades pass, cities change, yet the stories etched into these walls remain.',
  },
  {
    id: 'Dylan',
    name: 'Dylan',
    gender: 'Male',
    nativeLanguage: 'Chinese',
    accent: 'Beijing Dialect',
    description: 'Young Beijing male voice with a clear, grounded, natural timbre for everyday dialogue.',
    tags: ['Natural', 'Grounded', 'Dialogue'],
    avatarGradient: 'from-emerald-500 to-teal-700',
    sampleLine: 'Let us test a clean, natural read across multiple languages with zero studio equipment.',
  },
  {
    id: 'Eric',
    name: 'Eric',
    gender: 'Male',
    nativeLanguage: 'Chinese',
    accent: 'Chengdu / Sichuan',
    description: 'Lively male voice with a slightly husky brightness and energetic character.',
    tags: ['Lively', 'Husky', 'Character'],
    avatarGradient: 'from-cyan-500 to-blue-700',
    sampleLine: 'Hey there! Ready to turn plain text into expressive, studio-grade audio in seconds?',
  },
  {
    id: 'Ono Anna',
    name: 'Ono Anna',
    gender: 'Female',
    nativeLanguage: 'Japanese',
    accent: 'Japanese / Multilingual',
    description: 'Playful female voice with a light, nimble timbre great for characters and upbeat reads.',
    tags: ['Playful', 'Light', 'Character'],
    avatarGradient: 'from-violet-500 to-indigo-600',
    sampleLine: 'Every syllable carries subtle rhythm, timing, and personality when guided with style prompts.',
  },
  {
    id: 'Sohee',
    name: 'Sohee',
    gender: 'Female',
    nativeLanguage: 'Korean',
    accent: 'Korean / Multilingual',
    description: 'Warm female voice with rich emotional range for audiobooks and heartfelt narration.',
    tags: ['Emotional', 'Warm', 'Audiobook'],
    avatarGradient: 'from-pink-500 to-rose-700',
    sampleLine: 'She looked out at the rain-slicked street, knowing this chapter was only just beginning.',
  },
];

export const SUPPORTED_LANGUAGES = [
  'Auto',
  'English',
  'Chinese',
  'Japanese',
  'Korean',
  'German',
  'French',
  'Russian',
  'Portuguese',
  'Spanish',
  'Italian',
];

export const STYLE_PRESETS: { label: string; instruct: string }[] = [
  { label: 'Neutral', instruct: '' },
  { label: 'Warm & Cheerful', instruct: 'Speak in a warm, cheerful, and welcoming tone.' },
  { label: 'Documentary', instruct: 'Speak in a calm, serious, authoritative documentary narrator tone with measured pacing.' },
  { label: 'Whispering', instruct: 'Speak in a soft, intimate, quiet whisper.' },
  { label: 'Energetic', instruct: 'Speak with high energy, excitement, and upbeat enthusiasm.' },
  { label: 'Slow & Calm', instruct: 'Speak slowly, gently, and soothingly with natural pauses.' },
];

export const SAMPLE_SCRIPTS: { label: string; text: string; language: string; instruct: string }[] = [
  {
    label: 'Documentary Cold Open',
    language: 'English',
    instruct: 'Speak in a calm, serious, authoritative documentary narrator tone with measured pacing.',
    text: 'In November of 1994, a routine maintenance log disappeared from the basement archive. Nobody noticed it was missing until three decades later, when a single photograph surfaced online.',
  },
  {
    label: 'Product Launch',
    language: 'English',
    instruct: 'Speak in a warm, confident, and engaging tone.',
    text: 'Introducing VoxStudio—an open-source speech workstation powered by Qwen3-TTS. Type your script, shape the emotion with natural language, and render studio audio directly from your Colab GPU.',
  },
  {
    label: 'Dramatic Story',
    language: 'English',
    instruct: 'Speak slowly with subtle tension and suspense.',
    text: 'The hallway was silent except for the hum of the fluorescent light overhead. At the far end, the heavy steel door stood ajar by less than an inch.',
  },
  {
    label: 'Multilingual Demo',
    language: 'Auto',
    instruct: 'Speak naturally and clearly.',
    text: 'Hello! Bonjour! こんにちは! Hola! One voice model can seamlessly speak across ten languages.',
  },
];

export const VOICE_DESIGN_TEMPLATES: { label: string; description: string; sampleText: string }[] = [
  {
    label: 'True-Crime Narrator',
    description: 'Deep, slightly raspy middle-aged male voice with a grave, measured, investigative documentary tone and crisp diction.',
    sampleText: 'The police report listed the case as closed within forty-eight hours. Yet the family always knew one crucial detail had been overlooked.',
  },
  {
    label: 'Warm Audiobook Host',
    description: 'Gentle, articulate female voice in her early 30s with a warm British-leaning cadence, calm pacing, and comforting presence.',
    sampleText: 'Chapter One. Before the clock struck seven, the harbor mist had already begun to lift over the wooden piers.',
  },
  {
    label: 'Crisp Tech Presenter',
    description: 'Energetic young adult male voice, bright midrange, confident studio broadcast quality, upbeat and clear.',
    sampleText: 'Today we are benchmarking real-time neural speech synthesis running entirely on a single cloud GPU.',
  },
  {
    label: 'Elderly Storyteller',
    description: 'Wise, weathered elderly voice with soft gravelly texture, slow nostalgic pacing, and gentle warmth.',
    sampleText: 'If you listen closely when the wind settles through the pines, you can still hear the old train whistle.',
  },
];

export const CLONE_AVATAR_GRADIENTS = [
  'from-indigo-500 to-purple-600',
  'from-emerald-500 to-cyan-600',
  'from-rose-500 to-orange-500',
  'from-amber-500 to-red-600',
  'from-blue-500 to-teal-500',
];
