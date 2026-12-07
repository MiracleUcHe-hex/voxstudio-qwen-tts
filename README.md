# VoxStudio — ElevenLabs-Style Studio for Qwen3-TTS (GitHub Pages + Google Colab)

VoxStudio is a mobile-friendly React + TypeScript + Tailwind CSS voice studio inspired by ElevenLabs, powered by **Qwen3-TTS** running on a free **Google Colab GPU** via a permanent **ngrok Free Static Domain** (or **Cloudflare Quick Tunnel**).

## Features

- **Text to Speech (`CustomVoice`)**: 9 built-in Qwen3-TTS speakers (`Aiden`, `Ryan`, `Serena`, `Vivian`, `Uncle Fu`, `Dylan`, `Eric`, `Ono Anna`, `Sohee`), 10 languages + `Auto`, `1.7B` / `0.6B` checkpoint selector, and natural-language **Style & Emotion Prompts**.
- **Voice Design (`1.7B-VoiceDesign`)**: Create brand-new voices from text descriptions (age, timbre, accent, pacing).
- **Instant Voice Cloning (`Base`)**: Upload an audio clip or record directly from your phone or desktop microphone, save cloned voices to IndexedDB, and use them in Text to Speech.
- **Voice Library & Generation History**: Searchable voice browser, persistent local audio history in IndexedDB, and a bottom **Canvas Waveform Player** with seek, speed control, and WAV download.
- **Colab GPU Backend**: Lazy-loading FastAPI server that automatically unloads/reloads checkpoints to avoid OOM on a 15 GB Colab T4 GPU, plus automatic `ffmpeg` conversion for browser `.webm` mic recordings.

---

## 1. Host on GitHub Pages (Free) & Use on Your Phone

1. Create a new repository on GitHub (e.g., `voxstudio-qwen-tts`).
2. Push this folder to `main`:
   ```bash
   git remote add origin https://github.com/<your-username>/voxstudio-qwen-tts.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Once the workflow finishes, open `https://<your-username>.github.io/voxstudio-qwen-tts/` on your phone (and tap **Add to Home Screen** to install it like an app).

---

## 2. Connect Google Colab with a Permanent ngrok URL (Free)

1. Create a free account at [ngrok.com](https://ngrok.com), copy your **Authtoken**, and claim your 1 free **Static Domain** (e.g. `your-studio.ngrok-free.app`) under **Cloud Edge → Domains**.
2. Open [Google Colab](https://colab.research.google.com) and upload `colab/Qwen3_TTS_Colab_Backend.ipynb`.
3. Select **Runtime → Change runtime type → T4 GPU** (or L4 / A100).
4. Open the **Secrets** (key icon) in Colab's left sidebar and add:
   - `NGROK_AUTHTOKEN` = your ngrok authtoken
   - `NGROK_DOMAIN` = your static domain (e.g. `your-studio.ngrok-free.app`)
5. Click **Runtime → Run all**.
6. Paste `https://your-studio.ngrok-free.app` into VoxStudio **once** — it stays saved in your browser/phone forever, even across Colab restarts.

*(Prefer no account? Set `TUNNEL_MODE = "cloudflare"` in Cell 4 to use a free Cloudflare Quick Tunnel instead.)*
