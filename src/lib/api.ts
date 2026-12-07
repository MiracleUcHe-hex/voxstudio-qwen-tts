import { ColabHealth, ModelSize } from '../types';

export interface TtsResponse {
  blob: Blob;
  generationTime: number;
  modelUsed: string;
}

export function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

async function parseError(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const json = JSON.parse(text);
    if (json.detail) return typeof json.detail === 'string' ? json.detail : JSON.stringify(json.detail);
  } catch {
    // not JSON
  }
  return text || `HTTP ${res.status} ${res.statusText}`;
}

export async function checkHealth(baseUrl: string): Promise<ColabHealth> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  if (!cleanUrl) throw new Error('Please enter your Cloudflare Tunnel URL.');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  const started = performance.now();

  try {
    const res = await fetch(`${cleanUrl}/api/health`, {
      method: 'GET',
      headers: {
        'ngrok-skip-browser-warning': 'true',
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(await parseError(res));
    }
    const data = (await res.json()) as ColabHealth;
    return {
      ...data,
      latencyMs: Math.round(performance.now() - started),
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Connection timed out after 12s. Make sure Cell 4 in Colab is still running.');
    }
    if (err instanceof TypeError) {
      throw new Error('Could not reach the Colab tunnel URL. Check that the URL is correct and Cell 4 is running.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function generateCustomVoice(
  baseUrl: string,
  params: {
    text: string;
    speaker: string;
    language: string;
    instruct: string;
    modelSize: ModelSize;
  },
): Promise<TtsResponse> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  const res = await fetch(`${cleanUrl}/api/tts/custom-voice`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify({
      text: params.text,
      speaker: params.speaker,
      language: params.language,
      instruct: params.instruct,
      model_size: params.modelSize,
    }),
  });

  if (!res.ok) {
    throw new Error(await parseError(res));
  }

  const blob = await res.blob();
  const generationTime = parseFloat(res.headers.get('X-Generation-Time') || '0') || 0;
  const modelUsed = res.headers.get('X-Model-Used') || `Qwen3-TTS-12Hz-${params.modelSize}-CustomVoice`;
  return { blob, generationTime, modelUsed };
}

export async function generateVoiceDesign(
  baseUrl: string,
  params: {
    text: string;
    instruct: string;
    language: string;
  },
): Promise<TtsResponse> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  const res = await fetch(`${cleanUrl}/api/tts/voice-design`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify({
      text: params.text,
      instruct: params.instruct,
      language: params.language,
    }),
  });

  if (!res.ok) {
    throw new Error(await parseError(res));
  }

  const blob = await res.blob();
  const generationTime = parseFloat(res.headers.get('X-Generation-Time') || '0') || 0;
  const modelUsed = res.headers.get('X-Model-Used') || 'Qwen3-TTS-12Hz-1.7B-VoiceDesign';
  return { blob, generationTime, modelUsed };
}

export async function generateVoiceClone(
  baseUrl: string,
  params: {
    text: string;
    language: string;
    refAudio: Blob;
    refAudioName: string;
    refText: string;
    modelSize: ModelSize;
  },
): Promise<TtsResponse> {
  const cleanUrl = normalizeBaseUrl(baseUrl);
  const form = new FormData();
  form.append('text', params.text);
  form.append('language', params.language);
  form.append('ref_text', params.refText);
  form.append('model_size', params.modelSize);
  form.append('ref_audio', params.refAudio, params.refAudioName || 'reference.wav');

  const res = await fetch(`${cleanUrl}/api/tts/voice-clone`, {
    method: 'POST',
    headers: {
      'ngrok-skip-browser-warning': 'true',
    },
    body: form,
  });

  if (!res.ok) {
    throw new Error(await parseError(res));
  }

  const blob = await res.blob();
  const generationTime = parseFloat(res.headers.get('X-Generation-Time') || '0') || 0;
  const modelUsed = res.headers.get('X-Model-Used') || `Qwen3-TTS-12Hz-${params.modelSize}-Base`;
  return { blob, generationTime, modelUsed };
}
