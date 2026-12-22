/* =========================================================
   js/speech.js — 英語音声再生モジュール（0.7x基本 / リピート / 途中停止）
   - 端末音声モード：Mac Chrome / iPhone / Android で自然な音声を自動選定
   - AI音声モード：Supabase Edge Function (Gemini TTS / Google Cloud TTS)
     ＋ IndexedDB 永続キャッシュ（2回目以降は通信ゼロ・オフライン即再生）
   ========================================================= */
(function (global) {
  const HG = (global.Hagakure = global.Hagakure || {});

  const DB_NAME = "hagakure_tts_cache_v1";
  const STORE_NAME = "audio_clips";

  let prefs = {
    rate: 0.7,
    repeat: false,
    engine: "device", // "device" | "ai"
    voiceName: "",    // 端末音声の手動指定（空なら自動最適選定）
    aiVoice: "Kore",  // Gemini TTS 推奨ボイス（Kore / Puck / Fenrir / Aoede / Charon）
    ttsEndpoint: ""
  };

  let state = {
    playing: false,
    loading: false,
    quoteId: null,
    text: ""
  };

  let sessionSeq = 0;
  let repeatTimer = null;
  let currentAudio = null;
  let currentObjectUrl = null;
  let cachedVoices = [];
  let onStateChangeCb = null;
  let onNoticeCb = null;

  /* ----- IndexedDB キャッシュ（AI音声用） ----- */
  function openCacheDb() {
    return new Promise((resolve, reject) => {
      if (!global.indexedDB) {
        resolve(null);
        return;
      }
      const req = global.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function cacheGet(key) {
    try {
      const db = await openCacheDb();
      if (!db) return null;
      return await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (_) {
      return null;
    }
  }

  async function cacheSet(key, blob) {
    try {
      const db = await openCacheDb();
      if (!db) return;
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(blob, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {
      // キャッシュ保存失敗時は再生を妨げない
    }
  }

  async function clearAiCache() {
    try {
      const db = await openCacheDb();
      if (!db) return;
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  /* ----- 端末音声のスコア選定（ロボット声回避） ----- */
  function loadVoices() {
    if (!global.speechSynthesis) return [];
    const list = global.speechSynthesis.getVoices() || [];
    cachedVoices = list.filter((v) => /^en([-_]|$)/i.test(v.lang || ""));
    return cachedVoices;
  }

  function scoreVoice(v) {
    const name = `${v.name || ""} ${v.voiceURI || ""}`;
    const lang = v.lang || "";
    let score = 0;

    if (/^en[-_]US/i.test(lang)) score += 18;
    else if (/^en[-_]GB/i.test(lang)) score += 15;
    else if (/^en/i.test(lang)) score += 10;

    // 高品質・自然発声の優先
    if (/Natural|Neural|Premium|Enhanced/i.test(name)) score += 60;
    if (/Google US English/i.test(name)) score += 52;
    if (/Google UK English/i.test(name)) score += 48;
    if (/Samantha|Ava|Allison|Susan|Zoe|Nicky|Daniel|Alex|Karen|Moira|Serena/i.test(name)) score += 36;
    if (/Aria|Guy|Jenny|Ryan|Sonia/i.test(name)) score += 34;

    // 機械的・ノベルティ系音声の減点
    if (/compact|espeak|Festival|Fred|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley/i.test(name)) {
      score -= 80;
    }

    if (v.localService) score += 4;
    return score;
  }

  function getEnglishVoices() {
    const voices = cachedVoices.length ? cachedVoices : loadVoices();
    return [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  }

  function pickBestVoice() {
    const voices = getEnglishVoices();
    if (!voices.length) return null;
    if (prefs.voiceName) {
      const exact = voices.find((v) => v.name === prefs.voiceName);
      if (exact) return exact;
    }
    return voices[0];
  }

  /* ----- 文分割（Chrome長文途切れ対策） ----- */
  function splitSentences(text) {
    const cleaned = String(text || "").replace(/\s+/g, " ").trim();
    if (!cleaned) return [];
    const parts = cleaned.match(/[^.!?]+[.!?]*\s*/g) || [cleaned];
    return parts.map((p) => p.trim()).filter(Boolean);
  }

  function emitState() {
    if (typeof onStateChangeCb === "function") {
      onStateChangeCb({ ...state, prefs: { ...prefs } });
    }
  }

  function notify(msg) {
    if (typeof onNoticeCb === "function") {
      onNoticeCb(msg);
    }
  }

  /* ----- 途中停止 ----- */
  function stop() {
    sessionSeq += 1;
    if (repeatTimer) {
      clearTimeout(repeatTimer);
      repeatTimer = null;
    }
    if (global.speechSynthesis) {
      try {
        global.speechSynthesis.cancel();
      } catch (_) {}
    }
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio.onended = null;
        currentAudio.onerror = null;
      } catch (_) {}
      currentAudio = null;
    }
    if (currentObjectUrl) {
      try {
        URL.revokeObjectURL(currentObjectUrl);
      } catch (_) {}
      currentObjectUrl = null;
    }
    state.playing = false;
    state.loading = false;
    state.quoteId = null;
    state.text = "";
    emitState();
  }

  /* ----- 端末音声での再生 ----- */
  function speakWithDevice(text, seq) {
    if (!global.speechSynthesis) {
      notify("このブラウザは音声読み上げに対応していません");
      stop();
      return;
    }

    const sentences = splitSentences(text);
    if (!sentences.length) {
      stop();
      return;
    }

    try {
      global.speechSynthesis.cancel();
    } catch (_) {}

    const voice = pickBestVoice();
    let idx = 0;

    function speakNext() {
      if (seq !== sessionSeq) return;
      if (idx >= sentences.length) {
        if (prefs.repeat) {
          repeatTimer = setTimeout(() => {
            if (seq !== sessionSeq) return;
            idx = 0;
            speakNext();
          }, 1300);
        } else {
          stop();
        }
        return;
      }

      const uttr = new SpeechSynthesisUtterance(sentences[idx]);
      uttr.lang = (voice && voice.lang) || "en-US";
      if (voice) uttr.voice = voice;
      uttr.rate = Number(prefs.rate) || 0.7;
      uttr.pitch = 1.0;

      uttr.onend = () => {
        if (seq !== sessionSeq) return;
        idx += 1;
        speakNext();
      };

      uttr.onerror = (ev) => {
        if (seq !== sessionSeq) return;
        if (ev && (ev.error === "canceled" || ev.error === "interrupted")) return;
        stop();
      };

      global.speechSynthesis.speak(uttr);
    }

    state.loading = false;
    state.playing = true;
    emitState();
    speakNext();
  }

  /* ----- PCM (24kHz 16-bit mono) -> WAV 変換（Gemini TTSダイレクト用） ----- */
  function pcmToWavBlob(pcmBytes, sampleRate) {
    const sr = sampleRate || 24000;
    const buffer = new ArrayBuffer(44 + pcmBytes.length);
    const view = new DataView(buffer);
    const writeStr = (offset, s) => {
      for (let i = 0; i < s.length; i += 1) view.setUint8(offset + i, s.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + pcmBytes.length, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, pcmBytes.length, true);
    new Uint8Array(buffer, 44).set(pcmBytes);
    return new Blob([buffer], { type: "audio/wav" });
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  /* ----- AI音声（Google AI Studio ダイレクト または Supabase Edge Function + IndexedDBキャッシュ） ----- */
  async function fetchAiAudioBlob(text) {
    const apiKey = (prefs.geminiApiKey || "").trim();
    const endpoint = (prefs.ttsEndpoint || (HG.Cloud && HG.Cloud.DEFAULT_TTS_ENDPOINT) || "").trim();
    const voice = prefs.aiVoice || "Kore";
    const modeTag = apiKey ? "gemini-direct" : endpoint;
    const cacheKey = `v2::${modeTag}::${voice}::${text}`;

    const cached = await cacheGet(cacheKey);
    if (cached instanceof Blob && cached.size > 0) {
      return cached;
    }

    let blob = null;

    if (apiKey) {
      const ttsModels = [
        "gemini-3.8-flash-lite-tts",
        "gemini-3.8-flash-tts",
        "gemini-2.5-flash-preview-tts"
      ];
      const payload = JSON.stringify({
        contents: [{ role: "user", parts: [{ text: `Read the following calmly, clearly, and naturally in spoken English:\n${text}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice }
            }
          }
        }
      });

      let data = null;
      let lastErrMsg = "";
      for (let i = 0; i < ttsModels.length && !data; i += 1) {
        const m = ttsModels[i];
        const urls = [
          `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`,
          `https://aiplatform.googleapis.com/v1/publishers/google/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`
        ];
        for (let j = 0; j < urls.length; j += 1) {
          const res = await fetch(urls[j], {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
            },
            body: payload
          });
          if (res.ok) {
            data = await res.json();
            break;
          }
          const detail = await res.text().catch(() => "");
          lastErrMsg = `Gemini TTSエラー (${res.status}) ${detail.slice(0, 80)}`;
        }
      }

      if (!data) {
        throw new Error(lastErrMsg || "Gemini TTSの呼び出しに失敗しました");
      }

      const part = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!part?.data) throw new Error("Gemini TTSの応答に音声データがありません");
      const raw = base64ToBytes(part.data);
      const isPcm = /pcm|L16/i.test(part.mimeType || "");
      blob = isPcm ? pcmToWavBlob(raw, 24000) : new Blob([raw], { type: part.mimeType || "audio/wav" });
    } else {
      if (!endpoint) {
        throw new Error("APIキーまたはAI音声エンドポイントが未設定です");
      }

      const headers = { "Content-Type": "application/json" };
      if (HG.Cloud && HG.Cloud.SUPABASE_PUBLISHABLE_KEY) {
        headers["apikey"] = HG.Cloud.SUPABASE_PUBLISHABLE_KEY;
      }
      const token = HG.Cloud && HG.Cloud.getAccessToken ? HG.Cloud.getAccessToken() : null;
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({
          text,
          voice,
          lang: "en-US"
        })
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`AI音声API応答エラー (${res.status}) ${detail.slice(0, 80)}`);
      }

      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const json = await res.json();
        if (!json.audioBase64) throw new Error("音声データが含まれていません");
        blob = new Blob([base64ToBytes(json.audioBase64)], { type: json.mimeType || "audio/mpeg" });
      } else {
        blob = await res.blob();
      }
    }

    if (!blob || blob.size === 0) {
      throw new Error("空の音声データが返りました");
    }

    await cacheSet(cacheKey, blob);
    return blob;
  }

  async function speakWithAi(text, seq) {
    state.loading = true;
    state.playing = true;
    emitState();

    try {
      const blob = await fetchAiAudioBlob(text);
      if (seq !== sessionSeq) return;

      const url = URL.createObjectURL(blob);
      currentObjectUrl = url;
      const audio = new Audio(url);
      currentAudio = audio;
      audio.playbackRate = Number(prefs.rate) || 0.7;
      if ("preservesPitch" in audio) audio.preservesPitch = true;
      if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;

      audio.onended = () => {
        if (seq !== sessionSeq) return;
        if (prefs.repeat) {
          repeatTimer = setTimeout(() => {
            if (seq !== sessionSeq || !currentAudio) return;
            currentAudio.currentTime = 0;
            currentAudio.playbackRate = Number(prefs.rate) || 0.7;
            currentAudio.play().catch(() => stop());
          }, 1300);
        } else {
          stop();
        }
      };

      audio.onerror = () => {
        if (seq !== sessionSeq) return;
        notify("AI音声の再生に失敗したため端末音声へ切り替えます");
        speakWithDevice(text, seq);
      };

      state.loading = false;
      emitState();
      await audio.play();
    } catch (err) {
      if (seq !== sessionSeq) return;
      console.warn("AI TTS fallback to device:", err);
      notify("AI音声が未設定またはオフラインのため端末音声で再生します");
      speakWithDevice(text, seq);
    }
  }

  /* ----- 公開API ----- */
  function init(options) {
    const opts = options || {};
    onStateChangeCb = opts.onStateChange || null;
    onNoticeCb = opts.onNotice || null;
    if (opts.prefs) {
      prefs = { ...prefs, ...opts.prefs };
    }
    loadVoices();
    if (global.speechSynthesis && typeof global.speechSynthesis.addEventListener === "function") {
      global.speechSynthesis.addEventListener("voiceschanged", () => {
        loadVoices();
        emitState();
      });
    }
  }

  function setPrefs(patch) {
    prefs = { ...prefs, ...patch };
    if (currentAudio && patch.rate !== undefined) {
      currentAudio.playbackRate = Number(prefs.rate) || 0.7;
    }
    emitState();
  }

  function getPrefs() {
    return { ...prefs };
  }

  function getState() {
    return { ...state };
  }

  function play(quoteId, text) {
    const clean = String(text || "").trim();
    if (!clean) {
      notify("この言葉には英文がまだ登録されていません");
      return;
    }

    // 同じ名言を再生中に再度押したら途中停止
    if (state.playing && state.quoteId === quoteId) {
      stop();
      return;
    }

    stop();
    const seq = sessionSeq;
    state.quoteId = quoteId;
    state.text = clean;

    if (prefs.engine === "ai") {
      speakWithAi(clean, seq);
    } else {
      speakWithDevice(clean, seq);
    }
  }

  HG.Speech = {
    init,
    setPrefs,
    getPrefs,
    getState,
    getEnglishVoices,
    pickBestVoice,
    play,
    stop,
    clearAiCache
  };
})(window);
