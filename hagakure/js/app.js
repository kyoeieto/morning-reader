/* =========================================================
   js/app.js — 葉隠（HAGAKURE）メインアプリケーション
   - 著作別フィルター / 検索 / ★座右銘
   - 黙想モード（1語ずつ集中・キーボード操作対応）
   - 感応メモ追記 / 著作選択＋日本語原文からのAI口語英訳・単語・文法解説自動生成
   - Supabase クラウド同期（_customLogos 共有）＋ localStorage 永続化
   ========================================================= */
(function (global) {
  const HG = (global.Hagakure = global.Hagakure || {});
  const LOCAL_KEY = "hagakure_state_v1";
  const GEMINI_KEY_STORAGE = "hagakure_gemini_api_key_v1";

  const state = {
    customLogos: [],      // user_settings.settings._customLogos と共有
    favorites: [],        // ★座右銘 quoteId[]
    reflections: {},      // { [quoteId]: string }
    prefs: {
      theme: "sumi",      // sumi | washi
      rate: 0.7,
      repeat: false,
      engine: "device",   // device | ai
      voiceName: "",
      aiVoice: "Kore",
      ttsEndpoint: "",
      lastBook: "『人生のロゴス』"
    },
    filterBook: "ALL",    // ALL | FAV | 著作名
    search: "",
    expandAll: false,
    editingReflectionId: null,
    selectedLookup: null, // { quoteId, term }
    openStudyIds: {},     // { [quoteId]: true } 追加直後にアコーディオンを自動展開
    mokusouOpen: false,
    mokusouIndex: 0,
    mokusouShowDetail: false,
    mokusouListIds: []
  };

  let toastTimer = null;
  let saveCloudTimer = null;
  let initialPullDone = false;

  /* ==================== ユーティリティ ==================== */
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }

  function getGeminiApiKey() {
    try {
      return (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();
    } catch (_) {
      return "";
    }
  }

  function setGeminiApiKey(key) {
    try {
      const clean = String(key || "").trim();
      if (clean) localStorage.setItem(GEMINI_KEY_STORAGE, clean);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch (_) {}
  }

  function getAllQuotes() {
    return HG.Quotes.mergeQuotes(state.customLogos);
  }

  function getFilteredQuotes() {
    const all = getAllQuotes();
    const q = state.search.trim().toLowerCase();
    return all.filter((item) => {
      if (state.filterBook === "FAV" && !state.favorites.includes(item.id)) {
        return false;
      }
      if (state.filterBook !== "ALL" && state.filterBook !== "FAV" && item.book !== state.filterBook) {
        return false;
      }
      if (!q) return true;
      const refl = state.reflections[item.id] || "";
      const haystack = `${item.ja} ${item.en} ${item.author} ${item.book} ${item.note} ${refl}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  function getBookListForSelect() {
    const set = new Set(HG.Quotes.BOOK_OPTIONS);
    getAllQuotes().forEach((q) => {
      if (q.book) set.add(q.book);
    });
    return Array.from(set);
  }

  /* ==================== ローカル & クラウド永続化 ==================== */
  function loadLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.customLogos)) state.customLogos = parsed.customLogos;
      if (Array.isArray(parsed.favorites)) state.favorites = parsed.favorites;
      if (parsed.reflections && typeof parsed.reflections === "object") state.reflections = parsed.reflections;
      if (parsed.prefs && typeof parsed.prefs === "object") {
        state.prefs = { ...state.prefs, ...parsed.prefs };
      }
    } catch (err) {
      console.warn("loadLocal failed:", err);
    }
  }

  function saveLocal() {
    try {
      localStorage.setItem(
        LOCAL_KEY,
        JSON.stringify({
          customLogos: state.customLogos,
          favorites: state.favorites,
          reflections: state.reflections,
          prefs: state.prefs
        })
      );
    } catch (err) {
      console.warn("saveLocal failed:", err);
    }
  }

  function scheduleCloudSave() {
    saveLocal();
    if (!HG.Cloud || !HG.Cloud.getUser()) return;
    clearTimeout(saveCloudTimer);
    saveCloudTimer = setTimeout(() => {
      HG.Cloud.save(state.customLogos, {
        favorites: state.favorites,
        reflections: state.reflections,
        prefs: state.prefs
      }).catch((err) => {
        console.warn("Cloud save error:", err);
      });
    }, 450);
  }

  async function pullFromCloud(silent) {
    if (!HG.Cloud || !HG.Cloud.getUser()) return;
    try {
      const data = await HG.Cloud.pull();
      if (!data) return;

      const cloudLogos = Array.isArray(data.customLogos) ? data.customLogos : [];
      const cloudIds = new Set(cloudLogos.map((x) => x && x.id).filter(Boolean));
      const localOnly = state.customLogos.filter((x) => x && x.id && !cloudIds.has(x.id));
      state.customLogos = [...localOnly, ...cloudLogos];

      const h = data.hagakure || {};
      if (Array.isArray(h.favorites)) {
        state.favorites = Array.from(new Set([...h.favorites, ...state.favorites]));
      }
      if (h.reflections && typeof h.reflections === "object") {
        state.reflections = { ...state.reflections, ...h.reflections };
      }
      if (h.prefs && typeof h.prefs === "object") {
        state.prefs = { ...state.prefs, ...h.prefs };
        applyTheme();
        HG.Speech.setPrefs({ ...state.prefs, geminiApiKey: getGeminiApiKey() });
      }

      saveLocal();
      renderAll();
      if (!silent) showToast("クラウドと同期しました");
    } catch (err) {
      console.warn("Cloud pull error:", err);
      if (!silent) showToast("同期に失敗しました: " + (err.message || err));
    }
  }

  /* ==================== Gemini 呼び出し（最新モデル自動選択 + AI Studio / Vertex AI両対応） ==================== */
  let resolvedTextEndpoint = null;

  async function discoverFlashModel(apiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
        { headers: { "x-goog-api-key": apiKey } }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const models = Array.isArray(data?.models) ? data.models : [];
      const usable = models.filter((m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes("generateContent") &&
        /gemini/i.test(m.name || "") &&
        !/tts|embedding|image|vision|audio|aqa/i.test(m.name || "")
      );
      // flash 系を優先し、新しいバージョン順（名前の降順）に選ぶ
      const flash = usable.filter((m) => /flash/i.test(m.name || ""));
      const pool = flash.length ? flash : usable;
      if (!pool.length) return null;
      pool.sort((a, b) => String(b.name).localeCompare(String(a.name)));
      return String(pool[0].name).replace(/^models\//, "");
    } catch (_) {
      return null;
    }
  }

  async function callGeminiText(apiKey, bodyObj) {
    const modelCandidates = [
      "gemini-3.5-flash-lite",
      "gemini-3.8-flash",
      "gemini-2.5-flash-lite",
      "gemini-3.0-flash"
    ];

    const buildUrls = (model) => [
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
    ];

    const triedUrls = [];
    if (resolvedTextEndpoint) {
      triedUrls.push(resolvedTextEndpoint);
    }
    modelCandidates.forEach((m) => {
      buildUrls(m).forEach((u) => {
        if (!triedUrls.includes(u)) triedUrls.push(u);
      });
    });

    let lastStatus = 0;
    let lastErr = "";

    const tryList = async (urls) => {
      for (let i = 0; i < urls.length; i += 1) {
        const res = await fetch(urls[i], {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify(bodyObj)
        });
        if (res.ok) {
          resolvedTextEndpoint = urls[i];
          return await res.json();
        }
        lastStatus = res.status;
        lastErr = await res.text().catch(() => "");
        if (res.status === 404 || res.status === 400 || res.status === 401 || res.status === 403) {
          continue;
        }
        break;
      }
      return null;
    };

    const result = await tryList(triedUrls);
    if (result) return result;

    // 候補モデルがすべて404等の場合、APIキーで利用可能な最新モデルを動的検出して再試行
    const discovered = await discoverFlashModel(apiKey);
    if (discovered) {
      const discoveredResult = await tryList(buildUrls(discovered));
      if (discoveredResult) return discoveredResult;
    }

    throw new Error(`Gemini APIエラー (${lastStatus}): ${lastErr.slice(0, 140)}`);
  }

  /* ==================== AI口語英訳・単語・文法解説の自動生成 ==================== */
  async function generateStudyWithAi(book, author, jaText) {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      throw new Error("NO_API_KEY");
    }

    const prompt = [
      "あなたは執行草舟の思想・『葉隠』および英語教育に精通した一流のバイリンガル講師です。",
      "以下の日本語の名言（原文）について、ネイティブが日常や深い対話でそのまま口にできる「自然な口語英語」への翻訳と、実践的な英語学習解説を JSON のみで返してください。",
      "",
      `【著作】${book}`,
      `【著者・出典】${author}`,
      `【日本語原文】${jaText}`,
      "",
      "【厳守ルール】",
      "1. en は硬い文語調・直訳を避け、血の通った自然な「口語英語（spoken English）」にする。",
      "2. note は日本語で1〜2文、言葉の背景や核心を簡潔に解説する。",
      "3. vocab は英訳中の重要な単語・熟語を3〜6個選び、英文に出てくる順番で {en, ipa, pos, ja, detail} で解説する（ipa は /.../ 形式のアメリカ英語発音記号、pos は「動詞(他)」「動詞(自)」「句動詞(他)」「句動詞(自)」「名詞」「形容詞」「副詞」「熟語」など品詞と自他区別を明記。detail には他動詞/自動詞の区別や後ろに取る形・この文での用法を分かりやすく書く）。",
      "4. grammar は英訳中の活かせる構文・文法ポイントを2〜3個選び、{pattern, detail} で解説する。",
      "5. 必ず次の JSON 形式だけを返し、マークダウン記法は含めないこと：",
      '{"en":"...","note":"...","vocab":[{"en":"...","ipa":"/.../","pos":"動詞(他)","ja":"...","detail":"..."}],"grammar":[{"pattern":"...","detail":"..."}]}'
    ].join("\n");

    const data = await callGeminiText(apiKey, {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.5
      }
    });

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed.en !== "string") {
      throw new Error("AIからの応答を解析できませんでした");
    }
    return parsed;
  }

  /* ==================== AIへの追加解説リクエスト（既存を保って追記） ==================== */
  async function generateFollowupWithAi(params) {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      throw new Error("NO_API_KEY");
    }

    const prompt = [
      "あなたは英語学習者に寄り添う一流のバイリンガル講師です。",
      "ユーザーはすでに以下の日本語名言と口語英訳・解説を持っており、特定の単語・表現・文法について【追加解説】を求めています。",
      "",
      `【日本語原文】${params.ja}`,
      `【口語英訳】${params.en}`,
      `【既存の単語・熟語解説】${params.existingVocab || "なし"}`,
      `【既存の構文・文法解説】${params.existingGrammar || "なし"}`,
      "",
      `【ユーザーからの追加解説リクエスト】${params.request}`,
      "",
      "【厳守ルール】",
      "1. リクエストされた単語・熟語・表現・ニュアンス・文法について、分かりやすく丁寧に解説すること。動詞の場合は他動詞か自動詞か・目的語や前置詞の取り方・この文での用法も必ず明記すること。",
      "2. 単語や熟語・表現の解説は add_vocab（[{en, ipa, pos, ja, detail}]、ipaは /.../ 形式、posは「動詞(他)」「動詞(自)」「句動詞(他)」「句動詞(自)」「名詞」「形容詞」「副詞」「熟語」など）に入れ、構文・文法・ニュアンス比較や例文などの解説は add_grammar（[{pattern, detail}]）に入れること（必要な方だけでも両方でも可）。",
      "3. 既存の解説を重複して書き直さず、今回新しく追記すべき項目だけを返すこと。",
      "4. 必ず次の JSON 形式だけを返し、マークダウン記法は含めないこと：",
      '{"add_vocab":[{"en":"...","ipa":"/.../","pos":"動詞(他)","ja":"...","detail":"..."}],"add_grammar":[{"pattern":"...","detail":"..."}]}'
    ].join("\n");

    const data = await callGeminiText(apiKey, {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.4
      }
    });

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    return {
      add_vocab: Array.isArray(parsed?.add_vocab) ? parsed.add_vocab : [],
      add_grammar: Array.isArray(parsed?.add_grammar) ? parsed.add_grammar : []
    };
  }

  /* ==================== テーマ・音声UI反映 ==================== */
  function applyTheme() {
    const theme = state.prefs.theme === "washi" ? "washi" : "sumi";
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.background = theme === "washi" ? "#f6f1e7" : "#141312";
    const btn = $("btnToggleTheme");
    if (btn) btn.textContent = theme === "sumi" ? "和紙" : "墨夜";
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "sumi" ? "#141312" : "#a82820");
  }

  function renderSpeechControls() {
    const prefs = HG.Speech.getPrefs();
    const spState = HG.Speech.getState();

    document.querySelectorAll("#rateGroup .rate-btn").forEach((btn) => {
      const r = Number(btn.dataset.rate);
      btn.classList.toggle("active", Math.abs(r - Number(prefs.rate)) < 0.01);
    });

    const repBtn = $("btnToggleRepeat");
    if (repBtn) {
      repBtn.textContent = `リピート: ${prefs.repeat ? "ON" : "OFF"}`;
      repBtn.classList.toggle("active", Boolean(prefs.repeat));
    }

    const badge = $("engineBadge");
    if (badge) {
      badge.textContent = prefs.engine === "ai" ? `AI音声 (${prefs.aiVoice})` : "端末音声";
    }

    const stopBtn = $("btnGlobalStop");
    if (stopBtn) {
      stopBtn.style.display = spState.playing ? "inline-flex" : "none";
    }

    const bar = $("nowPlayingBar");
    const barText = $("nowPlayingText");
    if (bar && barText) {
      if (spState.playing) {
        bar.classList.add("show");
        barText.textContent = spState.loading
          ? "AI音声を準備中..."
          : `♪ (${prefs.rate}x${prefs.repeat ? " / リピート" : ""}) ${spState.text}`;
      } else {
        bar.classList.remove("show");
      }
    }

    document.querySelectorAll(".quote-card").forEach((card) => {
      const id = card.dataset.id;
      const isPlaying = spState.playing && spState.quoteId === id;
      card.classList.toggle("is-playing", isPlaying);
      const pBtn = card.querySelector(".js-play-btn");
      if (pBtn) {
        pBtn.classList.toggle("playing", isPlaying);
        pBtn.textContent = isPlaying
          ? (spState.loading ? "準備中..." : "■ 停止")
          : `▶ 聴く (${prefs.rate}x)`;
      }
    });

    document.querySelectorAll(".js-vocab-play-btn").forEach((vBtn) => {
      const vid = vBtn.dataset.vid;
      const isPlaying = spState.playing && spState.quoteId === vid;
      vBtn.classList.toggle("playing", isPlaying);
      vBtn.textContent = isPlaying ? (spState.loading ? "..." : "■") : "▶";
    });

    if (state.mokusouOpen) {
      const cur = getCurrentMokusouQuote();
      const mBtn = $("btnMokusouPlay");
      if (mBtn && cur) {
        const isPlaying = spState.playing && spState.quoteId === cur.id;
        mBtn.textContent = isPlaying ? "■ 停止" : `▶ 聴く (${prefs.rate}x)`;
      }
    }
  }

  /* ==================== 描画：著作フィルターチップ ==================== */
  function renderFilterChips() {
    const all = getAllQuotes();
    const counts = new Map();
    all.forEach((item) => {
      counts.set(item.book, (counts.get(item.book) || 0) + 1);
    });

    const orderedBooks = [];
    HG.Quotes.BOOK_OPTIONS.forEach((b) => {
      if (counts.has(b)) orderedBooks.push(b);
    });
    counts.forEach((_, b) => {
      if (!orderedBooks.includes(b)) orderedBooks.push(b);
    });

    const chips = [
      { key: "ALL", label: "すべて", count: all.length },
      { key: "FAV", label: "★ 座右銘", count: state.favorites.filter((id) => all.some((x) => x.id === id)).length }
    ];
    orderedBooks.forEach((book) => {
      chips.push({ key: book, label: book, count: counts.get(book) });
    });

    const container = $("filterChips");
    container.innerHTML = chips
      .map(
        (c) => `
        <button class="chip ${state.filterBook === c.key ? "active" : ""}" data-book="${escapeHtml(c.key)}" role="tab" aria-selected="${state.filterBook === c.key}">
          <span>${escapeHtml(c.label)}</span>
          <span class="chip-count">${c.count}</span>
        </button>`
      )
      .join("");
  }

  function cleanVocabForSpeech(term) {
    return String(term || "")
      .replace(/[（(]([^）)]+)[）)]/g, " $1 ")
      .replace(/[~〜…]+|\.\.\./g, " ")
      .replace(/[／/]/g, ", ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function renderSelectableEnglish(text, quoteId) {
    const str = String(text || "");
    const activeTerm = (state.selectedLookup && state.selectedLookup.quoteId === quoteId)
      ? state.selectedLookup.term.toLowerCase()
      : "";
    const parts = str.split(/([A-Za-z][A-Za-z'’-]*)/g);
    return parts
      .map((part) => {
        if (!/^[A-Za-z][A-Za-z'’-]*$/.test(part)) {
          return escapeHtml(part);
        }
        const isSel = activeTerm && part.toLowerCase() === activeTerm;
        return `<span class="en-word ${isSel ? "selected" : ""}" data-word="${escapeHtml(part)}" data-qid="${escapeHtml(quoteId)}">${escapeHtml(part)}</span>`;
      })
      .join("");
  }

  function buildLookupBarHtml(quoteId) {
    if (!state.selectedLookup || state.selectedLookup.quoteId !== quoteId) return "";
    const term = state.selectedLookup.term;
    return `
      <div class="word-lookup-bar" data-qid="${escapeHtml(quoteId)}">
        <span>選択中：<span class="word-lookup-term">${escapeHtml(term)}</span></span>
        <div class="word-lookup-actions">
          <button type="button" class="btn btn-sm js-lookup-play" data-term="${escapeHtml(term)}">▶ 聴く</button>
          <button type="button" class="btn btn-seal btn-sm js-lookup-add" data-qid="${escapeHtml(quoteId)}" data-term="${escapeHtml(term)}">✨ 単語解説に追加</button>
          <button type="button" class="btn btn-sm btn-ghost js-lookup-close" title="閉じる">✕</button>
        </div>
      </div>`;
  }

  async function addSelectedWordToVocab(quoteId, term, triggerBtn) {
    const target = getAllQuotes().find((x) => x.id === quoteId);
    if (!target) return;
    if (!getGeminiApiKey()) {
      showToast("先に右上の「音声・AI」でAPIキーを設定してください");
      openSpeechModal();
      return;
    }

    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = "解説を作成中...";
    }

    try {
      const res = await generateFollowupWithAi({
        ja: target.ja,
        en: target.en,
        existingVocab: formatVocabLines(target.vocab),
        existingGrammar: formatGrammarLines(target.grammar),
        request: `英文中の「${term}」の意味・発音記号（IPA）・品詞（動詞なら他動詞/自動詞の区別を含む pos）・この文での具体的な用法（目的語や前置詞の取り方・ニュアンス）を、必ず add_vocab に1項目として詳しく解説してください。`
      });

      const newVocab = Array.isArray(res.add_vocab) ? res.add_vocab : [];
      const newGrammar = Array.isArray(res.add_grammar) ? res.add_grammar : [];

      if (!newVocab.length && !newGrammar.length) {
        showToast("解説を生成できませんでした。もう一度お試しください");
        if (triggerBtn) {
          triggerBtn.disabled = false;
          triggerBtn.textContent = "✨ 単語解説に追加";
        }
        return;
      }

      const updated = {
        id: target.id,
        book: target.book,
        author: target.author,
        ja: target.ja,
        en: target.en,
        note: target.note || "",
        vocab: sortVocabByAppearance([...(target.vocab || []), ...newVocab], target.en),
        grammar: [...(target.grammar || []), ...newGrammar]
      };

      const idx = state.customLogos.findIndex((x) => x.id === quoteId);
      if (idx >= 0) state.customLogos[idx] = updated;
      else state.customLogos.unshift(updated);

      state.selectedLookup = null;
      state.openStudyIds[quoteId] = true;
      scheduleCloudSave();
      renderAll();
      showToast(`「${term}」を単語解説に追加しました`);
    } catch (err) {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.textContent = "✨ 単語解説に追加";
      }
      showToast("追加に失敗しました: " + (err.message || err));
    }
  }

  /* ==================== 単語を英文の登場順に整列 ==================== */
  function findVocabIndexInText(term, lowerText) {
    if (!lowerText || !term) return Number.MAX_SAFE_INTEGER;
    const raw = String(term).toLowerCase().trim();
    // 1. そのまま一致
    let idx = lowerText.indexOf(raw);
    if (idx >= 0) return idx;

    // 2. ~ / ... / (...) を除いた語句で検索
    const cleaned = raw
      .replace(/[（(][^）)]*[）)]/g, " ")
      .replace(/[~〜…?!.,]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (cleaned) {
      idx = lowerText.indexOf(cleaned);
      if (idx >= 0) return idx;
    }

    // 3. 構成語のうち最初の意味のある単語（または語幹）で出現位置を探す
    const words = cleaned.split(" ").filter((w) => w.length >= 2 && w !== "a" && w !== "b" && w !== "be");
    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      // 単語境界または活用形（get->getting, live->living, come->comes 等）も拾う
      const stem = w.length >= 4 ? w.replace(/(e|s|ed|ing)$/, "") : w;
      const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`\\b${escaped}`, "i");
      const m = lowerText.match(re);
      if (m && typeof m.index === "number") return m.index;
    }
    return Number.MAX_SAFE_INTEGER;
  }

  function sortVocabByAppearance(vocabList, enText) {
    if (!Array.isArray(vocabList) || vocabList.length <= 1 || !enText) {
      return Array.isArray(vocabList) ? vocabList : [];
    }
    const lowerText = String(enText).toLowerCase();
    return vocabList
      .map((v, origIdx) => ({
        v,
        origIdx,
        posIdx: findVocabIndexInText(v && v.en, lowerText)
      }))
      .sort((a, b) => (a.posIdx !== b.posIdx ? a.posIdx - b.posIdx : a.origIdx - b.origIdx))
      .map((x) => x.v);
  }

  /* ==================== 描画：語彙・構文HTML ==================== */
  function buildStudyHtml(item) {
    const rawVocab = Array.isArray(item.vocab) ? item.vocab : [];
    const sortedVocab = sortVocabByAppearance(rawVocab, item.en);
    const hasVocab = sortedVocab.length > 0;
    const hasGrammar = Array.isArray(item.grammar) && item.grammar.length > 0;
    if (!hasVocab && !hasGrammar) return "";
    const spState = HG.Speech.getState();

    const vocabHtml = hasVocab
      ? `
        <div>
          <h4 class="study-section-title">単語・熟語</h4>
          <ul class="vocab-list">
            ${sortedVocab
              .map((v, idx) => {
                const vid = `vocab::${item.id}::${idx}`;
                const isPlaying = spState.playing && spState.quoteId === vid;
                return `
              <li class="vocab-item">
                <div class="vocab-head">
                  <span class="vocab-term-wrap">
                    <span class="vocab-term">${escapeHtml(v.en)}</span>
                    ${v.ipa ? `<span class="vocab-ipa">${escapeHtml(v.ipa)}</span>` : ""}
                    <button type="button" class="vocab-play-btn js-vocab-play-btn ${isPlaying ? "playing" : ""}" data-vid="${escapeHtml(vid)}" data-term="${escapeHtml(v.en)}" title="この単語・熟語を聴く" aria-label="この単語・熟語を聴く">${isPlaying ? (spState.loading ? "..." : "■") : "▶"}</button>
                    ${v.pos ? `<span class="vocab-pos">${escapeHtml(v.pos)}</span>` : ""}
                  </span>
                  <span class="vocab-ja">${escapeHtml(v.ja)}</span>
                </div>
                ${v.detail ? `<div class="vocab-detail">${escapeHtml(v.detail)}</div>` : ""}
              </li>`;
              })
              .join("")}
          </ul>
        </div>`
      : "";

    const grammarHtml = hasGrammar
      ? `
        <div>
          <h4 class="study-section-title">構文・文法</h4>
          <ul class="grammar-list">
            ${item.grammar
              .map(
                (g) => `
              <li class="grammar-item">
                <div class="grammar-pattern">${escapeHtml(g.pattern)}</div>
                ${g.detail ? `<div class="grammar-detail">${escapeHtml(g.detail)}</div>` : ""}
              </li>`
              )
              .join("")}
          </ul>
        </div>`
      : "";

    const summaryLabel = [
      hasVocab ? `単語・熟語 (${item.vocab.length})` : "",
      hasGrammar ? `構文・文法 (${item.grammar.length})` : ""
    ]
      .filter(Boolean)
      .join(" ／ ");

    const isOpen = state.expandAll || Boolean(state.openStudyIds[item.id]);
    return `
      <details class="study-details" ${isOpen ? "open" : ""}>
        <summary>${escapeHtml(summaryLabel)}</summary>
        <div class="study-body">
          ${vocabHtml}
          ${grammarHtml}
        </div>
      </details>`;
  }

  /* ==================== 描画：名言一覧 ==================== */
  function renderQuoteList() {
    const listEl = $("quoteList");
    const items = getFilteredQuotes();
    const prefs = HG.Speech.getPrefs();
    const spState = HG.Speech.getState();

    if (!items.length) {
      const hasSearch = Boolean(state.search.trim());
      listEl.innerHTML = `
        <div class="empty-state">
          該当する言葉が見つかりませんでした。<br />
          ${
            hasSearch
              ? `検索語「<strong>${escapeHtml(state.search.trim())}</strong>」で絞り込まれています。<br /><button class="btn btn-sm btn-seal" id="btnClearSearch" style="margin-top:10px;">検索を解除してすべて表示</button>`
              : "フィルターを変えるか、「＋追加」から新しい言葉を刻んでください。"
          }
        </div>`;
      const clearBtn = $("btnClearSearch");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          state.search = "";
          $("searchInput").value = "";
          renderQuoteList();
        });
      }
      return;
    }

    listEl.innerHTML = items
      .map((item) => {
        const isFav = state.favorites.includes(item.id);
        const refl = state.reflections[item.id] || "";
        const isEditingRefl = state.editingReflectionId === item.id;
        const isPlaying = spState.playing && spState.quoteId === item.id;

        const enBlock = item.en
          ? `
            <div class="quote-en-box">
              <p class="quote-en-text" data-qid="${escapeHtml(item.id)}">${renderSelectableEnglish(item.en, item.id)}</p>
              ${buildLookupBarHtml(item.id)}
              <div class="audio-controls">
                <button class="play-btn js-play-btn ${isPlaying ? "playing" : ""}" data-id="${escapeHtml(item.id)}">
                  ${isPlaying ? (spState.loading ? "準備中..." : "■ 停止") : `▶ 聴く (${prefs.rate}x)`}
                </button>
                <span style="font-size:11.5px; color:var(--ink-muted); font-family:var(--font-ja);">※ 単語タップ／なぞって解説追加</span>
              </div>
            </div>`
          : `
            <div class="quote-en-box" style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <span style="font-size:13px; color:var(--ink-muted);">口語英訳・解説がまだありません</span>
              <button class="btn btn-seal btn-sm js-ai-fill-card" data-id="${escapeHtml(item.id)}">✨ AIで口語英訳・解説を生成</button>
            </div>`;

        const reflBlock = isEditingRefl
          ? `
            <div class="reflection-box">
              <div class="reflection-header"><span>自分の感応メモ</span></div>
              <div class="reflection-editor">
                <textarea class="reflection-textarea js-refl-input" data-id="${escapeHtml(item.id)}" placeholder="この言葉に触れて感じたこと、実践したいこと…">${escapeHtml(refl)}</textarea>
                <div style="display:flex; gap:6px; justify-content:flex-end;">
                  <button class="btn btn-sm js-refl-cancel">閉じる</button>
                  <button class="btn btn-sm btn-seal js-refl-save" data-id="${escapeHtml(item.id)}">メモを保存</button>
                </div>
              </div>
            </div>`
          : refl
          ? `
            <div class="reflection-box">
              <div class="reflection-header">
                <span>自分の感応メモ</span>
                <button class="btn btn-sm btn-ghost js-refl-edit" data-id="${escapeHtml(item.id)}">編集</button>
              </div>
              <p class="reflection-text">${escapeHtml(refl)}</p>
            </div>`
          : "";

        return `
          <article class="quote-card ${isPlaying ? "is-playing" : ""}" data-id="${escapeHtml(item.id)}">
            <div class="quote-card-head">
              <div class="quote-badges">
                <span class="book-tag">${escapeHtml(item.book)}</span>
                <span class="author-name">${escapeHtml(item.author)}</span>
              </div>
              <div class="card-head-actions">
                <button class="fav-btn js-fav-btn ${isFav ? "active" : ""}" data-id="${escapeHtml(item.id)}" title="${isFav ? "座右銘から外す" : "★座右銘に登録"}" aria-label="座右銘">
                  ${isFav ? "★" : "☆"}
                </button>
              </div>
            </div>

            <p class="quote-ja">${escapeHtml(item.ja)}</p>
            ${enBlock}
            ${item.note ? `<p class="quote-note">${escapeHtml(item.note)}</p>` : ""}
            ${buildStudyHtml(item)}
            ${reflBlock}

            <div class="card-footer">
              <div class="card-footer-left">
                <button class="btn btn-sm js-mokusou-one" data-id="${escapeHtml(item.id)}">黙想</button>
                <button class="btn btn-sm js-refl-edit" data-id="${escapeHtml(item.id)}">${refl ? "感応メモ編集" : "＋感応メモ"}</button>
              </div>
              <div class="card-footer-right">
                <button class="btn btn-sm btn-ghost js-edit-quote" data-id="${escapeHtml(item.id)}">編集</button>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderAll() {
    renderFilterChips();
    renderQuoteList();
    renderSpeechControls();
    if (state.mokusouOpen) renderMokusou();
  }

  /* ==================== 黙想モード ==================== */
  function getCurrentMokusouQuote() {
    const all = getAllQuotes();
    const id = state.mokusouListIds[state.mokusouIndex];
    return all.find((x) => x.id === id) || all[0] || null;
  }

  function openMokusou(startQuoteId) {
    const list = getFilteredQuotes();
    const base = list.length ? list : getAllQuotes();
    state.mokusouListIds = base.map((x) => x.id);
    if (startQuoteId) {
      const idx = state.mokusouListIds.indexOf(startQuoteId);
      if (idx >= 0) {
        state.mokusouIndex = idx;
      } else {
        state.mokusouListIds.unshift(startQuoteId);
        state.mokusouIndex = 0;
      }
    } else {
      state.mokusouIndex = 0;
    }
    state.mokusouShowDetail = false;
    state.mokusouOpen = true;
    $("mokusouOverlay").classList.add("open");
    document.body.style.overflow = "hidden";
    renderMokusou();
    renderSpeechControls();
  }

  function closeMokusou() {
    state.mokusouOpen = false;
    $("mokusouOverlay").classList.remove("open");
    document.body.style.overflow = "";
  }

  function renderMokusou() {
    const q = getCurrentMokusouQuote();
    if (!q) return;
    const total = state.mokusouListIds.length;
    $("mokusouCounter").textContent = `黙想　${state.mokusouIndex + 1} / ${total}`;

    const isFav = state.favorites.includes(q.id);
    $("btnMokusouFav").textContent = isFav ? "★ 座右銘" : "☆ 座右銘";
    $("btnMokusouToggleDetail").textContent = state.mokusouShowDetail ? "英訳・解説を隠す" : "英訳・解説を開く";

    const refl = state.reflections[q.id] || "";
    const detailHtml = state.mokusouShowDetail
      ? `
        <div class="mokusou-reveal">
          ${
            q.en
              ? `<div class="quote-en-box"><p class="quote-en-text" data-qid="${escapeHtml(q.id)}" style="margin:0;">${renderSelectableEnglish(q.en, q.id)}</p>${buildLookupBarHtml(q.id)}</div>`
              : ""
          }
          ${q.note ? `<p class="quote-note" style="margin:0;">${escapeHtml(q.note)}</p>` : ""}
          ${buildStudyHtml({ ...q })}
          <div class="reflection-box">
            <div class="reflection-header"><span>自分の感応メモ</span></div>
            <div class="reflection-editor">
              <textarea class="reflection-textarea" id="mokusouReflInput" placeholder="静かに向き合って浮かんだ言葉を残す…">${escapeHtml(refl)}</textarea>
              <div style="display:flex; justify-content:flex-end;">
                <button class="btn btn-sm btn-seal" id="btnMokusouSaveRefl">感応メモを保存</button>
              </div>
            </div>
          </div>
        </div>`
      : `
        <div style="color:var(--ink-muted); font-size:13px;">
          一呼吸おいて言葉を味わってから、「英訳・解説を開く」または「▶ 聴く」へ進んでください。
        </div>`;

    $("mokusouStage").innerHTML = `
      <div class="mokusou-meta">${escapeHtml(q.book)}　${escapeHtml(q.author)}</div>
      <p class="mokusou-ja">${escapeHtml(q.ja)}</p>
      ${detailHtml}
    `;

    const saveBtn = $("btnMokusouSaveRefl");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const val = ($("mokusouReflInput").value || "").trim();
        if (val) state.reflections[q.id] = val;
        else delete state.reflections[q.id];
        scheduleCloudSave();
        renderQuoteList();
        showToast("感応メモを保存しました");
      });
    }
  }

  /* ==================== 名言追加・編集モーダル ==================== */
  function formatVocabLines(vocab) {
    return (vocab || [])
      .map((v) => {
        const cols = [v.en || ""];
        if (v.ipa) cols.push(v.ipa);
        if (v.pos) cols.push(`[${v.pos}]`);
        cols.push(v.ja || "");
        if (v.detail) cols.push(v.detail);
        return cols.join(" | ");
      })
      .join("\n");
  }

  function formatGrammarLines(grammar) {
    return (grammar || [])
      .map((g) => [g.pattern || "", g.detail || ""].join(" | "))
      .join("\n");
  }

  function populateBookSelect(selectedBook) {
    const sel = $("qBookSelect");
    const books = getBookListForSelect();
    sel.innerHTML =
      books.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join("") +
      `<option value="__CUSTOM__">＋ 新しい著作名を入力…</option>`;

    const customInput = $("qBookCustom");
    if (selectedBook && books.includes(selectedBook)) {
      sel.value = selectedBook;
      customInput.style.display = "none";
      customInput.value = "";
    } else if (selectedBook) {
      sel.value = "__CUSTOM__";
      customInput.style.display = "block";
      customInput.value = selectedBook;
    } else {
      sel.value = books[0] || "『葉隠』";
      customInput.style.display = "none";
      customInput.value = "";
    }
  }

  function getSelectedBookValue() {
    const sel = $("qBookSelect").value;
    if (sel === "__CUSTOM__") {
      const raw = $("qBookCustom").value.trim();
      if (!raw) return "その他・先人の言葉";
      return raw.startsWith("『") ? raw : `『${raw}』`;
    }
    return sel;
  }

  function openQuoteModal(quoteId) {
    const delBtn = $("btnDeleteQuote");
    const details = $("manualFieldsDetails");
    const statusEl = $("aiGenStatus");
    const followupBox = $("aiFollowupBox");
    const followupInput = $("qAiFollowup");
    const followupStatus = $("aiFollowupStatus");
    statusEl.textContent = "日本語原文を入れるだけで、自然な口語英訳・背景解説・単語/熟語・構文/文法解説を自動で作成します。";
    followupInput.value = "";
    followupStatus.textContent = "いまある英訳・解説は残したまま、指定した単語や構文の解説だけを下に追記します。";

    if (quoteId) {
      const target = getAllQuotes().find((x) => x.id === quoteId);
      if (!target) return;
      $("quoteModalTitle").textContent = "名言を編集";
      $("qId").value = target.id;
      populateBookSelect(target.book);
      $("qAuthor").value = target.author || "";
      $("qJa").value = target.ja || "";
      $("qEn").value = target.en || "";
      $("qNote").value = target.note || "";
      $("qVocab").value = formatVocabLines(target.vocab);
      $("qGrammar").value = formatGrammarLines(target.grammar);
      details.open = true;
      followupBox.style.display = target.en ? "flex" : "none";

      const isCustomOnly = state.customLogos.some((x) => x.id === target.id) &&
        !HG.Quotes.DEFAULT_QUOTES.some((d) => d.id === target.id);
      delBtn.style.display = isCustomOnly ? "inline-flex" : "none";
    } else {
      $("quoteModalTitle").textContent = "名言を追加";
      $("qId").value = "";
      const defaultBook = state.prefs.lastBook || "『人生のロゴス』";
      populateBookSelect(defaultBook);
      $("qAuthor").value = HG.Quotes.BOOK_DEFAULT_AUTHORS[defaultBook] || `執行草舟${defaultBook}`;
      $("qJa").value = "";
      $("qEn").value = "";
      $("qNote").value = "";
      $("qVocab").value = "";
      $("qGrammar").value = "";
      details.open = false;
      followupBox.style.display = "none";
      delBtn.style.display = "none";
    }
    $("quoteModal").classList.add("open");
  }

  function parseVocabLines(raw) {
    return String(raw || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split("|").map((p) => p.trim());
        const en = parts[0] || "";
        let idx = 1;
        let ipa = "";
        let pos = "";
        if (idx < parts.length && /^\/.*\/$/.test(parts[idx])) {
          ipa = parts[idx];
          idx += 1;
        }
        if (idx < parts.length && /^\[.*\]$/.test(parts[idx])) {
          pos = parts[idx].slice(1, -1).trim();
          idx += 1;
        }
        return {
          en,
          ipa,
          pos,
          ja: parts[idx] || "",
          detail: parts.slice(idx + 1).join(" | ") || ""
        };
      })
      .filter((v) => v.en);
  }

  function parseGrammarLines(raw) {
    return String(raw || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split("|").map((p) => p.trim());
        return {
          pattern: parts[0] || "",
          detail: parts.slice(1).join(" | ") || ""
        };
      })
      .filter((g) => g.pattern);
  }

  function isKnownKeyFormat(key) {
    return key.startsWith("AIza") || key.startsWith("AQ.");
  }

  function updateApiKeyStatusText() {
    const el = $("apiKeyStatus");
    if (!el) return;
    const key = getGeminiApiKey();
    if (!key) {
      el.innerHTML = "未設定です。<code>AIza...</code> または <code>AQ...</code> のAPIキーを貼り付けて「保存」を押してください。";
      return;
    }
    const masked = key.length > 10 ? `${key.slice(0, 6)}...${key.slice(-4)}（${key.length}文字）` : `${key.length}文字`;
    if (isKnownKeyFormat(key)) {
      el.innerHTML = `✅ 保存済み：<code>${escapeHtml(masked)}</code>`;
    } else {
      el.innerHTML = `⚠️ 保存済みですが <code>AIza</code> / <code>AQ.</code> で始まっていません（<code>${escapeHtml(masked)}</code>）。`;
    }
  }

  function saveApiKeyFromInput(silent) {
    const input = $("geminiApiKeyInput");
    if (!input) return "";
    const key = input.value.replace(/\s+/g, "").trim();
    input.value = key;
    setGeminiApiKey(key);
    HG.Speech.setPrefs({ geminiApiKey: key });
    updateApiKeyStatusText();
    if (!silent) {
      if (!key) showToast("APIキーを消去しました");
      else showToast("APIキーを保存しました");
    }
    return key;
  }

  /* ==================== 音声・AI設定モーダル ==================== */
  function openSpeechModal() {
    const prefs = HG.Speech.getPrefs();
    $("geminiApiKeyInput").value = getGeminiApiKey();
    updateApiKeyStatusText();
    $("speechEngineSelect").value = prefs.engine || "device";
    $("aiVoiceSelect").value = prefs.aiVoice || "Kore";
    $("ttsEndpointInput").value = prefs.ttsEndpoint || HG.Cloud.DEFAULT_TTS_ENDPOINT;

    const voices = HG.Speech.getEnglishVoices();
    const sel = $("deviceVoiceSelect");
    const best = HG.Speech.pickBestVoice();
    sel.innerHTML = `<option value="">自動（おすすめ: ${escapeHtml(best ? best.name : "端末標準")}）</option>` +
      voices
        .map((v) => `<option value="${escapeHtml(v.name)}">${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`)
        .join("");
    sel.value = prefs.voiceName || "";

    toggleSpeechModalSections(prefs.engine);
    $("speechModal").classList.add("open");
  }

  function toggleSpeechModalSections(engine) {
    $("deviceVoiceSection").style.display = engine === "ai" ? "none" : "block";
    $("aiVoiceSection").style.display = engine === "ai" ? "block" : "none";
  }

  /* ==================== クラウド同期モーダル ==================== */
  function updateCloudUi(info) {
    const dot = $("syncDot");
    const label = $("cloudBtnLabel");
    const box = $("cloudStatusBox");
    const authForm = $("cloudAuthForm");
    const signedInBox = $("cloudSignedInActions");

    if (info.status === "signed_in" && info.user) {
      dot.className = "sync-dot online";
      label.textContent = "同期済";
      if (box) {
        const timeStr = info.lastSyncedAt ? info.lastSyncedAt.toLocaleTimeString("ja-JP") : "未同期";
        box.innerHTML = `ログイン中：<strong>${escapeHtml(info.user.email)}</strong><br />最終同期：${escapeHtml(timeStr)}（Morning Reader と <code>_customLogos</code> を共有中）`;
      }
      if (authForm) authForm.style.display = "none";
      if (signedInBox) signedInBox.style.display = "block";
    } else if (info.status === "syncing") {
      dot.className = "sync-dot syncing";
      label.textContent = "同期中";
    } else {
      dot.className = "sync-dot";
      label.textContent = info.status === "offline" ? "オフライン" : "同期";
      if (box) {
        box.innerHTML = "Morning Reader と同じアカウントでログインすると、追加名言（<code>_customLogos</code>）・★座右銘・感応メモが全端末で自動同期されます。チャット直送スクリプトにも対応しています。";
      }
      if (authForm) authForm.style.display = "block";
      if (signedInBox) signedInBox.style.display = "none";
    }
  }

  /* ==================== イベント登録 ==================== */
  function bindEvents() {
    // テーマ切替
    $("btnToggleTheme").addEventListener("click", () => {
      state.prefs.theme = state.prefs.theme === "sumi" ? "washi" : "sumi";
      applyTheme();
      scheduleCloudSave();
    });

    // 黙想モード
    $("btnOpenMokusou").addEventListener("click", () => openMokusou());
    $("btnMokusouClose").addEventListener("click", closeMokusou);
    $("btnMokusouPrev").addEventListener("click", () => {
      HG.Speech.stop();
      const total = state.mokusouListIds.length;
      state.mokusouIndex = (state.mokusouIndex - 1 + total) % total;
      state.mokusouShowDetail = false;
      renderMokusou();
      renderSpeechControls();
    });
    $("btnMokusouNext").addEventListener("click", () => {
      HG.Speech.stop();
      const total = state.mokusouListIds.length;
      state.mokusouIndex = (state.mokusouIndex + 1) % total;
      state.mokusouShowDetail = false;
      renderMokusou();
      renderSpeechControls();
    });
    $("btnMokusouToggleDetail").addEventListener("click", () => {
      state.mokusouShowDetail = !state.mokusouShowDetail;
      renderMokusou();
    });
    $("btnMokusouPlay").addEventListener("click", () => {
      const q = getCurrentMokusouQuote();
      if (q) HG.Speech.play(q.id, q.en);
    });
    $("btnMokusouFav").addEventListener("click", () => {
      const q = getCurrentMokusouQuote();
      if (!q) return;
      toggleFavorite(q.id);
      renderMokusou();
    });
    $("mokusouStage").addEventListener("click", (e) => {
      if (handleLookupClick(e)) return;
      const vocabPlayBtn = e.target.closest(".js-vocab-play-btn");
      if (vocabPlayBtn) {
        const vid = vocabPlayBtn.dataset.vid;
        const spoken = cleanVocabForSpeech(vocabPlayBtn.dataset.term);
        if (spoken) HG.Speech.play(vid, spoken);
      }
    });

    // 検索・一括開閉（ブラウザのパスワード自動入力が検索欄にメアドを入れるのを防止）
    const searchEl = $("searchInput");
    searchEl.value = "";
    const unlockSearch = () => {
      if (searchEl.hasAttribute("readonly")) {
        searchEl.removeAttribute("readonly");
      }
    };
    searchEl.addEventListener("pointerdown", unlockSearch);
    searchEl.addEventListener("focus", unlockSearch);
    searchEl.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderQuoteList();
    });
    $("btnExpandAll").addEventListener("click", () => {
      state.expandAll = !state.expandAll;
      $("btnExpandAll").textContent = state.expandAll ? "解説を閉じる" : "解説を全開";
      renderQuoteList();
    });

    // 著作フィルター（選んだ本に検索ヒットが無い場合は自動で検索語をクリアして表示）
    $("filterChips").addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      state.filterBook = chip.dataset.book;
      if (state.search.trim() && getFilteredQuotes().length === 0) {
        state.search = "";
        $("searchInput").value = "";
      }
      renderFilterChips();
      renderQuoteList();
    });

    // 音声速度・リピート・停止
    $("rateGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".rate-btn");
      if (!btn) return;
      const rate = Number(btn.dataset.rate);
      state.prefs.rate = rate;
      HG.Speech.setPrefs({ rate });
      scheduleCloudSave();
    });

    $("btnToggleRepeat").addEventListener("click", () => {
      state.prefs.repeat = !state.prefs.repeat;
      HG.Speech.setPrefs({ repeat: state.prefs.repeat });
      scheduleCloudSave();
    });

    $("btnGlobalStop").addEventListener("click", () => HG.Speech.stop());
    $("btnBarStop").addEventListener("click", () => HG.Speech.stop());

    // 英文のドラッグ／長押し選択（複数語の熟語もまとめて選択可能）
    function handleRangeSelection() {
      const sel = global.getSelection ? global.getSelection() : null;
      if (!sel || sel.isCollapsed) return;
      const text = sel.toString().replace(/\s+/g, " ").trim();
      if (!text || text.length > 80 || !/[A-Za-z]/.test(text)) return;
      const anchorNode = sel.anchorNode;
      const el = anchorNode && (anchorNode.nodeType === 1 ? anchorNode : anchorNode.parentElement);
      const enBox = el && el.closest ? el.closest(".quote-en-text") : null;
      if (!enBox || !enBox.dataset.qid) return;
      const qid = enBox.dataset.qid;
      if (state.selectedLookup && state.selectedLookup.quoteId === qid && state.selectedLookup.term === text) {
        return;
      }
      state.selectedLookup = { quoteId: qid, term: text };
      if (state.mokusouOpen) renderMokusou();
      else renderQuoteList();
    }

    document.addEventListener("mouseup", () => setTimeout(handleRangeSelection, 10));
    document.addEventListener("touchend", () => setTimeout(handleRangeSelection, 80));

    function handleLookupClick(e) {
      const lookupPlay = e.target.closest(".js-lookup-play");
      if (lookupPlay) {
        const spoken = cleanVocabForSpeech(lookupPlay.dataset.term);
        if (spoken) HG.Speech.play(`lookup::${spoken}`, spoken);
        return true;
      }
      const lookupAdd = e.target.closest(".js-lookup-add");
      if (lookupAdd) {
        addSelectedWordToVocab(lookupAdd.dataset.qid, lookupAdd.dataset.term, lookupAdd);
        return true;
      }
      if (e.target.closest(".js-lookup-close")) {
        state.selectedLookup = null;
        if (state.mokusouOpen) renderMokusou();
        else renderQuoteList();
        return true;
      }
      const wordEl = e.target.closest(".en-word");
      if (wordEl) {
        // 複数語をドラッグ選択中ならワンタップ処理は行わず範囲選択に任せる
        const sel = global.getSelection ? global.getSelection() : null;
        if (sel && !sel.isCollapsed && sel.toString().trim().includes(" ")) {
          return true;
        }
        const qid = wordEl.dataset.qid;
        const word = wordEl.dataset.word;
        if (state.selectedLookup && state.selectedLookup.quoteId === qid && state.selectedLookup.term === word) {
          state.selectedLookup = null;
        } else {
          state.selectedLookup = { quoteId: qid, term: word };
        }
        if (state.mokusouOpen) renderMokusou();
        else renderQuoteList();
        return true;
      }
      return false;
    }

    // 名言一覧の委譲イベント
    $("quoteList").addEventListener("click", (e) => {
      if (handleLookupClick(e)) return;

      const vocabPlayBtn = e.target.closest(".js-vocab-play-btn");
      if (vocabPlayBtn) {
        const vid = vocabPlayBtn.dataset.vid;
        const spoken = cleanVocabForSpeech(vocabPlayBtn.dataset.term);
        if (spoken) HG.Speech.play(vid, spoken);
        return;
      }

      const playBtn = e.target.closest(".js-play-btn");
      if (playBtn) {
        const q = getAllQuotes().find((x) => x.id === playBtn.dataset.id);
        if (q) HG.Speech.play(q.id, q.en);
        return;
      }

      const favBtn = e.target.closest(".js-fav-btn");
      if (favBtn) {
        toggleFavorite(favBtn.dataset.id);
        return;
      }

      const mokBtn = e.target.closest(".js-mokusou-one");
      if (mokBtn) {
        openMokusou(mokBtn.dataset.id);
        return;
      }

      const aiFillBtn = e.target.closest(".js-ai-fill-card");
      if (aiFillBtn) {
        const id = aiFillBtn.dataset.id;
        const target = getAllQuotes().find((x) => x.id === id);
        if (!target) return;
        if (!getGeminiApiKey()) {
          showToast("先に右上の「音声・AI」で Google AI Studio のAPIキーを設定してください");
          openSpeechModal();
          return;
        }
        aiFillBtn.disabled = true;
        aiFillBtn.textContent = "生成中...";
        generateStudyWithAi(target.book, target.author, target.ja)
          .then((res) => {
            const updated = {
              id: target.id,
              book: target.book,
              author: target.author,
              ja: target.ja,
              en: res.en || "",
              note: res.note || target.note || "",
              vocab: Array.isArray(res.vocab) ? res.vocab : [],
              grammar: Array.isArray(res.grammar) ? res.grammar : []
            };
            const idx = state.customLogos.findIndex((x) => x.id === id);
            if (idx >= 0) state.customLogos[idx] = updated;
            else state.customLogos.unshift(updated);
            scheduleCloudSave();
            renderAll();
            showToast("✨ 口語英訳・単語・文法解説を生成しました");
          })
          .catch((err) => {
            aiFillBtn.disabled = false;
            aiFillBtn.textContent = "✨ AIで口語英訳・解説を生成";
            showToast("生成に失敗しました: " + (err.message || err));
          });
        return;
      }

      const editBtn = e.target.closest(".js-edit-quote");
      if (editBtn) {
        openQuoteModal(editBtn.dataset.id);
        return;
      }

      const reflEditBtn = e.target.closest(".js-refl-edit");
      if (reflEditBtn) {
        state.editingReflectionId = reflEditBtn.dataset.id;
        renderQuoteList();
        const ta = document.querySelector(`.js-refl-input[data-id="${CSS.escape(reflEditBtn.dataset.id)}"]`);
        if (ta) ta.focus();
        return;
      }

      if (e.target.closest(".js-refl-cancel")) {
        state.editingReflectionId = null;
        renderQuoteList();
        return;
      }

      const reflSaveBtn = e.target.closest(".js-refl-save");
      if (reflSaveBtn) {
        const id = reflSaveBtn.dataset.id;
        const ta = document.querySelector(`.js-refl-input[data-id="${CSS.escape(id)}"]`);
        const val = ta ? ta.value.trim() : "";
        if (val) state.reflections[id] = val;
        else delete state.reflections[id];
        state.editingReflectionId = null;
        scheduleCloudSave();
        renderQuoteList();
        showToast("感応メモを保存しました");
      }
    });

    // 名言追加・編集：著作選択連動（選んだ本を記憶）
    $("qBookSelect").addEventListener("change", (e) => {
      const val = e.target.value;
      const customInput = $("qBookCustom");
      if (val === "__CUSTOM__") {
        customInput.style.display = "block";
        customInput.focus();
      } else {
        customInput.style.display = "none";
        state.prefs.lastBook = val;
        saveLocal();
        if (!$("qId").value) {
          $("qAuthor").value = HG.Quotes.BOOK_DEFAULT_AUTHORS[val] || `執行草舟${val}`;
        }
      }
    });

    // 日本語原文の音声入力（Web Speech API: Mac Chrome / Android Chrome / iPhone Safari）
    let recognition = null;
    let voiceListening = false;
    let voiceBaseText = "";

    function stopVoiceInput() {
      voiceListening = false;
      if (recognition) {
        try {
          recognition.onend = null;
          recognition.stop();
        } catch (_) {}
        recognition = null;
      }
      const btn = $("btnVoiceInput");
      const hint = $("voiceInputHint");
      if (btn) {
        btn.classList.remove("btn-seal");
        btn.textContent = "🎙 音声入力";
      }
      if (hint) {
        hint.style.display = "none";
        hint.textContent = "";
      }
    }

    $("btnVoiceInput").addEventListener("click", () => {
      if (voiceListening) {
        stopVoiceInput();
        return;
      }
      const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
      if (!SpeechRec) {
        showToast("このブラウザでは音声入力ボタン非対応です。キーボードのマイク機能をお使いください");
        return;
      }

      const jaEl = $("qJa");
      voiceBaseText = jaEl.value.trim();
      const rec = new SpeechRec();
      rec.lang = "ja-JP";
      rec.continuous = true;
      rec.interimResults = true;
      recognition = rec;
      voiceListening = true;

      const btn = $("btnVoiceInput");
      const hint = $("voiceInputHint");
      btn.classList.add("btn-seal");
      btn.textContent = "■ 音声入力を停止";
      hint.style.display = "block";
      hint.textContent = "🎙 聞き取り中… そのまま日本語で話してください（終わったら「■ 音声入力を停止」）";

      let finalTranscript = "";
      rec.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += piece;
          } else {
            interim += piece;
          }
        }
        const prefix = voiceBaseText ? `${voiceBaseText}\n` : "";
        jaEl.value = prefix + finalTranscript + interim;
      };

      rec.onerror = (ev) => {
        if (ev && ev.error === "not-allowed") {
          showToast("マイクの使用が許可されていません。ブラウザのマイク権限を許可してください");
        } else if (ev && ev.error !== "aborted" && ev.error !== "no-speech") {
          showToast("音声入力エラー: " + ev.error);
        }
        stopVoiceInput();
      };

      rec.onend = () => {
        if (voiceListening) {
          stopVoiceInput();
        }
      };

      try {
        rec.start();
      } catch (err) {
        showToast("音声入力を開始できませんでした");
        stopVoiceInput();
      }
    });

    // AIで口語英訳・単語・文法解説を自動生成
    $("btnAiGenerate").addEventListener("click", async () => {
      const ja = $("qJa").value.trim();
      if (!ja) {
        showToast("先に日本語（原文）を入力してください");
        $("qJa").focus();
        return;
      }
      const book = getSelectedBookValue();
      state.prefs.lastBook = book;
      stopVoiceInput();
      const author = $("qAuthor").value.trim() || HG.Quotes.BOOK_DEFAULT_AUTHORS[book] || `執行草舟${book}`;
      const btn = $("btnAiGenerate");
      const statusEl = $("aiGenStatus");

      btn.disabled = true;
      btn.textContent = "生成中...";
      statusEl.textContent = "口語英訳と単語・熟語・構文解説を作成しています...";

      try {
        const res = await generateStudyWithAi(book, author, ja);
        $("qEn").value = res.en || "";
        $("qNote").value = res.note || "";
        $("qVocab").value = formatVocabLines(res.vocab);
        $("qGrammar").value = formatGrammarLines(res.grammar);
        $("manualFieldsDetails").open = true;
        $("aiFollowupBox").style.display = "flex";
        statusEl.textContent = "✨ 口語英訳・単語・文法解説を生成しました！内容を確認して「保存する」を押してください。";
        showToast("口語英訳と解説を生成しました");
      } catch (err) {
        if (err && err.message === "NO_API_KEY") {
          statusEl.textContent = "Google AI Studio の APIキーが未設定です。右上の「音声・AI」から1度だけ設定してください。";
          showToast("先に「音声・AI」でAPIキーを設定してください");
          openSpeechModal();
        } else {
          statusEl.textContent = "生成に失敗しました: " + (err.message || err);
          showToast("AI生成に失敗しました");
        }
      } finally {
        btn.disabled = false;
        btn.textContent = "✨ AIで自動生成";
      }
    });

    // 編集画面から「この単語・部分も解説してほしい」をAIに追加依頼
    $("btnAiFollowup").addEventListener("click", async () => {
      const reqText = $("qAiFollowup").value.trim();
      const ja = $("qJa").value.trim();
      const en = $("qEn").value.trim();
      if (!reqText) {
        showToast("解説してほしい単語や部分を入力してください");
        $("qAiFollowup").focus();
        return;
      }
      if (!en) {
        showToast("先に口語英訳を作成してください");
        return;
      }

      const btn = $("btnAiFollowup");
      const statusEl = $("aiFollowupStatus");
      btn.disabled = true;
      btn.textContent = "作成中...";
      statusEl.textContent = `「${reqText}」の解説を作成しています...`;

      try {
        const res = await generateFollowupWithAi({
          ja,
          en,
          existingVocab: $("qVocab").value.trim(),
          existingGrammar: $("qGrammar").value.trim(),
          request: reqText
        });

        const addedVocab = formatVocabLines(res.add_vocab);
        const addedGrammar = formatGrammarLines(res.add_grammar);

        if (addedVocab) {
          const curV = $("qVocab").value.trim();
          $("qVocab").value = curV ? `${curV}\n${addedVocab}` : addedVocab;
        }
        if (addedGrammar) {
          const curG = $("qGrammar").value.trim();
          $("qGrammar").value = curG ? `${curG}\n${addedGrammar}` : addedGrammar;
        }

        const totalAdded = res.add_vocab.length + res.add_grammar.length;
        $("manualFieldsDetails").open = true;
        $("qAiFollowup").value = "";
        statusEl.textContent = totalAdded > 0
          ? `✨ ${totalAdded}件の解説を追記しました！内容を確認して「保存する」を押してください。`
          : "追記する項目が見つかりませんでした。別の聞き方でお試しください。";
        showToast(totalAdded > 0 ? `${totalAdded}件の解説を追記しました` : "解説を追加できませんでした");
      } catch (err) {
        if (err && err.message === "NO_API_KEY") {
          statusEl.textContent = "先に右上の「音声・AI」でAPIキーを設定してください。";
          openSpeechModal();
        } else {
          statusEl.textContent = "追加解説の生成に失敗しました: " + (err.message || err);
          showToast("追加解説の生成に失敗しました");
        }
      } finally {
        btn.disabled = false;
        btn.textContent = "✨ 追記する";
      }
    });

    // 名言追加・編集フォーム保存（英訳が空かつAPIキー設定済みなら自動生成してから保存）
    $("btnOpenAdd").addEventListener("click", () => openQuoteModal(null));
    $("quoteForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = $("qId").value.trim() || `custom-logos-${Date.now()}`;
      const ja = $("qJa").value.trim();
      if (!ja) {
        showToast("日本語（原文）を入力してください");
        return;
      }
      const book = getSelectedBookValue();
      state.prefs.lastBook = book;
      stopVoiceInput();
      const author = $("qAuthor").value.trim() || HG.Quotes.BOOK_DEFAULT_AUTHORS[book] || `執行草舟${book}`;

      let en = $("qEn").value.trim();
      let note = $("qNote").value.trim();
      let vocab = parseVocabLines($("qVocab").value);
      let grammar = parseGrammarLines($("qGrammar").value);

      if (!en && getGeminiApiKey()) {
        const submitBtn = $("quoteForm").querySelector('button[type="submit"]');
        const statusEl = $("aiGenStatus");
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "AI生成して保存中...";
        }
        statusEl.textContent = "口語英訳・単語・文法解説を自動生成しています...";
        try {
          const res = await generateStudyWithAi(book, author, ja);
          en = res.en || "";
          note = note || res.note || "";
          vocab = Array.isArray(res.vocab) ? res.vocab : [];
          grammar = Array.isArray(res.grammar) ? res.grammar : [];
        } catch (err) {
          showToast("AI生成に失敗したため日本語のみで保存しました: " + (err.message || err));
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "保存する";
          }
        }
      }

      const item = {
        id,
        book,
        author,
        ja,
        en,
        note,
        vocab: sortVocabByAppearance(vocab, en),
        grammar
      };

      const idx = state.customLogos.findIndex((x) => x.id === id);
      if (idx >= 0) {
        state.customLogos[idx] = item;
      } else {
        state.customLogos.unshift(item);
      }

      $("quoteModal").classList.remove("open");
      scheduleCloudSave();
      renderAll();
      showToast(en ? "口語英訳・解説つきで保存しました" : "保存しました（APIキー設定後にカードからAI生成できます）");
    });

    $("btnDeleteQuote").addEventListener("click", () => {
      const id = $("qId").value.trim();
      if (!id) return;
      if (!global.confirm("この追加名言を削除しますか？")) return;
      state.customLogos = state.customLogos.filter((x) => x.id !== id);
      state.favorites = state.favorites.filter((fid) => fid !== id);
      delete state.reflections[id];
      $("quoteModal").classList.remove("open");
      scheduleCloudSave();
      renderAll();
      showToast("名言を削除しました");
    });

    // 音声・AI設定モーダル
    $("btnOpenSpeech").addEventListener("click", openSpeechModal);
    $("geminiApiKeyInput").addEventListener("input", () => saveApiKeyFromInput(true));
    $("btnSaveApiKey").addEventListener("click", () => saveApiKeyFromInput(false));
    $("btnTestApiKey").addEventListener("click", async () => {
      const key = saveApiKeyFromInput(true);
      const statusEl = $("apiKeyStatus");
      if (!key) {
        showToast("先にAPIキーを貼り付けてください");
        return;
      }
      const btn = $("btnTestApiKey");
      btn.disabled = true;
      btn.textContent = "接続確認中...";
      try {
        await callGeminiText(key, {
          contents: [{ role: "user", parts: [{ text: "Say OK" }] }]
        });
        statusEl.innerHTML = "✅ <strong>接続テスト成功！</strong> 口語英訳・文法解説がそのまま使えます。";
        showToast("APIキーの接続確認OK！");
      } catch (err) {
        statusEl.innerHTML = `❌ <strong>接続エラー</strong>：${escapeHtml(err.message || err)}`;
        showToast("接続テスト失敗");
      } finally {
        btn.disabled = false;
        btn.textContent = "APIキーの接続テスト";
      }
    });
    $("speechEngineSelect").addEventListener("change", (e) => {
      state.prefs.engine = e.target.value;
      toggleSpeechModalSections(state.prefs.engine);
      HG.Speech.setPrefs({ engine: state.prefs.engine });
      scheduleCloudSave();
    });
    $("deviceVoiceSelect").addEventListener("change", (e) => {
      state.prefs.voiceName = e.target.value;
      HG.Speech.setPrefs({ voiceName: state.prefs.voiceName });
      scheduleCloudSave();
    });
    $("aiVoiceSelect").addEventListener("change", (e) => {
      state.prefs.aiVoice = e.target.value;
      HG.Speech.setPrefs({ aiVoice: state.prefs.aiVoice });
      scheduleCloudSave();
    });
    $("ttsEndpointInput").addEventListener("change", (e) => {
      state.prefs.ttsEndpoint = e.target.value.trim();
      HG.Speech.setPrefs({ ttsEndpoint: state.prefs.ttsEndpoint });
      scheduleCloudSave();
    });
    $("btnClearAiCache").addEventListener("click", async () => {
      await HG.Speech.clearAiCache();
      showToast("AI音声の端末キャッシュを消去しました");
    });
    $("btnTestVoice").addEventListener("click", () => {
      HG.Speech.play(
        "__test__",
        "We have to set sail—we don't have to stay alive."
      );
    });

    // クラウド同期モーダル
    $("btnOpenCloud").addEventListener("click", () => {
      $("cloudModal").classList.add("open");
    });
    $("cloudAuthForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = $("authEmail").value.trim();
      const password = $("authPassword").value;
      try {
        await HG.Cloud.signIn(email, password);
        showToast("ログインしました。同期しています...");
        await pullFromCloud(false);
        $("cloudModal").classList.remove("open");
      } catch (err) {
        showToast("ログイン失敗: " + (err.message || err));
      }
    });
    $("btnSyncNow").addEventListener("click", async () => {
      await pullFromCloud(false);
      await HG.Cloud.save(state.customLogos, {
        favorites: state.favorites,
        reflections: state.reflections,
        prefs: state.prefs
      }).catch(() => {});
    });
    $("btnSignOut").addEventListener("click", async () => {
      try {
        await HG.Cloud.signOut();
        showToast("ログアウトしました");
      } catch (err) {
        showToast("ログアウト失敗: " + (err.message || err));
      }
    });

    // モーダル閉じる
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.closeModal;
        if (id === "quoteModal") stopVoiceInput();
        if (id && $(id)) $(id).classList.remove("open");
      });
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          if (backdrop.id === "quoteModal") stopVoiceInput();
          backdrop.classList.remove("open");
        }
      });
    });

    // キーボードショートカット
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
        if (state.mokusouOpen) closeMokusou();
        return;
      }
      if (!state.mokusouOpen) return;
      if (e.target && (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT")) return;
      if (e.key === "ArrowLeft") $("btnMokusouPrev").click();
      else if (e.key === "ArrowRight") $("btnMokusouNext").click();
      else if (e.key === " ") {
        e.preventDefault();
        $("btnMokusouPlay").click();
      }
    });
  }

  function toggleFavorite(id) {
    const idx = state.favorites.indexOf(id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast("座右銘から外しました");
    } else {
      state.favorites.push(id);
      showToast("★ 座右銘に登録しました");
    }
    scheduleCloudSave();
    renderFilterChips();
    renderQuoteList();
  }

  /* ==================== 起動 ==================== */
  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.protocol !== "http:") return;
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("SW register failed:", err);
    });
  }

  function boot() {
    loadLocal();
    applyTheme();

    HG.Speech.init({
      prefs: { ...state.prefs, geminiApiKey: getGeminiApiKey() },
      onStateChange: () => renderSpeechControls(),
      onNotice: (msg) => showToast(msg)
    });

    bindEvents();
    renderAll();

    HG.Cloud.init((info) => {
      updateCloudUi(info);
      if (info.status === "signed_in" && !initialPullDone) {
        initialPullDone = true;
        pullFromCloud(true);
      }
    });

    registerServiceWorker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
