/* =========================================================
   js/app.js — 葉隠（HAGAKURE）メインアプリケーション
   - 著作別フィルター / 検索 / ★座右銘 / 今日の一語
   - 黙想モード（1語ずつ集中・キーボード操作対応）
   - 感応メモ追記 / アプリからの名言追加・編集
   - Supabase クラウド同期（_customLogos 共有）＋ localStorage 永続化
   ========================================================= */
(function (global) {
  const HG = (global.Hagakure = global.Hagakure || {});
  const LOCAL_KEY = "hagakure_state_v1";

  const state = {
    customLogos: [],      // user_settings.settings._customLogos と共有
    favorites: [],        // ★座右銘 quoteId[]
    reflections: {},      // { [quoteId]: string }
    prefs: {
      theme: "washi",     // washi | sumi
      rate: 0.7,
      repeat: false,
      engine: "device",   // device | ai
      voiceName: "",
      aiVoice: "Kore",
      ttsEndpoint: ""
    },
    filterBook: "ALL",    // ALL | FAV | 著作名
    search: "",
    expandAll: false,
    todayIndexOffset: 0,
    editingReflectionId: null,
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
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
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

  function getTodayQuote() {
    const all = getAllQuotes();
    if (!all.length) return null;
    const now = new Date();
    const daySeed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    const idx = (daySeed + state.todayIndexOffset) % all.length;
    return all[(idx + all.length) % all.length];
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

      // _customLogos はクラウド側を優先しつつ、ローカルにしかない新規分もマージ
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
        HG.Speech.setPrefs(state.prefs);
      }

      saveLocal();
      renderAll();
      if (!silent) showToast("クラウドと同期しました");
    } catch (err) {
      console.warn("Cloud pull error:", err);
      if (!silent) showToast("同期に失敗しました: " + (err.message || err));
    }
  }

  /* ==================== テーマ・音声UI反映 ==================== */
  function applyTheme() {
    const theme = state.prefs.theme === "sumi" ? "sumi" : "washi";
    document.documentElement.setAttribute("data-theme", theme);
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

    // 今日の一語ボタン
    const today = getTodayQuote();
    const todayBtn = $("btnTodayPlay");
    if (todayBtn && today) {
      const isPlayingToday = spState.playing && spState.quoteId === today.id;
      todayBtn.textContent = isPlayingToday ? "■ 停止" : `▶ 聴く (${prefs.rate}x)`;
    }

    // カードの再生状態反映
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

    // 黙想モードの再生ボタン
    if (state.mokusouOpen) {
      const cur = getCurrentMokusouQuote();
      const mBtn = $("btnMokusouPlay");
      if (mBtn && cur) {
        const isPlaying = spState.playing && spState.quoteId === cur.id;
        mBtn.textContent = isPlaying ? "■ 停止" : `▶ 聴く (${prefs.rate}x)`;
      }
    }
  }

  /* ==================== 描画：今日の一語 ==================== */
  function renderToday() {
    const q = getTodayQuote();
    const card = $("todayCard");
    if (!q || !card) return;
    $("todayJa").textContent = q.ja;
    $("todayMeta").textContent = `${q.book}　${q.author}`;
    const enEl = $("todayEn");
    if (q.en) {
      enEl.style.display = "block";
      enEl.textContent = q.en;
    } else {
      enEl.style.display = "none";
    }
    const playBtn = $("btnTodayPlay");
    if (playBtn) playBtn.style.display = q.en ? "inline-flex" : "none";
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

  /* ==================== 描画：語彙・構文HTML ==================== */
  function buildStudyHtml(item) {
    const hasVocab = Array.isArray(item.vocab) && item.vocab.length > 0;
    const hasGrammar = Array.isArray(item.grammar) && item.grammar.length > 0;
    if (!hasVocab && !hasGrammar) return "";

    const vocabHtml = hasVocab
      ? `
        <div>
          <h4 class="study-section-title">単語・熟語</h4>
          <ul class="vocab-list">
            ${item.vocab
              .map(
                (v) => `
              <li class="vocab-item">
                <div class="vocab-head">
                  <span class="vocab-term">${escapeHtml(v.en)}</span>
                  <span class="vocab-ja">${escapeHtml(v.ja)}</span>
                </div>
                ${v.detail ? `<div class="vocab-detail">${escapeHtml(v.detail)}</div>` : ""}
              </li>`
              )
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

    return `
      <details class="study-details" ${state.expandAll ? "open" : ""}>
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
      listEl.innerHTML = `
        <div class="empty-state">
          該当する言葉が見つかりませんでした。<br />
          フィルターや検索語を変えるか、「＋追加」から新しい言葉を刻んでください。
        </div>`;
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
              <p class="quote-en-text">${escapeHtml(item.en)}</p>
              <div class="audio-controls">
                <button class="play-btn js-play-btn ${isPlaying ? "playing" : ""}" data-id="${escapeHtml(item.id)}">
                  ${isPlaying ? (spState.loading ? "準備中..." : "■ 停止") : `▶ 聴く (${prefs.rate}x)`}
                </button>
              </div>
            </div>`
          : "";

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
    renderToday();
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
    const favBtn = $("btnMokusouFav");
    favBtn.textContent = isFav ? "★ 座右銘" : "☆ 座右銘";

    const detailBtn = $("btnMokusouToggleDetail");
    detailBtn.textContent = state.mokusouShowDetail ? "英訳・解説を隠す" : "英訳・解説を開く";

    const refl = state.reflections[q.id] || "";
    const detailHtml = state.mokusouShowDetail
      ? `
        <div class="mokusou-reveal">
          ${q.en ? `<div class="quote-en-box"><p class="quote-en-text" style="margin:0;">${escapeHtml(q.en)}</p></div>` : ""}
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
  function openQuoteModal(quoteId) {
    const datalist = $("bookOptionsList");
    datalist.innerHTML = HG.Quotes.BOOK_OPTIONS.map((b) => `<option value="${escapeHtml(b)}"></option>`).join("");

    const delBtn = $("btnDeleteQuote");
    if (quoteId) {
      const target = getAllQuotes().find((x) => x.id === quoteId);
      if (!target) return;
      $("quoteModalTitle").textContent = "名言を編集";
      $("qId").value = target.id;
      $("qBook").value = target.book || "";
      $("qAuthor").value = target.author || "";
      $("qJa").value = target.ja || "";
      $("qEn").value = target.en || "";
      $("qNote").value = target.note || "";
      $("qVocab").value = (target.vocab || [])
        .map((v) => [v.en || "", v.ja || "", v.detail || ""].filter((s, i) => i < 2 || s).join(" | "))
        .join("\n");
      $("qGrammar").value = (target.grammar || [])
        .map((g) => [g.pattern || "", g.detail || ""].join(" | "))
        .join("\n");

      const isCustomOnly = state.customLogos.some((x) => x.id === target.id) &&
        !HG.Quotes.DEFAULT_QUOTES.some((d) => d.id === target.id);
      delBtn.style.display = isCustomOnly ? "inline-flex" : "none";
    } else {
      $("quoteModalTitle").textContent = "名言を追加";
      $("qId").value = "";
      $("qBook").value = "『葉隠』";
      $("qAuthor").value = "執行草舟";
      $("qJa").value = "";
      $("qEn").value = "";
      $("qNote").value = "";
      $("qVocab").value = "";
      $("qGrammar").value = "";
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
        return {
          en: parts[0] || "",
          ja: parts[1] || "",
          detail: parts.slice(2).join(" | ") || ""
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

  /* ==================== 音声設定モーダル ==================== */
  function openSpeechModal() {
    const prefs = HG.Speech.getPrefs();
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
    $("btnTodayMokusou").addEventListener("click", () => {
      const q = getTodayQuote();
      openMokusou(q ? q.id : null);
    });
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

    // 今日の一語
    $("btnTodayPlay").addEventListener("click", () => {
      const q = getTodayQuote();
      if (q) HG.Speech.play(q.id, q.en);
    });
    $("btnTodayShuffle").addEventListener("click", () => {
      state.todayIndexOffset += 1;
      renderToday();
      renderSpeechControls();
    });

    // 検索・一括開閉
    $("searchInput").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderQuoteList();
    });
    $("btnExpandAll").addEventListener("click", () => {
      state.expandAll = !state.expandAll;
      $("btnExpandAll").textContent = state.expandAll ? "解説を閉じる" : "解説を全開";
      renderQuoteList();
    });

    // 著作フィルター
    $("filterChips").addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      state.filterBook = chip.dataset.book;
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

    // 名言一覧の委譲イベント
    $("quoteList").addEventListener("click", (e) => {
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

    // 名言追加・編集
    $("btnOpenAdd").addEventListener("click", () => openQuoteModal(null));
    $("quoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = $("qId").value.trim() || `custom-logos-${Date.now()}`;
      const ja = $("qJa").value.trim();
      if (!ja) {
        showToast("日本語（原文）を入力してください");
        return;
      }
      const item = {
        id,
        book: $("qBook").value.trim() || HG.Quotes.inferBook({ author: $("qAuthor").value, note: $("qNote").value }),
        author: $("qAuthor").value.trim() || "執行草舟",
        ja,
        en: $("qEn").value.trim(),
        note: $("qNote").value.trim(),
        vocab: parseVocabLines($("qVocab").value),
        grammar: parseGrammarLines($("qGrammar").value)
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
      showToast(idx >= 0 ? "名言を更新しました" : "新しい名言を刻みました");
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

    // 音声設定モーダル
    $("btnOpenSpeech").addEventListener("click", openSpeechModal);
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
        if (id && $(id)) $(id).classList.remove("open");
      });
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
    });

    // キーボードショートカット（黙想モード・Esc）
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
      prefs: state.prefs,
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
