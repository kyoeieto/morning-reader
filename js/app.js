/* =========================================================
   js/app.js — アプリ本体のUI制御・自動再ページング・各種操作
   ========================================================= */
(function (global) {
  const { Storage, Parser, Highlights, Guide, Logos, Cloud } = global.MorningReader;

  // 折りたたみスマホ展開時(約650〜750px)でも自然に2カラムになるしきい値
  const TWO_COL_BREAKPOINT = 640;

  let state = Storage.load();
  let currentPage = 0;
  let totalPages = 1;
  let pageStride = 0;
  let activeCols = 1;
  let currentNoteFilter = "all";
  let selectedTextCache = "";
  let currentGuideSubtab = "qa";       // qa | logos | bilingual
  let currentStudyMode = "both";       // both | ja-only | en-only
  const SPEECH_RATE_STORAGE_KEY = "morning_reader_speech_rate_v1";
  let currentSpeechRate = (() => {
    try {
      const v = Number(localStorage.getItem(SPEECH_RATE_STORAGE_KEY));
      return v >= 0.5 && v <= 1.5 ? v : 0.7;
    } catch {
      return 0.7;
    }
  })();
  let currentSpeechRepeat = false;
  let currentGuideTag = "all";
  let currentLogosQuery = "";
  let currentBiFilter = "all";
  let currentBiQuery = "";

  const els = {
    navTabs: document.querySelectorAll(".nav-tab"),
    views: document.querySelectorAll(".view"),
    btnOpenDisplay: document.getElementById("btnOpenDisplay"),
    btnCloseDisplay: document.getElementById("btnCloseDisplay"),
    displayModal: document.getElementById("displayModal"),
    themeChoiceBtns: document.querySelectorAll("[data-theme-choice]"),
    serifChoiceBtns: document.querySelectorAll("[data-serif-choice]"),
    fontSizeValue: document.getElementById("fontSizeValue"),
    librarySidebar: document.getElementById("librarySidebar"),
    btnCloseSidebar: document.getElementById("btnCloseSidebar"),
    articleList: document.getElementById("articleList"),
    countArticles: document.getElementById("countArticles"),
    countNotes: document.getElementById("countNotes"),
    countHighlights: document.getElementById("countHighlights"),
    countTodos: document.getElementById("countTodos"),
    readerPaper: document.getElementById("readerPaper"),
    readerViewport: document.getElementById("readerViewport"),
    readerTrack: document.getElementById("readerTrack"),
    readerContent: document.getElementById("readerContent"),
    btnPrevPage: document.getElementById("btnPrevPage"),
    btnNextPage: document.getElementById("btnNextPage"),
    pageLabel: document.getElementById("pageLabel"),
    pageSlider: document.getElementById("pageSlider"),
    layoutIndicator: document.getElementById("layoutIndicator"),
    layoutButtons: document.querySelectorAll("[data-layout]"),
    btnFontDown: document.getElementById("btnFontDown"),
    btnFontUp: document.getElementById("btnFontUp"),
    selectionPopover: document.getElementById("selectionPopover"),
    btnSelectionHighlight: document.getElementById("btnSelectionHighlight"),
    btnSelectionNote: document.getElementById("btnSelectionNote"),
    importTitle: document.getElementById("importTitle"),
    importMarkdown: document.getElementById("importMarkdown"),
    btnSaveArticle: document.getElementById("btnSaveArticle"),
    btnLoadSampleMd: document.getElementById("btnLoadSampleMd"),
    btnClearImport: document.getElementById("btnClearImport"),
    noteTerm: document.getElementById("noteTerm"),
    noteCategory: document.getElementById("noteCategory"),
    noteMeaning: document.getElementById("noteMeaning"),
    btnAddNote: document.getElementById("btnAddNote"),
    noteFilterBtns: document.querySelectorAll("#noteFilterGroup [data-filter]"),
    notesGrid: document.getElementById("notesGrid"),
    todoTitle: document.getElementById("todoTitle"),
    todoDue: document.getElementById("todoDue"),
    todoTime: document.getElementById("todoTime"),
    btnAddTodo: document.getElementById("btnAddTodo"),
    btnEnableNotif: document.getElementById("btnEnableNotif"),
    btnTestNotif: document.getElementById("btnTestNotif"),
    todoList: document.getElementById("todoList"),
    reminderBanner: document.getElementById("reminderBanner"),
    reminderBannerMsg: document.getElementById("reminderBannerMsg"),
    btnReminderDone: document.getElementById("btnReminderDone"),
    btnReminderSnooze: document.getElementById("btnReminderSnooze"),
    btnReminderDismiss: document.getElementById("btnReminderDismiss"),
    editNoteModal: document.getElementById("editNoteModal"),
    btnCloseEditNote: document.getElementById("btnCloseEditNote"),
    btnCancelEditNote: document.getElementById("btnCancelEditNote"),
    btnSaveEditNote: document.getElementById("btnSaveEditNote"),
    editNoteTerm: document.getElementById("editNoteTerm"),
    editNoteCategory: document.getElementById("editNoteCategory"),
    editNoteMeaning: document.getElementById("editNoteMeaning"),
    editTodoModal: document.getElementById("editTodoModal"),
    btnCloseEditTodo: document.getElementById("btnCloseEditTodo"),
    btnCancelEditTodo: document.getElementById("btnCancelEditTodo"),
    btnSaveEditTodo: document.getElementById("btnSaveEditTodo"),
    btnClearEditTodoDue: document.getElementById("btnClearEditTodoDue"),
    editTodoTitle: document.getElementById("editTodoTitle"),
    editTodoDate: document.getElementById("editTodoDate"),
    editTodoTime: document.getElementById("editTodoTime"),
    btnOpenCloud: document.getElementById("btnOpenCloud"),
    cloudBtnLabel: document.getElementById("cloudBtnLabel"),
    cloudModal: document.getElementById("cloudModal"),
    btnCloseCloud: document.getElementById("btnCloseCloud"),
    cloudLoggedOutView: document.getElementById("cloudLoggedOutView"),
    cloudLoggedInView: document.getElementById("cloudLoggedInView"),
    authEmail: document.getElementById("authEmail"),
    authPassword: document.getElementById("authPassword"),
    authMessage: document.getElementById("authMessage"),
    btnSignIn: document.getElementById("btnSignIn"),
    btnSignUp: document.getElementById("btnSignUp"),
    cloudUserEmail: document.getElementById("cloudUserEmail"),
    cloudSyncStatus: document.getElementById("cloudSyncStatus"),
    btnSyncPull: document.getElementById("btnSyncPull"),
    btnSyncPush: document.getElementById("btnSyncPush"),
    ingestTokenDisplay: document.getElementById("ingestTokenDisplay"),
    btnGenerateToken: document.getElementById("btnGenerateToken"),
    btnCopyToken: document.getElementById("btnCopyToken"),
    chkClearOnSignOut: document.getElementById("chkClearOnSignOut"),
    btnSignOut: document.getElementById("btnSignOut"),
    btnOpenBackup: document.getElementById("btnOpenBackup"),
    btnCloseBackup: document.getElementById("btnCloseBackup"),
    backupModal: document.getElementById("backupModal"),
    btnExportJsonFile: document.getElementById("btnExportJsonFile"),
    btnCopyJson: document.getElementById("btnCopyJson"),
    importJsonFile: document.getElementById("importJsonFile"),
    importJsonText: document.getElementById("importJsonText"),
    btnImportJsonText: document.getElementById("btnImportJsonText"),
    guideSubTabBtns: document.querySelectorAll("#guideSubTabGroup [data-guide-subtab]"),
    studyModeBtns: document.querySelectorAll("#studyModeGroup [data-study-mode]"),
    speechRateBtns: document.querySelectorAll("#speechRateGroup [data-speech-rate]"),
    btnToggleRepeat: document.getElementById("btnToggleRepeat"),
    btnStopSpeech: document.getElementById("btnStopSpeech"),
    speechVoiceSelect: document.getElementById("speechVoiceSelect"),
    countBilingual: document.getElementById("countBilingual"),
    countLogos: document.getElementById("countLogos"),
    guidePanelQa: document.getElementById("guidePanelQa"),
    guidePanelLogos: document.getElementById("guidePanelLogos"),
    guidePanelBilingual: document.getElementById("guidePanelBilingual"),
    btnToggleAddLogos: document.getElementById("btnToggleAddLogos"),
    btnSendLogosToReader: document.getElementById("btnSendLogosToReader"),
    logosSearch: document.getElementById("logosSearch"),
    addLogosForm: document.getElementById("addLogosForm"),
    newLogosAuthor: document.getElementById("newLogosAuthor"),
    newLogosJa: document.getElementById("newLogosJa"),
    newLogosEn: document.getElementById("newLogosEn"),
    newLogosNote: document.getElementById("newLogosNote"),
    btnSaveNewLogos: document.getElementById("btnSaveNewLogos"),
    btnCancelNewLogos: document.getElementById("btnCancelNewLogos"),
    logosList: document.getElementById("logosList"),
    editLogosModal: document.getElementById("editLogosModal"),
    btnCloseEditLogos: document.getElementById("btnCloseEditLogos"),
    btnCancelEditLogos: document.getElementById("btnCancelEditLogos"),
    btnSaveEditLogos: document.getElementById("btnSaveEditLogos"),
    editLogosAuthor: document.getElementById("editLogosAuthor"),
    editLogosJa: document.getElementById("editLogosJa"),
    editLogosEn: document.getElementById("editLogosEn"),
    editLogosNote: document.getElementById("editLogosNote"),
    guideTagFilter: document.getElementById("guideTagFilter"),
    btnToggleAddGuide: document.getElementById("btnToggleAddGuide"),
    btnSendGuideToReader: document.getElementById("btnSendGuideToReader"),
    addGuideForm: document.getElementById("addGuideForm"),
    newGuideTag: document.getElementById("newGuideTag"),
    newGuideQEn: document.getElementById("newGuideQEn"),
    newGuideQJa: document.getElementById("newGuideQJa"),
    newGuideAEn: document.getElementById("newGuideAEn"),
    newGuideAJa: document.getElementById("newGuideAJa"),
    newGuideTip: document.getElementById("newGuideTip"),
    btnSaveNewGuide: document.getElementById("btnSaveNewGuide"),
    btnCancelNewGuide: document.getElementById("btnCancelNewGuide"),
    guideQaList: document.getElementById("guideQaList"),
    bilingualFilterBtns: document.querySelectorAll("#bilingualFilterGroup [data-bi-filter]"),
    btnSendBilingualToReader: document.getElementById("btnSendBilingualToReader"),
    bilingualSearch: document.getElementById("bilingualSearch"),
    bilingualList: document.getElementById("bilingualList"),
    btnScrollTop: document.getElementById("btnScrollTop"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
  }

  function getCurrentArticle() {
    return state.articles.find((a) => a.id === state.currentArticleId) || state.articles[0] || null;
  }

  /* ----- テーマ・フォント設定反映 ----- */
  function applySettings() {
    const { theme, fontSize, serif, layoutMode } = state.settings;
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.setProperty("--reader-font-size", `${fontSize}px`);
    els.readerContent.classList.toggle("serif", serif);
    if (els.fontSizeValue) els.fontSizeValue.textContent = `${fontSize}px`;

    els.themeChoiceBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === theme);
    });

    els.serifChoiceBtns.forEach((btn) => {
      btn.classList.toggle("active", (btn.dataset.serifChoice === "true") === Boolean(serif));
    });

    els.layoutButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.layout === layoutMode);
    });
  }

  /* ----- 記事の描画 & 自動再ページング計算 ----- */
  function renderCurrentArticle(restoreRatio = null) {
    const article = getCurrentArticle();
    if (!article) {
      els.readerContent.innerHTML = `<div style="padding:24px;color:var(--text-sub);">記事がありません。「＋ 記事追加」からMarkdownを貼り付けてみてください。</div>`;
      totalPages = 1;
      currentPage = 0;
      updatePaginationUI();
      return;
    }

    els.readerContent.innerHTML =
      Parser.parseMarkdown(article.markdown) +
      '<span id="pageEndSentinel" style="display:inline-block;width:1px;height:1px;"></span>';
    Highlights.applyToElement(els.readerContent, article.highlights);

    const targetRatio = restoreRatio !== null ? restoreRatio : (article.progress || 0);
    requestAnimationFrame(() => recalculatePagination(targetRatio));
  }

  function recalculatePagination(preserveRatio = null) {
    const ratio = preserveRatio !== null
      ? preserveRatio
      : (totalPages > 1 ? currentPage / (totalPages - 1) : 0);

    const mode = state.settings.layoutMode;

    if (mode === "scroll") {
      els.readerPaper.classList.add("scroll-mode");
      els.readerPaper.classList.remove("two-col");
      els.btnPrevPage.style.display = "none";
      els.btnNextPage.style.display = "none";
      els.pageLabel.textContent = "スクロール表示";
      els.pageSlider.disabled = true;
      els.layoutIndicator.textContent = "縦スクロール";
      return;
    }

    els.readerPaper.classList.remove("scroll-mode");
    els.btnPrevPage.style.display = "flex";
    els.btnNextPage.style.display = "flex";
    els.pageSlider.disabled = false;

    const W = els.readerViewport.clientWidth;
    const H = els.readerViewport.clientHeight;
    if (W <= 0 || H <= 0) return;

    if (mode === "1") {
      activeCols = 1;
    } else if (mode === "2") {
      activeCols = W >= 520 ? 2 : 1;
    } else {
      activeCols = W >= TWO_COL_BREAKPOINT ? 2 : 1;
    }

    els.readerPaper.classList.toggle("two-col", activeCols === 2);

    // ズレゼロのカラム寸法設計：columnGap = 2 * padX
    const padX = activeCols === 2 ? Math.min(36, Math.floor(W * 0.032)) : Math.min(28, Math.floor(W * 0.055));
    const padY = Math.min(28, Math.floor(H * 0.045));
    const colGap = padX * 2;
    const colWidth = activeCols === 2
      ? Math.max(160, Math.floor((W - 4 * padX) / 2))
      : Math.max(160, Math.floor(W - 2 * padX));

    const contentH = Math.max(120, H - padY * 2);

    els.readerTrack.style.top = `${padY}px`;
    els.readerTrack.style.bottom = `${padY}px`;
    els.readerTrack.style.left = `${padX}px`;

    els.readerContent.style.height = `${contentH}px`;
    els.readerContent.style.width = `${colWidth}px`;
    els.readerContent.style.columnWidth = `${colWidth}px`;
    els.readerContent.style.columnGap = `${colGap}px`;

    const colStep = colWidth + colGap;
    pageStride = activeCols === 2 ? colStep * 2 : colStep;

    const sentinel = document.getElementById("pageEndSentinel");
    const maxX = Math.max(
      els.readerContent.scrollWidth,
      sentinel ? sentinel.offsetLeft + 1 : 0
    );

    const totalCols = Math.max(1, Math.ceil((maxX - 4) / colStep));
    totalPages = activeCols === 2 ? Math.max(1, Math.ceil(totalCols / 2)) : totalCols;

    currentPage = Math.max(0, Math.min(totalPages - 1, Math.round(ratio * (totalPages - 1))));
    goToPage(currentPage, false);

    const modeLabel = mode === "auto" ? "自動" : "手動";
    els.layoutIndicator.textContent = `${modeLabel}・${activeCols}カラム (${W}px)`;
  }

  function goToPage(pageIndex, animate = true) {
    currentPage = Math.max(0, Math.min(totalPages - 1, pageIndex));
    els.readerTrack.style.transition = animate
      ? "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)"
      : "none";
    els.readerTrack.style.transform = `translate3d(-${currentPage * pageStride}px, 0, 0)`;

    const article = getCurrentArticle();
    if (article) {
      const nextProgress = totalPages > 1 ? currentPage / (totalPages - 1) : 0;
      const changed = Math.abs((article.progress || 0) - nextProgress) > 0.001;
      article.progress = nextProgress;
      Storage.save(state);
      if (changed) syncProgressDebounced(article);
    }

    updatePaginationUI();
  }

  function updatePaginationUI() {
    if (state.settings.layoutMode === "scroll") return;
    const pct = totalPages > 1 ? Math.round((currentPage / (totalPages - 1)) * 100) : 100;
    els.pageLabel.textContent = `${currentPage + 1} / ${totalPages} (${pct}%)`;
    els.pageSlider.max = Math.max(0, totalPages - 1);
    els.pageSlider.value = currentPage;
    els.btnPrevPage.disabled = currentPage <= 0;
    els.btnNextPage.disabled = currentPage >= totalPages - 1;
  }

  /* ----- 記事一覧・用語メモ・Todoの描画 ----- */
  function renderArticleList() {
    els.countArticles.textContent = state.articles.length;
    els.articleList.innerHTML = "";

    state.articles.forEach((article) => {
      const item = document.createElement("div");
      item.className = "article-item" + (article.id === state.currentArticleId ? " active" : "");
      const pct = Math.round((article.progress || 0) * 100);
      const hlCount = article.highlights?.length || 0;
      item.innerHTML = `
        <div class="article-item-title">${Parser.escapeHtml(article.title)}</div>
        <div class="article-item-meta">
          <span>${Parser.escapeHtml(article.createdAt)} ・ ${pct}%${hlCount ? ` ・ 🖍${hlCount}` : ""}</span>
          <button class="article-delete-btn" data-delete-article="${article.id}" title="この記事を削除">削除</button>
        </div>
      `;
      item.addEventListener("click", (e) => {
        if (e.target.closest("[data-delete-article]")) return;
        state.currentArticleId = article.id;
        Storage.save(state);
        els.librarySidebar.classList.add("collapsed");
        renderArticleList();
        renderCurrentArticle();
      });
      els.articleList.appendChild(item);
    });

    els.articleList.querySelectorAll("[data-delete-article]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.deleteArticle;
        if (!confirm("この記事を削除しますか？")) return;
        state.articles = state.articles.filter((a) => a.id !== id);
        if (state.currentArticleId === id) {
          state.currentArticleId = state.articles[0]?.id || null;
        }
        Storage.save(state);
        Cloud.deleteArticle(id);
        renderArticleList();
        renderNotes();
        renderCurrentArticle();
        showToast("記事を削除しました");
      });
    });
  }

  function collectAllHighlights() {
    const list = [];
    state.articles.forEach((article) => {
      (article.highlights || []).forEach((phrase) => {
        list.push({
          articleId: article.id,
          articleTitle: article.title,
          createdAt: article.createdAt,
          phrase
        });
      });
    });
    return list;
  }

  function renderNotes() {
    const allHighlights = collectAllHighlights();
    els.countNotes.textContent = state.notes.length + allHighlights.length;
    if (els.countHighlights) els.countHighlights.textContent = allHighlights.length;

    els.notesGrid.innerHTML = "";

    // ハイライト一覧フィルタ
    if (currentNoteFilter === "highlights") {
      if (allHighlights.length === 0) {
        els.notesGrid.innerHTML = `<div class="card" style="grid-column:1/-1;color:var(--text-sub);font-size:13px;">まだハイライトがありません。リーダーで文章を選択して「🖍 ハイライト」を押すとここに一覧でまとまります。</div>`;
        return;
      }

      allHighlights.forEach((hl) => {
        const card = document.createElement("div");
        card.className = "note-card highlight-card";
        card.innerHTML = `
          <div class="highlight-quote">${Parser.escapeHtml(hl.phrase)}</div>
          <div class="note-foot">
            <span>${Parser.escapeHtml(hl.createdAt)} ・ ${Parser.escapeHtml(hl.articleTitle.slice(0, 26))}</span>
            <div class="note-actions">
              <button class="article-delete-btn" data-open-hl-article="${hl.articleId}" style="color:var(--accent);">開く</button>
              <button class="article-delete-btn" data-promote-hl="${Parser.escapeHtml(hl.phrase)}" data-promote-title="${Parser.escapeHtml(hl.articleTitle)}">メモ化</button>
              <button class="article-delete-btn" data-remove-hl-article="${hl.articleId}" data-remove-hl-phrase="${Parser.escapeHtml(hl.phrase)}">解除</button>
            </div>
          </div>
        `;
        els.notesGrid.appendChild(card);
      });

      els.notesGrid.querySelectorAll("[data-open-hl-article]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.currentArticleId = btn.dataset.openHlArticle;
          Storage.save(state);
          renderArticleList();
          switchView("reader");
          renderCurrentArticle();
        });
      });

      els.notesGrid.querySelectorAll("[data-promote-hl]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const phrase = btn.dataset.promoteHl;
          const srcTitle = btn.dataset.promoteTitle || "";
          const meaning = prompt(`「${phrase}」の意味・メモを入力（空欄でもOK）:`) ?? "";
          const isEnglish = /^[A-Za-z0-9\s'".,!?\-]+$/.test(phrase);
          const newNote = {
            id: "note-" + Date.now(),
            term: phrase,
            category: isEnglish ? "英語フレーズ" : "AI用語",
            meaning: meaning.trim(),
            sourceTitle: srcTitle.slice(0, 24),
            createdAt: new Date().toISOString().slice(0, 10)
          };
          state.notes.unshift(newNote);
          Storage.save(state);
          Cloud.upsertNote(newNote);
          renderNotes();
          showToast("用語・メモに追加しました");
        });
      });

      els.notesGrid.querySelectorAll("[data-remove-hl-article]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const article = state.articles.find((a) => a.id === btn.dataset.removeHlArticle);
          const phrase = btn.dataset.removeHlPhrase;
          if (!article || !phrase) return;
          if (!confirm(`ハイライト「${phrase}」を解除しますか？`)) return;
          if (Highlights.remove(article, phrase)) {
            Storage.save(state);
            Cloud.upsertArticle(article);
            renderArticleList();
            renderNotes();
            if (state.currentArticleId === article.id) renderCurrentArticle();
            showToast("ハイライトを解除しました");
          }
        });
      });
      return;
    }

    const filtered = currentNoteFilter === "all"
      ? state.notes
      : state.notes.filter((n) => n.category === currentNoteFilter);

    if (filtered.length === 0) {
      els.notesGrid.innerHTML = `<div class="card" style="grid-column:1/-1;color:var(--text-sub);font-size:13px;">まだ用語・メモがありません。リーダーでテキストを選択して保存するか、上のフォームから追加してください。</div>`;
      return;
    }

    filtered.forEach((note) => {
      const card = document.createElement("div");
      card.className = "note-card";
      card.innerHTML = `
        <div class="note-head">
          <div class="note-term">${Parser.escapeHtml(note.term)}</div>
          <span class="tag-chip">${Parser.escapeHtml(note.category)}</span>
        </div>
        <div class="note-body">${Parser.escapeHtml(note.meaning || "（メモ未入力）")}</div>
        <div class="note-foot">
          <span>${Parser.escapeHtml(note.createdAt)}${note.sourceTitle ? " ・ " + Parser.escapeHtml(note.sourceTitle) : ""}</span>
          <div class="note-actions">
            <button class="article-delete-btn" data-edit-note="${note.id}" style="color:var(--accent);">✏️ 編集</button>
            <button class="article-delete-btn" data-delete-note="${note.id}">削除</button>
          </div>
        </div>
      `;
      els.notesGrid.appendChild(card);
    });

    els.notesGrid.querySelectorAll("[data-edit-note]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const note = state.notes.find((n) => n.id === btn.dataset.editNote);
        if (note) openEditNoteModal(note);
      });
    });

    els.notesGrid.querySelectorAll("[data-delete-note]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteNote;
        state.notes = state.notes.filter((n) => n.id !== id);
        Storage.save(state);
        Cloud.deleteNote(id);
        renderNotes();
        showToast("用語・メモを削除しました");
      });
    });
  }

  function renderTodos() {
    const remaining = state.todos.filter((t) => !t.done).length;
    els.countTodos.textContent = remaining;
    els.todoList.innerHTML = "";

    if (state.todos.length === 0) {
      els.todoList.innerHTML = `<div class="card" style="color:var(--text-sub);font-size:13px;">Todoはまだありません。上のフォームから追加してください。</div>`;
      return;
    }

    const now = new Date();
    const sorted = [...state.todos].sort((a, b) => Number(a.done) - Number(b.done));
    sorted.forEach((todo) => {
      const dueDateObj = parseDueDateTime(todo.due);
      const isOverdue = !todo.done && dueDateObj && dueDateObj.getTime() <= now.getTime();
      const row = document.createElement("div");
      row.className = "todo-item" + (todo.done ? " done" : "") + (isOverdue ? " overdue" : "");
      const dueLabel = todo.due
        ? (isOverdue ? `⏰ 時間になりました：${todo.due}` : (todo.due.includes(" ") ? `🔔 リマインダー：${todo.due}` : `期限：${todo.due}`))
        : "";
      row.innerHTML = `
        <input type="checkbox" class="todo-check" ${todo.done ? "checked" : ""} data-toggle-todo="${todo.id}" />
        <div class="todo-main">
          <div class="todo-title">${Parser.escapeHtml(todo.title)}</div>
          ${dueLabel ? `<div class="todo-meta">${Parser.escapeHtml(dueLabel)}</div>` : ""}
        </div>
        <div class="note-actions">
          <button class="article-delete-btn" data-cal-todo="${todo.id}" title="Googleカレンダーに登録（アプリを閉じていても通知）">📅</button>
          <button class="article-delete-btn" data-edit-todo="${todo.id}" style="color:var(--accent);">✏️ 編集</button>
          <button class="article-delete-btn" data-delete-todo="${todo.id}">削除</button>
        </div>
      `;
      els.todoList.appendChild(row);
    });

    els.todoList.querySelectorAll("[data-toggle-todo]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const item = state.todos.find((t) => t.id === cb.dataset.toggleTodo);
        if (item) {
          item.done = cb.checked;
          Storage.save(state);
          Cloud.upsertTodo(item);
          if (item.done && activeReminderTodoId === item.id) {
            hideReminderBanner();
          }
          renderTodos();
        }
      });
    });

    els.todoList.querySelectorAll("[data-cal-todo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const todo = state.todos.find((t) => t.id === btn.dataset.calTodo);
        if (todo) openCalendarForTodo(todo);
      });
    });

    els.todoList.querySelectorAll("[data-edit-todo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const todo = state.todos.find((t) => t.id === btn.dataset.editTodo);
        if (todo) openEditTodoModal(todo);
      });
    });

    els.todoList.querySelectorAll("[data-delete-todo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteTodo;
        state.todos = state.todos.filter((t) => t.id !== id);
        Storage.save(state);
        Cloud.deleteTodo(id);
        if (activeReminderTodoId === id) hideReminderBanner();
        renderTodos();
      });
    });
  }

  /* ----- ハイライトクリック解除 & テキスト選択ポップオーバー ----- */
  els.readerContent.addEventListener("click", (e) => {
    const mark = e.target.closest("mark.hl");
    if (!mark) return;
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return; // テキスト選択中なら無視

    const phrase = mark.dataset.phrase;
    const article = getCurrentArticle();
    if (!article || !phrase) return;
    if (!confirm(`ハイライト「${phrase}」を解除しますか？`)) return;

    if (Highlights.remove(article, phrase)) {
      Storage.save(state);
      Cloud.upsertArticle(article);
      renderArticleList();
      renderNotes();
      renderCurrentArticle(totalPages > 1 ? currentPage / (totalPages - 1) : 0);
      showToast("ハイライトを解除しました");
    }
  });

  function updateSelectionPopover() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      els.selectionPopover.classList.remove("visible");
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 2 || !els.readerContent.contains(sel.anchorNode)) {
      els.selectionPopover.classList.remove("visible");
      return;
    }
    selectedTextCache = text;
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    const top = Math.max(64, rect.top - 48);
    const left = Math.min(window.innerWidth - 230, Math.max(12, rect.left + rect.width / 2 - 105));
    els.selectionPopover.style.top = `${top}px`;
    els.selectionPopover.style.left = `${left}px`;
    els.selectionPopover.classList.add("visible");
  }

  document.addEventListener("selectionchange", () => {
    if (document.getElementById("view-reader").classList.contains("active")) {
      updateSelectionPopover();
    }
  });

  els.btnSelectionHighlight.addEventListener("mousedown", (e) => e.preventDefault());
  els.btnSelectionHighlight.addEventListener("click", () => {
    const article = getCurrentArticle();
    if (!article || !selectedTextCache) return;
    if (Highlights.add(article, selectedTextCache)) {
      Storage.save(state);
      Cloud.upsertArticle(article);
      renderArticleList();
      renderNotes();
      renderCurrentArticle(totalPages > 1 ? currentPage / (totalPages - 1) : 0);
      showToast("ハイライトを保存しました");
    }
    window.getSelection()?.removeAllRanges();
    els.selectionPopover.classList.remove("visible");
  });

  els.btnSelectionNote.addEventListener("mousedown", (e) => e.preventDefault());
  els.btnSelectionNote.addEventListener("click", () => {
    const article = getCurrentArticle();
    if (!selectedTextCache) return;
    const meaning = prompt(`「${selectedTextCache}」の意味・メモを入力（空欄でもOK）:`) ?? "";
    const isEnglish = /^[A-Za-z0-9\s'".,!?\-]+$/.test(selectedTextCache);
    const newNote = {
      id: "note-" + Date.now(),
      term: selectedTextCache,
      category: isEnglish ? "英語フレーズ" : "AI用語",
      meaning: meaning.trim(),
      sourceTitle: article ? article.title.slice(0, 24) : "",
      createdAt: new Date().toISOString().slice(0, 10)
    };
    state.notes.unshift(newNote);
    Storage.save(state);
    Cloud.upsertNote(newNote);
    renderNotes();
    window.getSelection()?.removeAllRanges();
    els.selectionPopover.classList.remove("visible");
    showToast("用語・メモに追加しました");
  });

  /* ----- タブ・表示設定モーダル・ページ操作・リサイズ監視 ----- */
  function switchView(viewName) {
    els.navTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.view === viewName));
    els.views.forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
    els.selectionPopover.classList.remove("visible");
    if (viewName !== "reader") {
      els.librarySidebar.classList.add("collapsed");
      if (viewName === "guide") renderBilingualList();
      const activePanel = document.querySelector(`#view-${viewName} .panel-scroll`);
      updateScrollTopBtn(activePanel);
    } else {
      updateScrollTopBtn(state.settings.layoutMode === "scroll" ? els.readerPaper : null);
      requestAnimationFrame(() => recalculatePagination());
    }
  }

  els.navTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetView = tab.dataset.view;
      const isAlreadyReader =
        targetView === "reader" &&
        document.getElementById("view-reader").classList.contains("active");

      if (isAlreadyReader) {
        // リーダー表示中に「リーダー」を押すと記事一覧を開閉
        els.librarySidebar.classList.toggle("collapsed");
        requestAnimationFrame(() => recalculatePagination());
      } else {
        switchView(targetView);
      }
    });
  });

  function openDisplayModal() {
    els.displayModal.classList.add("open");
    els.displayModal.setAttribute("aria-hidden", "false");
  }

  function closeDisplayModal() {
    els.displayModal.classList.remove("open");
    els.displayModal.setAttribute("aria-hidden", "true");
  }

  els.btnOpenDisplay.addEventListener("click", openDisplayModal);
  els.btnCloseDisplay.addEventListener("click", closeDisplayModal);
  els.displayModal.addEventListener("click", (e) => {
    if (e.target === els.displayModal) closeDisplayModal();
  });

  els.themeChoiceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.settings.theme = btn.dataset.themeChoice;
      Storage.save(state);
      syncSettingsDebounced();
      applySettings();
    });
  });

  els.serifChoiceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.settings.serif = btn.dataset.serifChoice === "true";
      Storage.save(state);
      syncSettingsDebounced();
      applySettings();
      recalculatePagination();
    });
  });

  els.btnCloseSidebar.addEventListener("click", () => {
    els.librarySidebar.classList.add("collapsed");
    requestAnimationFrame(() => recalculatePagination());
  });

  els.layoutButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.settings.layoutMode = btn.dataset.layout;
      Storage.save(state);
      syncSettingsDebounced();
      applySettings();
      recalculatePagination();
    });
  });

  els.btnFontDown.addEventListener("click", () => {
    state.settings.fontSize = Math.max(13, state.settings.fontSize - 1);
    Storage.save(state);
    syncSettingsDebounced();
    applySettings();
    recalculatePagination();
  });

  els.btnFontUp.addEventListener("click", () => {
    state.settings.fontSize = Math.min(24, state.settings.fontSize + 1);
    Storage.save(state);
    syncSettingsDebounced();
    applySettings();
    recalculatePagination();
  });

  els.btnPrevPage.addEventListener("click", () => goToPage(currentPage - 1));
  els.btnNextPage.addEventListener("click", () => goToPage(currentPage + 1));
  els.pageSlider.addEventListener("input", () => goToPage(Number(els.pageSlider.value), false));

  document.addEventListener("keydown", (e) => {
    if (!document.getElementById("view-reader").classList.contains("active")) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (state.settings.layoutMode === "scroll") return;
    if (e.key === "ArrowRight") goToPage(currentPage + 1);
    if (e.key === "ArrowLeft") goToPage(currentPage - 1);
  });

  let touchStartX = 0;
  let touchStartY = 0;
  let lastSwipeAt = 0;

  els.readerViewport.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  els.readerViewport.addEventListener("touchend", (e) => {
    if (state.settings.layoutMode === "scroll" || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      lastSwipeAt = Date.now();
      if (dx < 0) goToPage(currentPage + 1);
      else goToPage(currentPage - 1);
    }
  }, { passive: true });

  // Kindle風：紙面の左右端20%のタップ／クリックでページ移動（誤爆ガード付き）
  let pointerDownX = 0;
  let pointerDownY = 0;
  let pointerDownAt = 0;

  els.readerPaper.addEventListener("pointerdown", (e) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
    pointerDownAt = Date.now();
  }, { passive: true });

  els.readerPaper.addEventListener("click", (e) => {
    // 記事一覧ドロワーが開いている状態で本文側をタップしたらドロワーを閉じる
    if (!els.librarySidebar.classList.contains("collapsed")) {
      els.librarySidebar.classList.add("collapsed");
      requestAnimationFrame(() => recalculatePagination());
      return;
    }
    if (state.settings.layoutMode === "scroll") return;
    if (Date.now() - lastSwipeAt < 350) return;
    if (Date.now() - pointerDownAt > 450) return; // 長押し選択は無視
    if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 10) return; // ドラッグは無視
    if (e.target.closest("a, button, mark.hl, input, textarea")) return;

    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;

    const rect = els.readerPaper.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX <= 0.2) {
      goToPage(currentPage - 1);
    } else if (relX >= 0.8) {
      goToPage(currentPage + 1);
    }
  });

  let resizeTimer = null;
  const resizeObserver = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (document.getElementById("view-reader").classList.contains("active")) {
        recalculatePagination();
      }
    }, 80);
  });
  resizeObserver.observe(els.readerViewport);

  /* ----- 記事追加フォーム ----- */
  els.btnSaveArticle.addEventListener("click", () => {
    const md = els.importMarkdown.value.trim();
    if (!md) {
      showToast("本文のMarkdownを貼り付けてください");
      return;
    }
    let title = els.importTitle.value.trim();
    if (!title) {
      const firstHeading = md.match(/^#\s+(.+)$/m);
      title = firstHeading ? firstHeading[1].trim() : `記事 ${new Date().toLocaleDateString("ja-JP")}`;
    }
    const newArticle = {
      id: "art-" + Date.now(),
      title,
      createdAt: new Date().toISOString().slice(0, 10),
      markdown: md,
      highlights: [],
      progress: 0
    };
    state.articles.unshift(newArticle);
    state.currentArticleId = newArticle.id;
    Storage.save(state);
    Cloud.upsertArticle(newArticle);

    els.importTitle.value = "";
    els.importMarkdown.value = "";
    renderArticleList();
    switchView("reader");
    renderCurrentArticle(0);
    showToast("記事を保存して開きました");
  });

  els.btnLoadSampleMd.addEventListener("click", () => {
    els.importTitle.value = "";
    els.importMarkdown.value = Storage.DEFAULT_SAMPLE_MARKDOWN;
    showToast("サンプルを入力しました");
  });

  els.btnClearImport.addEventListener("click", () => {
    els.importTitle.value = "";
    els.importMarkdown.value = "";
  });

  /* ----- 用語メモフォーム ----- */
  els.btnAddNote.addEventListener("click", () => {
    const term = els.noteTerm.value.trim();
    if (!term) {
      showToast("用語またはフレーズを入力してください");
      return;
    }
    const newNote = {
      id: "note-" + Date.now(),
      term,
      category: els.noteCategory.value,
      meaning: els.noteMeaning.value.trim(),
      sourceTitle: "手動追加",
      createdAt: new Date().toISOString().slice(0, 10)
    };
    state.notes.unshift(newNote);
    Storage.save(state);
    Cloud.upsertNote(newNote);
    els.noteTerm.value = "";
    els.noteMeaning.value = "";
    renderNotes();
    showToast("用語・メモを追加しました");
  });

  els.noteFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentNoteFilter = btn.dataset.filter;
      els.noteFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderNotes();
    });
  });

  /* ----- Todoフォーム ----- */
  els.btnAddTodo.addEventListener("click", () => {
    const title = els.todoTitle.value.trim();
    if (!title) {
      showToast("Todoの内容を入力してください");
      return;
    }
    const dueStr = combineDueDateTime(els.todoDue.value, els.todoTime.value);
    const newTodo = {
      id: "todo-" + Date.now(),
      title,
      due: dueStr,
      done: false
    };
    state.todos.unshift(newTodo);
    Storage.save(state);
    Cloud.upsertTodo(newTodo);
    els.todoTitle.value = "";
    els.todoDue.value = "";
    els.todoTime.value = "";
    renderTodos();
    checkReminders();
    showToast(dueStr.includes(" ") ? `リマインダー付きで追加しました (${dueStr})` : "Todoを追加しました");
  });

  els.todoTitle.addEventListener("keydown", (e) => {
    if (e.key === "Enter") els.btnAddTodo.click();
  });

  /* ----- メモ編集モーダル & Todo編集モーダル ----- */
  let editingNoteId = null;
  let editingTodoId = null;

  function openEditNoteModal(note) {
    editingNoteId = note.id;
    els.editNoteTerm.value = note.term || "";
    els.editNoteCategory.value = note.category || "メモ";
    els.editNoteMeaning.value = note.meaning || "";
    els.editNoteModal.classList.add("open");
    els.editNoteModal.setAttribute("aria-hidden", "false");
  }

  function closeEditNoteModal() {
    editingNoteId = null;
    els.editNoteModal.classList.remove("open");
    els.editNoteModal.setAttribute("aria-hidden", "true");
  }

  els.btnCloseEditNote.addEventListener("click", closeEditNoteModal);
  els.btnCancelEditNote.addEventListener("click", closeEditNoteModal);
  els.editNoteModal.addEventListener("click", (e) => {
    if (e.target === els.editNoteModal) closeEditNoteModal();
  });

  els.btnSaveEditNote.addEventListener("click", () => {
    const note = state.notes.find((n) => n.id === editingNoteId);
    if (!note) return;
    const term = els.editNoteTerm.value.trim();
    if (!term) {
      showToast("用語・見出しを入力してください");
      return;
    }
    note.term = term;
    note.category = els.editNoteCategory.value;
    note.meaning = els.editNoteMeaning.value.trim();
    Storage.save(state);
    Cloud.upsertNote(note);
    renderNotes();
    renderBilingualList();
    closeEditNoteModal();
    showToast("用語・メモを更新しました");
  });

  function openEditTodoModal(todo) {
    editingTodoId = todo.id;
    const parts = splitDueString(todo.due);
    els.editTodoTitle.value = todo.title || "";
    els.editTodoDate.value = parts.date;
    els.editTodoTime.value = parts.time;
    els.editTodoModal.classList.add("open");
    els.editTodoModal.setAttribute("aria-hidden", "false");
  }

  function closeEditTodoModal() {
    editingTodoId = null;
    els.editTodoModal.classList.remove("open");
    els.editTodoModal.setAttribute("aria-hidden", "true");
  }

  els.btnCloseEditTodo.addEventListener("click", closeEditTodoModal);
  els.btnCancelEditTodo.addEventListener("click", closeEditTodoModal);
  els.editTodoModal.addEventListener("click", (e) => {
    if (e.target === els.editTodoModal) closeEditTodoModal();
  });

  els.btnClearEditTodoDue.addEventListener("click", () => {
    els.editTodoDate.value = "";
    els.editTodoTime.value = "";
  });

  els.btnSaveEditTodo.addEventListener("click", () => {
    const todo = state.todos.find((t) => t.id === editingTodoId);
    if (!todo) return;
    const title = els.editTodoTitle.value.trim();
    if (!title) {
      showToast("Todoの内容を入力してください");
      return;
    }
    todo.title = title;
    todo.due = combineDueDateTime(els.editTodoDate.value, els.editTodoTime.value);
    Storage.save(state);
    Cloud.upsertTodo(todo);
    renderTodos();
    checkReminders();
    closeEditTodoModal();
    showToast("Todoを更新しました");
  });

  /* ----- 指定時刻リマインダー通知 & Googleカレンダー連携 ----- */
  const NOTIFIED_KEY = "morning_reader_notified_v1";
  let activeReminderTodoId = null;

  function getTodayLocalStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function combineDueDateTime(dateStr, timeStr) {
    const d = String(dateStr || "").trim();
    const t = String(timeStr || "").trim();
    if (!d && !t) return "";
    const finalDate = d || getTodayLocalStr();
    return t ? `${finalDate} ${t}` : finalDate;
  }

  function splitDueString(dueStr) {
    const s = String(dueStr || "").trim();
    const m = s.match(/^(\d{4}-\d{2}-\d{2})(?:[\sT](\d{2}:\d{2}))?/);
    if (!m) return { date: "", time: "" };
    return { date: m[1] || "", time: m[2] || "" };
  }

  function parseDueDateTime(dueStr) {
    const { date, time } = splitDueString(dueStr);
    if (!date || !time) return null;
    const [y, m, d] = date.split("-").map(Number);
    const [hh, mm] = time.split(":").map(Number);
    return new Date(y, m - 1, d, hh, mm, 0, 0);
  }

  function escapeIcsText(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r?\n/g, "\\n");
  }

  function buildIcsContent(todo) {
    const { date, time } = splitDueString(todo.due);
    const pad = (n) => String(n).padStart(2, "0");
    const toIcsUtc = (dt) =>
      dt.getUTCFullYear() +
      pad(dt.getUTCMonth() + 1) +
      pad(dt.getUTCDate()) +
      "T" +
      pad(dt.getUTCHours()) +
      pad(dt.getUTCMinutes()) +
      "00Z";

    let start;
    if (date && time) {
      start = parseDueDateTime(todo.due);
    } else if (date) {
      // 日付のみの場合は当日の朝9:00に通知付きでセット
      const [y, m, d] = date.split("-").map(Number);
      start = new Date(y, m - 1, d, 9, 0, 0, 0);
    } else {
      // 日時未設定の場合は今から1時間後
      start = new Date(Date.now() + 60 * 60000);
      start.setSeconds(0, 0);
    }
    const end = new Date(start.getTime() + 15 * 60000);
    const nowUtc = toIcsUtc(new Date());

    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Morning Reader//Reminder//JA",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${todo.id}@morning-reader`,
      `DTSTAMP:${nowUtc}`,
      `DTSTART:${toIcsUtc(start)}`,
      `DTEND:${toIcsUtc(end)}`,
      `SUMMARY:${escapeIcsText(todo.title)}`,
      "DESCRIPTION:Morning Reader のリマインダーから登録",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcsText(todo.title)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      ""
    ].join("\r\n");
  }

  async function openCalendarForTodo(todo) {
    const ua = navigator.userAgent || "";
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isMac = /Macintosh|Mac OS X/i.test(ua) && !isIOS;

    if (isIOS) {
      const ics = buildIcsContent(todo);
      const filename = `morning-reader-${todo.id}.ics`;

      // 1. iOS Safari / ホーム画面PWA で最も確実な Web Share API（共有シート→カレンダーへ追加）
      try {
        const file = new File([ics], filename, { type: "text/calendar" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: todo.title,
            files: [file]
          });
          return;
        }
      } catch (err) {
        if (err && err.name === "AbortError") return; // ユーザーが共有シートを閉じただけ
        console.warn("Web Share failed, falling back:", err);
      }

      // 2. フォールバック：Blob URL ダウンロード
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1500);
      showToast("カレンダー用ファイルをダウンロードします（開いて「追加」を押してください）");
      return;
    }

    if (isMac) {
      const ics = buildIcsContent(todo);
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `morning-reader-${todo.id}.ics`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("カレンダー用ファイル(.ics)を保存しました（開くとAppleカレンダーに登録されます）");
      return;
    }

    // Android / Windows：Googleカレンダー予定追加画面を開く
    window.open(buildGoogleCalendarUrl(todo), "_blank", "noopener,noreferrer");
  }

  function buildGoogleCalendarUrl(todo) {
    const { date, time } = splitDueString(todo.due);
    const pad = (n) => String(n).padStart(2, "0");
    const toGcalUtc = (dt) =>
      dt.getUTCFullYear() +
      pad(dt.getUTCMonth() + 1) +
      pad(dt.getUTCDate()) +
      "T" +
      pad(dt.getUTCHours()) +
      pad(dt.getUTCMinutes()) +
      "00Z";

    let datesParam = "";
    if (date && time) {
      const start = parseDueDateTime(todo.due);
      const end = new Date(start.getTime() + 30 * 60000);
      datesParam = `${toGcalUtc(start)}/${toGcalUtc(end)}`;
    } else if (date) {
      const compact = date.replace(/-/g, "");
      datesParam = `${compact}/${compact}`;
    } else {
      const start = new Date(Date.now() + 60 * 60000);
      const end = new Date(start.getTime() + 30 * 60000);
      datesParam = `${toGcalUtc(start)}/${toGcalUtc(end)}`;
    }

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `[Morning Reader] ${todo.title}`,
      dates: datesParam,
      details: "Morning Reader のリマインダーから登録"
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function loadNotifiedSet() {
    try {
      return new Set(JSON.parse(localStorage.getItem(NOTIFIED_KEY) || "[]"));
    } catch {
      return new Set();
    }
  }

  function saveNotifiedSet(set) {
    try {
      localStorage.setItem(NOTIFIED_KEY, JSON.stringify(Array.from(set).slice(-200)));
    } catch {}
  }

  function playReminderChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [587.33, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.38);
      });
    } catch {}
  }

  async function fireOsNotification(title, body) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon: "icons/icon-192.png",
            badge: "icons/icon-192.png",
            tag: "morning-reader-reminder"
          });
          return;
        }
      }
      new Notification(title, { body, icon: "icons/icon-192.png" });
    } catch (err) {
      console.warn("Notification failed:", err);
    }
  }

  function showReminderBanner(todo) {
    activeReminderTodoId = todo.id;
    els.reminderBannerMsg.textContent = `${todo.title}（${todo.due}）`;
    els.reminderBanner.classList.add("visible");
  }

  function hideReminderBanner() {
    activeReminderTodoId = null;
    els.reminderBanner.classList.remove("visible");
  }

  function updateNotifButtonUI() {
    if (!("Notification" in window)) {
      els.btnEnableNotif.textContent = "🔕 通知非対応";
      els.btnEnableNotif.disabled = true;
      return;
    }
    if (Notification.permission === "granted") {
      els.btnEnableNotif.textContent = "🔔 通知ON";
      els.btnEnableNotif.classList.add("synced");
    } else if (Notification.permission === "denied") {
      els.btnEnableNotif.textContent = "🔕 ブラウザ設定で許可が必要";
      els.btnEnableNotif.classList.remove("synced");
    } else {
      els.btnEnableNotif.textContent = "🔔 通知ONにする";
      els.btnEnableNotif.classList.remove("synced");
    }
  }

  els.btnEnableNotif.addEventListener("click", async () => {
    if (!("Notification" in window)) {
      showToast("このブラウザは通知に対応していません");
      return;
    }
    const perm = await Notification.requestPermission();
    updateNotifButtonUI();
    if (perm === "granted") {
      showToast("通知をONにしました！");
      fireOsNotification("Morning Reader", "リマインダー通知が有効になりました！");
    } else {
      showToast("通知が許可されませんでした");
    }
  });

  els.btnTestNotif.addEventListener("click", () => {
    playReminderChime();
    fireOsNotification("Morning Reader テスト通知", "設定した時刻になるとこのようにお知らせします！");
    showToast("テスト通知を送信しました");
  });

  els.btnReminderDone.addEventListener("click", () => {
    const todo = state.todos.find((t) => t.id === activeReminderTodoId);
    if (todo) {
      todo.done = true;
      Storage.save(state);
      Cloud.upsertTodo(todo);
      renderTodos();
    }
    hideReminderBanner();
    showToast("Todoを完了にしました");
  });

  els.btnReminderSnooze.addEventListener("click", () => {
    const todo = state.todos.find((t) => t.id === activeReminderTodoId);
    if (todo) {
      const next = new Date(Date.now() + 10 * 60000);
      const pad = (n) => String(n).padStart(2, "0");
      todo.due = `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())} ${pad(next.getHours())}:${pad(next.getMinutes())}`;
      Storage.save(state);
      Cloud.upsertTodo(todo);
      renderTodos();
      showToast(`10分後（${pad(next.getHours())}:${pad(next.getMinutes())}）に再通知します`);
    }
    hideReminderBanner();
  });

  els.btnReminderDismiss.addEventListener("click", hideReminderBanner);

  function checkReminders() {
    const now = Date.now();
    const notified = loadNotifiedSet();
    let newlyTriggered = false;

    for (const todo of state.todos) {
      if (todo.done || !todo.due) continue;
      const target = parseDueDateTime(todo.due);
      if (!target) continue;
      const key = `${todo.id}@${todo.due}`;
      if (target.getTime() <= now && !notified.has(key)) {
        notified.add(key);
        newlyTriggered = true;
        showReminderBanner(todo);
        playReminderChime();
        fireOsNotification("⏰ Morning Reader リマインダー", `${todo.title}（${todo.due}）`);
      }
    }

    if (newlyTriggered) {
      saveNotifiedSet(notified);
      renderTodos();
    }
  }

  setInterval(checkReminders, 15000);

  /* ----- JSONバックアップ・復元モーダル ----- */
  function openBackupModal() {
    els.backupModal.classList.add("open");
    els.backupModal.setAttribute("aria-hidden", "false");
  }

  function closeBackupModal() {
    els.backupModal.classList.remove("open");
    els.backupModal.setAttribute("aria-hidden", "true");
  }

  function applyImportedState(jsonText) {
    try {
      const nextState = Storage.parseImportJson(jsonText);
      if (!confirm("現在の記事・メモ・Todoを、読み込んだバックアップデータで置き換えますか？")) return;
      state = nextState;
      Storage.save(state);
      if (Cloud.getUser()) {
        Cloud.pushAll(state).catch((err) => console.warn("Cloud push after import failed:", err));
      }
      applySettings();
      renderArticleList();
      renderNotes();
      renderTodos();
      renderCurrentArticle();
      els.importJsonText.value = "";
      closeBackupModal();
      showToast("バックアップデータを復元しました");
    } catch (err) {
      alert("読み込みに失敗しました: " + err.message);
    }
  }

  els.btnOpenBackup.addEventListener("click", openBackupModal);
  els.btnCloseBackup.addEventListener("click", closeBackupModal);
  els.backupModal.addEventListener("click", (e) => {
    if (e.target === els.backupModal) closeBackupModal();
  });

  els.btnExportJsonFile.addEventListener("click", () => {
    const json = Storage.exportJson(state);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `morning-reader-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("JSONファイルを保存しました");
  });

  els.btnCopyJson.addEventListener("click", async () => {
    const json = Storage.exportJson(state);
    try {
      await navigator.clipboard.writeText(json);
      showToast("JSONをクリップボードにコピーしました");
    } catch {
      els.importJsonText.value = json;
      els.importJsonText.select();
      showToast("下の枠に出力しました（全選択してコピーできます）");
    }
  });

  els.importJsonFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      applyImportedState(String(reader.result || ""));
      els.importJsonFile.value = "";
    };
    reader.readAsText(file);
  });

  els.btnImportJsonText.addEventListener("click", () => {
    const text = els.importJsonText.value.trim();
    if (!text) {
      showToast("JSONテキストを貼り付けてください");
      return;
    }
    applyImportedState(text);
  });

  /* ----- クラウド同期（Supabase）UI & 自動同期ロジック ----- */
  let progressSyncTimer = null;
  function syncProgressDebounced(article) {
    if (!Cloud.getUser() || !article) return;
    clearTimeout(progressSyncTimer);
    progressSyncTimer = setTimeout(() => {
      Cloud.upsertArticle(article);
    }, 800);
  }

  let settingsSyncTimer = null;
  function syncSettingsDebounced() {
    if (!Cloud.getUser()) return;
    clearTimeout(settingsSyncTimer);
    settingsSyncTimer = setTimeout(() => {
      Cloud.upsertSettings(state.settings, state.customGuides || [], state.customLogos || []);
    }, 500);
  }

  function showAuthMessage(text) {
    if (!text) {
      els.authMessage.textContent = "";
      els.authMessage.classList.remove("visible");
      return;
    }
    els.authMessage.textContent = text;
    els.authMessage.classList.add("visible");
  }

  function updateCloudUI({ status, user, lastSyncedAt }) {
    const signedIn = status === "signed_in" && Boolean(user);
    els.btnOpenCloud.classList.toggle("synced", signedIn);
    els.cloudBtnLabel.textContent = signedIn ? "同期ON" : (status === "offline" ? "オフライン" : "同期");
    els.cloudLoggedOutView.style.display = signedIn ? "none" : "block";
    els.cloudLoggedInView.style.display = signedIn ? "block" : "none";

    if (signedIn) {
      els.cloudUserEmail.textContent = user.email || "";
      els.cloudSyncStatus.textContent = lastSyncedAt
        ? `最終同期：${lastSyncedAt.toLocaleTimeString("ja-JP")}`
        : "接続中…";
    }
  }

  let isSyncing = false;
  let lastPullTimestamp = 0;

  async function syncFromCloud({ silent = false } = {}) {
    if (!Cloud.getUser() || isSyncing) return;
    isSyncing = true;
    try {
      const remote = await Cloud.pullAll();
      if (!remote) return;

      const remoteEmpty =
        remote.articles.length === 0 &&
        remote.notes.length === 0 &&
        remote.todos.length === 0;

      if (remoteEmpty) {
        // 初回ログイン時：この端末のデータをそのままクラウドへ初期アップロード
        await Cloud.pushAll(state);
        if (!silent) showToast("この端末のデータをクラウドへ初回同期しました");
      } else {
        // ローカルにしかない独自記事（sample-1除く）を消さずにクラウドへマージ
        const remoteIds = new Set(remote.articles.map((a) => a.id));
        const localOnlyArticles = state.articles.filter(
          (a) => a.id !== "sample-1" && !remoteIds.has(a.id)
        );
        for (const extra of localOnlyArticles) {
          await Cloud.upsertArticle(extra);
        }

        const mergedArticles = [...localOnlyArticles, ...remote.articles];
        const prevArticleId = state.currentArticleId;
        state.articles = mergedArticles;
        state.notes = remote.notes;
        state.todos = remote.todos;
        if (remote.settings) {
          state.settings = { ...state.settings, ...remote.settings };
        }
        if (Array.isArray(remote.customGuides)) {
          state.customGuides = remote.customGuides;
        }
        if (Array.isArray(remote.customLogos)) {
          state.customLogos = remote.customLogos;
        }
        state.currentArticleId = mergedArticles.some((a) => a.id === prevArticleId)
          ? prevArticleId
          : (mergedArticles[0]?.id || null);

        Storage.save(state);
        applySettings();
        renderArticleList();
        renderNotes();
        renderTodos();
        renderGuide();
        renderCurrentArticle();
        checkReminders();
        if (!silent) showToast("クラウドから最新データを同期しました");
      }

      lastPullTimestamp = Date.now();
      updateCloudUI({
        status: "signed_in",
        user: Cloud.getUser(),
        lastSyncedAt: Cloud.getLastSyncedAt()
      });
    } catch (err) {
      console.warn("Cloud sync error:", err);
      if (!silent) showToast("同期に失敗しました：" + (err.message || "通信エラー"));
    } finally {
      isSyncing = false;
    }
  }

  function openCloudModal() {
    showAuthMessage("");
    els.cloudModal.classList.add("open");
    els.cloudModal.setAttribute("aria-hidden", "false");
    if (Cloud.getUser()) {
      loadIngestTokenUI();
    }
  }

  async function loadIngestTokenUI() {
    try {
      const token = await Cloud.getIngestToken();
      els.ingestTokenDisplay.value = token || "";
    } catch (err) {
      els.ingestTokenDisplay.value = "";
      console.warn("loadIngestTokenUI:", err);
    }
  }

  function closeCloudModal() {
    els.cloudModal.classList.remove("open");
    els.cloudModal.setAttribute("aria-hidden", "true");
  }

  els.btnOpenCloud.addEventListener("click", openCloudModal);
  els.btnCloseCloud.addEventListener("click", closeCloudModal);
  els.cloudModal.addEventListener("click", (e) => {
    if (e.target === els.cloudModal) closeCloudModal();
  });

  els.btnSignIn.addEventListener("click", async () => {
    const email = els.authEmail.value.trim();
    const password = els.authPassword.value;
    if (!email || !password) {
      showAuthMessage("メールアドレスとパスワードを入力してください。");
      return;
    }
    showAuthMessage("ログイン中…");
    try {
      await Cloud.signIn(email, password);
      showAuthMessage("");
      els.authPassword.value = "";
      await syncFromCloud({ silent: false });
      closeCloudModal();
    } catch (err) {
      showAuthMessage("ログイン失敗：" + (err.message || "メールまたはパスワードを確認してください"));
    }
  });

  els.btnSignUp.addEventListener("click", async () => {
    const email = els.authEmail.value.trim();
    const password = els.authPassword.value;
    if (!email || password.length < 6) {
      showAuthMessage("メールアドレスと6文字以上のパスワードを入力してください。");
      return;
    }
    showAuthMessage("アカウント作成中…");
    try {
      const data = await Cloud.signUp(email, password);
      if (data?.session) {
        showAuthMessage("");
        els.authPassword.value = "";
        await syncFromCloud({ silent: false });
        closeCloudModal();
      } else {
        showAuthMessage("確認メールを送信しました！メール内のリンクをクリックしてから「ログイン」を押してください。");
      }
    } catch (err) {
      showAuthMessage("登録失敗：" + (err.message || "入力内容を確認してください"));
    }
  });

  els.btnSyncPull.addEventListener("click", () => syncFromCloud({ silent: false }));

  els.btnSyncPush.addEventListener("click", async () => {
    try {
      await Cloud.pushAll(state);
      updateCloudUI({
        status: "signed_in",
        user: Cloud.getUser(),
        lastSyncedAt: Cloud.getLastSyncedAt()
      });
      showToast("この端末のデータをクラウドへ反映しました");
    } catch (err) {
      showToast("反映に失敗しました：" + (err.message || "通信エラー"));
    }
  });

  els.btnGenerateToken.addEventListener("click", async () => {
    const existing = els.ingestTokenDisplay.value;
    if (existing && !confirm("新しいトークンを再発行しますか？（古いトークンは使えなくなります）")) {
      return;
    }
    try {
      const token = await Cloud.regenerateIngestToken();
      els.ingestTokenDisplay.value = token;
      showToast("外部連携トークンを発行しました");
    } catch (err) {
      alert("トークン発行に失敗しました（先に step3_ingest_api.sql を実行してください）:\n" + (err.message || err));
    }
  });

  els.btnCopyToken.addEventListener("click", async () => {
    const token = els.ingestTokenDisplay.value.trim();
    if (!token) {
      showToast("先に「トークン発行」を押してください");
      return;
    }
    try {
      await navigator.clipboard.writeText(token);
      showToast("トークンをコピーしました");
    } catch {
      els.ingestTokenDisplay.select();
      showToast("枠内を選択しました（コピーしてください）");
    }
  });

  els.btnSignOut.addEventListener("click", async () => {
    const clearLocal = els.chkClearOnSignOut.checked;
    try {
      await Cloud.signOut();
      if (clearLocal) {
        Storage.clear();
        state = Storage.createInitialState();
        applySettings();
        renderArticleList();
        renderNotes();
        renderTodos();
        renderCurrentArticle();
        showToast("ログアウトし、このブラウザのデータを消去しました");
      } else {
        showToast("ログアウトしました");
      }
      closeCloudModal();
    } catch (err) {
      showToast("ログアウトエラー：" + err.message);
    }
  });

  // アプリやタブに戻ったとき、10秒以上経っていれば自動で最新データを取得
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      checkReminders();
      if (Cloud.getUser() && Date.now() - lastPullTimestamp > 10000) {
        syncFromCloud({ silent: true });
      }
    }
  });

  Cloud.init((info) => {
    updateCloudUI(info);
    if (info.status === "signed_in" && (info.event === "INITIAL_SESSION" || info.event === "SIGNED_IN")) {
      syncFromCloud({ silent: true });
    }
  });

  /* ----- 英会話（通訳ガイドQ&A & 人生のロゴス & 日英対訳まとめ） ----- */
  function getAllGuideItems() {
    return [...(state.customGuides || []), ...Guide.DEFAULT_GUIDE_ITEMS];
  }

  function getAllLogosItems() {
    return [...(state.customLogos || []), ...(Logos?.DEFAULT_LOGOS_ITEMS || [])];
  }

  function renderGuide() {
    renderGuideTags();
    renderGuideQaList();
    renderLogosList();
    renderBilingualList();
  }

  let editingLogosId = null;

  function openEditLogosModal(item) {
    editingLogosId = item.id;
    els.editLogosAuthor.value = item.author || "";
    els.editLogosJa.value = item.ja || "";
    els.editLogosEn.value = item.en || "";
    els.editLogosNote.value = item.note || "";
    els.editLogosModal.classList.add("open");
    els.editLogosModal.setAttribute("aria-hidden", "false");
  }

  function closeEditLogosModal() {
    editingLogosId = null;
    els.editLogosModal.classList.remove("open");
    els.editLogosModal.setAttribute("aria-hidden", "true");
  }

  els.btnCloseEditLogos.addEventListener("click", closeEditLogosModal);
  els.btnCancelEditLogos.addEventListener("click", closeEditLogosModal);
  els.editLogosModal.addEventListener("click", (e) => {
    if (e.target === els.editLogosModal) closeEditLogosModal();
  });

  els.btnSaveEditLogos.addEventListener("click", () => {
    const item = (state.customLogos || []).find((x) => x.id === editingLogosId);
    if (!item) return;
    const ja = els.editLogosJa.value.trim();
    const en = els.editLogosEn.value.trim();
    if (!ja) {
      showToast("名言（日本語）を入力してください");
      return;
    }
    item.author = els.editLogosAuthor.value.trim() || "人生のロゴス";
    item.ja = ja;
    item.en = en;
    item.note = els.editLogosNote.value.trim();
    Storage.save(state);
    syncSettingsDebounced();
    renderLogosList();
    renderBilingualList();
    closeEditLogosModal();
    showToast("名言を更新しました");
  });

  function renderLogosList() {
    const allItems = getAllLogosItems();
    if (els.countLogos) els.countLogos.textContent = allItems.length;

    const q = currentLogosQuery.trim().toLowerCase();
    const filtered = allItems.filter((item) => {
      if (!q) return true;
      return (
        (item.author || "").toLowerCase().includes(q) ||
        (item.ja || "").toLowerCase().includes(q) ||
        (item.en || "").toLowerCase().includes(q) ||
        (item.note || "").toLowerCase().includes(q)
      );
    });

    els.logosList.innerHTML = "";
    if (filtered.length === 0) {
      els.logosList.innerHTML = `<div class="card" style="color:var(--text-sub);font-size:13px;">該当する名言がありません。「＋ 名言を追加」から執行草舟『人生のロゴス』のお気に入りを追加できます。</div>`;
      return;
    }

    filtered.forEach((item) => {
      const isCustom = String(item.id || "").startsWith("custom-logos-");
      const vocabList = item.vocab || [];
      const grammarList = item.grammar || [];
      const totalStudy = vocabList.length + grammarList.length;

      const vocabHtml = vocabList
        .map(
          (v) => `
          <div class="phrase-row">
            <div class="phrase-text">
              <div class="phrase-en">${Parser.escapeHtml(v.en)}</div>
              <div class="phrase-ja">${Parser.escapeHtml(v.ja)}</div>
              ${v.detail ? `<div class="phrase-detail">${Parser.escapeHtml(v.detail)}</div>` : ""}
            </div>
            <div class="note-actions">
              <button class="speak-btn" data-speak="${Parser.escapeHtml(v.en)}">🔊</button>
              <button class="speak-btn" data-save-logos-en="${Parser.escapeHtml(v.en)}" data-save-logos-ja="${Parser.escapeHtml(v.ja + (v.detail ? " / " + v.detail : ""))}">＋メモ</button>
            </div>
          </div>`
        )
        .join("");

      const grammarHtml = grammarList
        .map(
          (gr) => `
          <div class="grammar-row">
            <div class="grammar-pattern">${Parser.escapeHtml(gr.pattern)}</div>
            <div class="grammar-detail">${Parser.escapeHtml(gr.detail)}</div>
          </div>`
        )
        .join("");

      const studyBlock = totalStudy > 0
        ? `
        <details class="guide-study-details" open>
          <summary><span>📚 単語・構文・文法解説（${totalStudy}件）</span><span>▾</span></summary>
          ${vocabHtml ? `<div class="study-section-label">📘 重要単語・熟語 (${vocabList.length})</div><div class="guide-phrases">${vocabHtml}</div>` : ""}
          ${grammarHtml ? `<div class="study-section-label">🧩 構文・文法ポイント (${grammarList.length})</div><div class="guide-phrases">${grammarHtml}</div>` : ""}
        </details>`
        : "";

      const hasEn = Boolean(item.en && item.en.trim());
      const card = document.createElement("div");
      card.className = "logos-card";
      card.innerHTML = `
        <div class="guide-card-head">
          <span class="tag-chip">${Parser.escapeHtml(item.author || "人生のロゴス")}</span>
          <div class="note-actions">
            ${hasEn ? `<button class="speak-btn" data-speak="${Parser.escapeHtml(item.en)}">🔊 発音</button>` : ""}
            ${hasEn ? `<button class="speak-btn" data-speak="${Parser.escapeHtml(item.en)}" data-speak-repeat="1" title="この名言を繰り返し再生">🔁</button>` : ""}
            ${hasEn ? `<button class="speak-btn" data-save-logos-en="${Parser.escapeHtml(item.en)}" data-save-logos-ja="${Parser.escapeHtml(item.ja + "（" + (item.author || "人生のロゴス") + "）")}">＋メモ</button>` : ""}
            ${isCustom ? `<button class="article-delete-btn" data-edit-logos="${item.id}" style="color:var(--accent);">✏️ 編集</button>` : ""}
            ${isCustom ? `<button class="article-delete-btn" data-delete-logos="${item.id}">削除</button>` : ""}
          </div>
        </div>
        <div class="logos-quote-ja${maskClassFor("ja")}">「${Parser.escapeHtml(item.ja)}」</div>
        ${hasEn ? `<div class="logos-quote-en${maskClassFor("en")}">“${Parser.escapeHtml(item.en)}”</div>` : `<div style="font-size:12px;color:var(--text-sub);">（英訳未入力 — ✏️ 編集からいつでも追記できます）</div>`}
        ${item.note ? `<div class="bilingual-detail">📝 ${Parser.escapeHtml(item.note)}</div>` : ""}
        ${studyBlock}
      `;
      els.logosList.appendChild(card);
    });

    bindMaskReveal(els.logosList);
    bindSpeakButtons(els.logosList);

    els.logosList.querySelectorAll("[data-save-logos-en]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const newNote = {
          id: "note-" + Date.now(),
          term: btn.dataset.saveLogosEn,
          category: "英語フレーズ",
          meaning: btn.dataset.saveLogosJa || "",
          sourceTitle: "人生のロゴス",
          createdAt: new Date().toISOString().slice(0, 10)
        };
        state.notes.unshift(newNote);
        Storage.save(state);
        Cloud.upsertNote(newNote);
        renderNotes();
        showToast("用語・メモに保存しました");
      });
    });

    els.logosList.querySelectorAll("[data-edit-logos]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = (state.customLogos || []).find((x) => x.id === btn.dataset.editLogos);
        if (item) openEditLogosModal(item);
      });
    });

    els.logosList.querySelectorAll("[data-delete-logos]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteLogos;
        if (!confirm("この名言を削除しますか？")) return;
        state.customLogos = (state.customLogos || []).filter((x) => x.id !== id);
        Storage.save(state);
        syncSettingsDebounced();
        renderLogosList();
        renderBilingualList();
        showToast("名言を削除しました");
      });
    });
  }

  function renderGuideTags() {
    const items = getAllGuideItems();
    const tags = ["all", ...new Set(items.map((g) => g.tag).filter(Boolean))];
    if (!tags.includes(currentGuideTag)) currentGuideTag = "all";
    els.guideTagFilter.innerHTML = tags
      .map(
        (t) =>
          `<button class="pill-btn ${t === currentGuideTag ? "active" : ""}" data-guide-tag="${Parser.escapeHtml(t)}">${t === "all" ? "すべて" : Parser.escapeHtml(t)}</button>`
      )
      .join("");

    els.guideTagFilter.querySelectorAll("[data-guide-tag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentGuideTag = btn.dataset.guideTag;
        renderGuideTags();
        renderGuideQaList();
      });
    });
  }

  function maskClassFor(lang) {
    if (currentStudyMode === "ja-only" && lang === "en") return " study-mask";
    if (currentStudyMode === "en-only" && lang === "ja") return " study-mask";
    return "";
  }

  function bindMaskReveal(container) {
    container.querySelectorAll(".study-mask").forEach((el) => {
      el.addEventListener("click", () => el.classList.toggle("revealed"));
    });
  }

  function renderGuideQaList() {
    const items = getAllGuideItems().filter(
      (g) => currentGuideTag === "all" || g.tag === currentGuideTag
    );
    els.guideQaList.innerHTML = "";

    items.forEach((g) => {
      const isCustom = String(g.id || "").startsWith("custom-guide-");
      const card = document.createElement("div");
      card.className = "guide-card";
      const vocabList = g.vocab || g.phrases || [];
      const grammarList = g.grammar || [];
      const totalNotesCount = vocabList.length + grammarList.length;

      const vocabHtml = vocabList
        .map(
          (p) => `
          <div class="phrase-row">
            <div class="phrase-text">
              <div class="phrase-en${maskClassFor("en")}">${Parser.escapeHtml(p.en)}</div>
              <div class="phrase-ja${maskClassFor("ja")}">${Parser.escapeHtml(p.ja)}</div>
              ${p.detail ? `<div class="phrase-detail">${Parser.escapeHtml(p.detail)}</div>` : ""}
            </div>
            <div class="note-actions">
              <button class="speak-btn" data-speak="${Parser.escapeHtml(p.en)}">🔊</button>
              <button class="speak-btn" data-save-phrase-en="${Parser.escapeHtml(p.en)}" data-save-phrase-ja="${Parser.escapeHtml(p.ja + (p.detail ? " / " + p.detail : ""))}">＋メモ</button>
            </div>
          </div>`
        )
        .join("");

      const grammarHtml = grammarList
        .map(
          (gr) => `
          <div class="grammar-row">
            <div class="grammar-pattern">${Parser.escapeHtml(gr.pattern)}</div>
            <div class="grammar-detail">${Parser.escapeHtml(gr.detail)}</div>
          </div>`
        )
        .join("");

      const studyBlockHtml = totalNotesCount > 0
        ? `
        <details class="guide-study-details" open>
          <summary><span>📚 語彙・熟語・構文・文法の詳細解説（${totalNotesCount}件）</span><span>▾</span></summary>
          ${vocabHtml ? `<div class="study-section-label">📘 重要単語・熟語 (${vocabList.length})</div><div class="guide-phrases">${vocabHtml}</div>` : ""}
          ${grammarHtml ? `<div class="study-section-label">🧩 構文・文法ポイント (${grammarList.length})</div><div class="guide-phrases">${grammarHtml}</div>` : ""}
        </details>`
        : "";

      card.innerHTML = `
        <div class="guide-card-head">
          <span class="tag-chip">${Parser.escapeHtml(g.tag || "ガイド")}</span>
          <div class="note-actions">
            <button class="speak-btn" data-speak="${Parser.escapeHtml(g.answerEn)}">🔊 ガイド回答</button>
            <button class="speak-btn" data-speak="${Parser.escapeHtml(g.answerEn)}" data-speak-repeat="1" title="ガイド回答を繰り返し再生">🔁</button>
            ${isCustom ? `<button class="article-delete-btn" data-delete-guide="${g.id}">削除</button>` : ""}
          </div>
        </div>

        <div class="guide-bubble tourist">
          <div class="guide-role">
            <span>🧳 観光客の質問</span>
            <button class="speak-btn" data-speak="${Parser.escapeHtml(g.questionEn)}">🔊 質問</button>
          </div>
          <div class="guide-en${maskClassFor("en")}">${Parser.escapeHtml(g.questionEn)}</div>
          <div class="guide-ja${maskClassFor("ja")}">${Parser.escapeHtml(g.questionJa)}</div>
        </div>

        <div class="guide-bubble host">
          <div class="guide-role">
            <span>🎙️ 有能な通訳ガイドの回答</span>
          </div>
          <div class="guide-en${maskClassFor("en")}">${Parser.escapeHtml(g.answerEn)}</div>
          <div class="guide-ja${maskClassFor("ja")}">${Parser.escapeHtml(g.answerJa)}</div>
        </div>

        ${studyBlockHtml}
        ${g.tip ? `<div class="guide-tip">💡 <strong>視点転換のコツ：</strong>${Parser.escapeHtml(g.tip)}</div>` : ""}
      `;
      els.guideQaList.appendChild(card);
    });

    bindMaskReveal(els.guideQaList);
    bindSpeakButtons(els.guideQaList);

    els.guideQaList.querySelectorAll("[data-save-phrase-en]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const newNote = {
          id: "note-" + Date.now(),
          term: btn.dataset.savePhraseEn,
          category: "英語フレーズ",
          meaning: btn.dataset.savePhraseJa || "",
          sourceTitle: "通訳ガイドQ&A",
          createdAt: new Date().toISOString().slice(0, 10)
        };
        state.notes.unshift(newNote);
        Storage.save(state);
        Cloud.upsertNote(newNote);
        renderNotes();
        renderBilingualList();
        showToast("用語・メモに保存しました");
      });
    });

    els.guideQaList.querySelectorAll("[data-delete-guide]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteGuide;
        if (!confirm("このカスタムQ&Aを削除しますか？")) return;
        state.customGuides = (state.customGuides || []).filter((g) => g.id !== id);
        Storage.save(state);
        syncSettingsDebounced();
        renderGuide();
        showToast("Q&Aを削除しました");
      });
    });
  }

  function renderBilingualList() {
    const allPairs = Guide.buildBilingualSummary(
      state.articles,
      state.notes,
      state.customGuides,
      getAllLogosItems()
    );
    if (els.countBilingual) els.countBilingual.textContent = allPairs.length;

    const q = currentBiQuery.trim().toLowerCase();
    const filtered = allPairs.filter((p) => {
      if (currentBiFilter !== "all" && p.sourceType !== currentBiFilter) return false;
      if (!q) return true;
      return (
        p.en.toLowerCase().includes(q) ||
        p.ja.toLowerCase().includes(q) ||
        (p.sourceLabel || "").toLowerCase().includes(q)
      );
    });

    els.bilingualList.innerHTML = "";
    if (filtered.length === 0) {
      els.bilingualList.innerHTML = `<div class="card" style="color:var(--text-sub);font-size:13px;">該当する日英対訳が見つかりません。記事に英語と日本語の対訳が含まれていると自動でここにまとまります。</div>`;
      return;
    }

    filtered.forEach((pair) => {
      const card = document.createElement("div");
      card.className = "bilingual-card";

      const vocabList = pair.vocab || [];
      const grammarList = pair.grammar || [];
      const extraCount = vocabList.length + grammarList.length;

      const vocabHtml = vocabList
        .map(
          (v) => `
          <div class="phrase-row">
            <div class="phrase-text">
              <div class="phrase-en">${Parser.escapeHtml(v.en)}</div>
              <div class="phrase-ja">${Parser.escapeHtml(v.ja)}</div>
              ${v.detail ? `<div class="phrase-detail">${Parser.escapeHtml(v.detail)}</div>` : ""}
            </div>
            <div class="note-actions">
              <button class="speak-btn" data-speak="${Parser.escapeHtml(v.en)}">🔊</button>
              <button class="speak-btn" data-save-bi-en="${Parser.escapeHtml(v.en)}" data-save-bi-ja="${Parser.escapeHtml(v.ja + (v.detail ? " / " + v.detail : ""))}">＋メモ</button>
            </div>
          </div>`
        )
        .join("");

      const grammarHtml = grammarList
        .map(
          (gr) => `
          <div class="grammar-row">
            <div class="grammar-pattern">${Parser.escapeHtml(gr.pattern)}</div>
            <div class="grammar-detail">${Parser.escapeHtml(gr.detail)}</div>
          </div>`
        )
        .join("");

      const detailsBlock = extraCount > 0
        ? `
        <details class="guide-study-details" ${pair.sourceType === "article" ? "open" : ""}>
          <summary><span>📚 単語・構文・文法解説（${extraCount}件）</span><span>▾</span></summary>
          ${vocabHtml ? `<div class="study-section-label">📘 重要単語・熟語 (${vocabList.length})</div><div class="guide-phrases">${vocabHtml}</div>` : ""}
          ${grammarHtml ? `<div class="study-section-label">🧩 構文・文法ポイント (${grammarList.length})</div><div class="guide-phrases">${grammarHtml}</div>` : ""}
          ${pair.tip ? `<div class="guide-tip" style="margin-top:8px;">💡 <strong>視点転換のコツ：</strong>${Parser.escapeHtml(pair.tip)}</div>` : ""}
        </details>`
        : "";

      card.innerHTML = `
        <div class="bilingual-meta">
          <span class="tag-chip">${Parser.escapeHtml(pair.sourceLabel)}</span>
          <div class="note-actions">
            <button class="speak-btn" data-speak="${Parser.escapeHtml(pair.en)}">🔊 発音</button>
            <button class="speak-btn" data-speak="${Parser.escapeHtml(pair.en)}" data-speak-repeat="1" title="この英文を繰り返し再生">🔁</button>
            ${pair.articleId ? `<button class="speak-btn" data-open-bi-article="${pair.articleId}">📖 記事を開く</button>` : ""}
            <button class="speak-btn" data-save-bi-en="${Parser.escapeHtml(pair.en)}" data-save-bi-ja="${Parser.escapeHtml(pair.ja + (pair.detail ? " / " + pair.detail : ""))}">＋メモ</button>
          </div>
        </div>
        <div class="bilingual-row">
          <span class="bilingual-lang-label">🇯🇵 日本語</span>
          <div class="bilingual-ja${maskClassFor("ja")}">${Parser.escapeHtml(pair.ja)}</div>
        </div>
        <div class="bilingual-row">
          <span class="bilingual-lang-label">🇬🇧 英語</span>
          <div class="guide-en${maskClassFor("en")}">${Parser.escapeHtml(pair.en)}</div>
        </div>
        ${pair.detail ? `<div class="bilingual-detail">💡 ${Parser.escapeHtml(pair.detail)}</div>` : ""}
        ${detailsBlock}
      `;
      els.bilingualList.appendChild(card);
    });

    bindMaskReveal(els.bilingualList);
    bindSpeakButtons(els.bilingualList);

    els.bilingualList.querySelectorAll("[data-open-bi-article]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.currentArticleId = btn.dataset.openBiArticle;
        Storage.save(state);
        renderArticleList();
        switchView("reader");
        renderCurrentArticle();
      });
    });

    els.bilingualList.querySelectorAll("[data-save-bi-en]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const newNote = {
          id: "note-" + Date.now(),
          term: btn.dataset.saveBiEn,
          category: "英語フレーズ",
          meaning: btn.dataset.saveBiJa || "",
          sourceTitle: "日英対訳まとめ",
          createdAt: new Date().toISOString().slice(0, 10)
        };
        state.notes.unshift(newNote);
        Storage.save(state);
        Cloud.upsertNote(newNote);
        renderNotes();
        showToast("用語・メモに保存しました");
      });
    });
  }

  els.guideSubTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentGuideSubtab = btn.dataset.guideSubtab;
      els.guideSubTabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      els.guidePanelQa.style.display = currentGuideSubtab === "qa" ? "flex" : "none";
      els.guidePanelLogos.style.display = currentGuideSubtab === "logos" ? "flex" : "none";
      els.guidePanelBilingual.style.display = currentGuideSubtab === "bilingual" ? "flex" : "none";
      if (currentGuideSubtab === "logos") renderLogosList();
      if (currentGuideSubtab === "bilingual") renderBilingualList();
    });
  });

  els.studyModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentStudyMode = btn.dataset.studyMode;
      els.studyModeBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderGuideQaList();
      renderLogosList();
      renderBilingualList();
    });
  });

  els.btnToggleAddLogos.addEventListener("click", () => {
    const visible = els.addLogosForm.style.display !== "none";
    els.addLogosForm.style.display = visible ? "none" : "block";
  });

  els.btnCancelNewLogos.addEventListener("click", () => {
    els.addLogosForm.style.display = "none";
  });

  els.logosSearch.addEventListener("input", () => {
    currentLogosQuery = els.logosSearch.value;
    renderLogosList();
  });

  els.btnSaveNewLogos.addEventListener("click", () => {
    const ja = els.newLogosJa.value.trim();
    const en = els.newLogosEn.value.trim();
    if (!ja) {
      showToast("名言（日本語）を入力してください");
      return;
    }
    state.customLogos = state.customLogos || [];
    state.customLogos.unshift({
      id: "custom-logos-" + Date.now(),
      author: els.newLogosAuthor.value.trim() || "執行草舟『人生のロゴス』",
      ja,
      en,
      note: els.newLogosNote.value.trim(),
      vocab: [],
      grammar: []
    });
    Storage.save(state);
    syncSettingsDebounced();
    els.newLogosAuthor.value = "";
    els.newLogosJa.value = "";
    els.newLogosEn.value = "";
    els.newLogosNote.value = "";
    els.addLogosForm.style.display = "none";
    renderLogosList();
    renderBilingualList();
    showToast("「人生のロゴス」に名言を追加しました");
  });

  els.btnSendLogosToReader.addEventListener("click", () => {
    const items = getAllLogosItems();
    const today = new Date().toISOString().slice(0, 10);
    const md = [
      "# 人生のロゴス — 名言 & 英訳コレクション",
      "",
      "> 執行草舟『人生のロゴス』およびお気に入りから集めた魂の言葉と英訳集です。",
      ""
    ];
    items.forEach((item, idx) => {
      md.push(`## ${idx + 1}. ${item.author || "名言"}`);
      md.push(`> **「${item.ja}」**`);
      md.push("");
      md.push(`*“${item.en}”*`);
      if (item.note) {
        md.push("");
        md.push(`📝 ${item.note}`);
      }
      if (item.vocab?.length) {
        md.push("");
        md.push("| 重要語彙 | 意味・ニュアンス |");
        md.push("|---|---|");
        item.vocab.forEach((v) => md.push(`| **${v.en}** | ${(v.ja + (v.detail ? " — " + v.detail : "")).replace(/\|/g, "／")} |`));
      }
      if (item.grammar?.length) {
        md.push("");
        item.grammar.forEach((gr) => md.push(`- **${gr.pattern}**：${gr.detail}`));
      }
      md.push("");
      md.push("---");
      md.push("");
    });

    const newArticle = {
      id: "art-logos-" + Date.now(),
      title: "人生のロゴス — 名言 & 英訳コレクション",
      createdAt: today,
      markdown: md.join("\n"),
      highlights: [],
      progress: 0,
      source: "guide"
    };
    state.articles.unshift(newArticle);
    state.currentArticleId = newArticle.id;
    Storage.save(state);
    Cloud.upsertArticle(newArticle);
    renderArticleList();
    switchView("reader");
    renderCurrentArticle(0);
    showToast("「人生のロゴス」をリーダー記事に追加しました");
  });

  /* ----- 英語音声コントロール（0.7x基本・リピート・途中停止・高品質音声選択） ----- */
  function syncSpeechRateUI() {
    els.speechRateBtns.forEach((b) => {
      const rate = Number(b.dataset.speechRate);
      b.classList.toggle("active", Math.abs(rate - currentSpeechRate) < 0.02);
    });
  }

  function syncSpeechButtonsUI(pbState) {
    const stateInfo = pbState || Guide.getPlaybackState();
    currentSpeechRepeat = Boolean(stateInfo.repeating);

    if (els.btnToggleRepeat) {
      els.btnToggleRepeat.classList.toggle("active", currentSpeechRepeat);
      els.btnToggleRepeat.textContent = currentSpeechRepeat ? "🔁 リピートON" : "🔁 リピート";
    }
    if (els.btnStopSpeech) {
      els.btnStopSpeech.classList.toggle("is-playing", Boolean(stateInfo.playing));
    }

    document.querySelectorAll("#view-guide [data-speak]").forEach((btn) => {
      const isRepeatBtn = btn.dataset.speakRepeat === "1";
      const isSameText = Boolean(stateInfo.playing && stateInfo.text && btn.dataset.speak === stateInfo.text);
      if (!btn.dataset.origLabel) {
        btn.dataset.origLabel = btn.textContent;
      }
      if (isRepeatBtn) {
        const active = isSameText && stateInfo.repeating;
        btn.classList.toggle("is-playing", active);
        btn.textContent = active ? "⏹" : btn.dataset.origLabel;
      } else {
        btn.classList.toggle("is-playing", isSameText);
        btn.textContent = isSameText ? "⏹ 停止" : btn.dataset.origLabel;
      }
    });
  }

  function bindSpeakButtons(container) {
    container.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.dataset.origLabel = btn.textContent;
      btn.addEventListener("click", () => {
        const text = btn.dataset.speak || "";
        const isRepeatBtn = btn.dataset.speakRepeat === "1";
        const pb = Guide.getPlaybackState();

        // 同じ英文が再生中ならタップで即停止（リピートボタン押下で非リピート中だった場合はリピートへ切替）
        if (pb.playing && pb.text === text && (!isRepeatBtn || pb.repeating)) {
          Guide.stopSpeaking();
          return;
        }

        const useRepeat = isRepeatBtn ? true : currentSpeechRepeat;
        if (isRepeatBtn && !currentSpeechRepeat) {
          currentSpeechRepeat = true;
          Guide.setRepeatMode(true);
        }

        if (!Guide.speakEnglish(text, { rate: currentSpeechRate, repeat: useRepeat })) {
          showToast("このブラウザは音声読み上げに対応していません");
        }
      });
    });
    syncSpeechButtonsUI(Guide.getPlaybackState());
  }

  function populateVoiceSelect(voices) {
    if (!els.speechVoiceSelect) return;
    const list = voices && voices.length ? voices : Guide.getEnglishVoices();
    const saved = Guide.getSelectedVoiceName();
    const topAutoName = list.length ? list[0].name : "標準";

    els.speechVoiceSelect.innerHTML = "";
    const autoOpt = document.createElement("option");
    autoOpt.value = "auto";
    autoOpt.textContent = `🎙 自動 (${topAutoName})`;
    els.speechVoiceSelect.appendChild(autoOpt);

    list.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.name;
      opt.textContent = item.label;
      els.speechVoiceSelect.appendChild(opt);
    });

    if (saved !== "auto" && list.some((item) => item.name === saved)) {
      els.speechVoiceSelect.value = saved;
    } else {
      els.speechVoiceSelect.value = "auto";
    }
  }

  Guide.onStateChange(syncSpeechButtonsUI);
  Guide.onVoicesReady(populateVoiceSelect);
  populateVoiceSelect();
  syncSpeechRateUI();

  els.speechRateBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentSpeechRate = Number(btn.dataset.speechRate || 0.7);
      try {
        localStorage.setItem(SPEECH_RATE_STORAGE_KEY, String(currentSpeechRate));
      } catch {}
      syncSpeechRateUI();
      Guide.updatePlaybackRate(currentSpeechRate);
      // 再生中なら新しい速度ですぐ聞き直せるように切り替え
      const pb = Guide.getPlaybackState();
      if (pb.playing && pb.text) {
        Guide.speakEnglish(pb.text, { rate: currentSpeechRate, repeat: pb.repeating });
      }
    });
  });

  if (els.btnToggleRepeat) {
    els.btnToggleRepeat.addEventListener("click", () => {
      const next = !Guide.getRepeatMode();
      currentSpeechRepeat = next;
      Guide.setRepeatMode(next);
      const pb = Guide.getPlaybackState();
      if (next && !pb.playing && pb.lastSpokenText) {
        Guide.speakEnglish(pb.lastSpokenText, { rate: currentSpeechRate, repeat: true });
        showToast("直前の英文をリピート再生します");
      } else {
        showToast(next ? "リピートON（繰り返し再生します）" : "リピートOFF");
      }
    });
  }

  els.btnStopSpeech.addEventListener("click", () => {
    Guide.stopSpeaking();
  });

  if (els.speechVoiceSelect) {
    els.speechVoiceSelect.addEventListener("change", () => {
      const chosen = els.speechVoiceSelect.value || "auto";
      Guide.setSelectedVoiceName(chosen);
      const best = Guide.getBestVoice();
      showToast(`音声を「${best ? best.name : "自動"}」に設定しました`);
      Guide.speakEnglish("Hello! This voice sounds clear and natural.", {
        rate: currentSpeechRate,
        repeat: false
      });
    });
  }

  window.addEventListener("beforeunload", () => Guide.stopSpeaking());

  els.btnToggleAddGuide.addEventListener("click", () => {
    const visible = els.addGuideForm.style.display !== "none";
    els.addGuideForm.style.display = visible ? "none" : "block";
  });

  els.btnCancelNewGuide.addEventListener("click", () => {
    els.addGuideForm.style.display = "none";
  });

  els.btnSaveNewGuide.addEventListener("click", () => {
    const qEn = els.newGuideQEn.value.trim();
    const aEn = els.newGuideAEn.value.trim();
    if (!qEn || !aEn) {
      showToast("質問（英語）と回答（英語）を入力してください");
      return;
    }
    state.customGuides = state.customGuides || [];
    state.customGuides.unshift({
      id: "custom-guide-" + Date.now(),
      tag: els.newGuideTag.value.trim() || "オリジナル",
      questionEn: qEn,
      questionJa: els.newGuideQJa.value.trim() || "（日本語訳未入力）",
      answerEn: aEn,
      answerJa: els.newGuideAJa.value.trim() || "（日本語訳未入力）",
      phrases: [],
      tip: els.newGuideTip.value.trim()
    });
    Storage.save(state);
    syncSettingsDebounced();
    els.newGuideTag.value = "";
    els.newGuideQEn.value = "";
    els.newGuideQJa.value = "";
    els.newGuideAEn.value = "";
    els.newGuideAJa.value = "";
    els.newGuideTip.value = "";
    els.addGuideForm.style.display = "none";
    renderGuide();
    showToast("通訳ガイドQ&Aを追加しました");
  });

  els.bilingualFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentBiFilter = btn.dataset.biFilter;
      els.bilingualFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderBilingualList();
    });
  });

  els.bilingualSearch.addEventListener("input", () => {
    currentBiQuery = els.bilingualSearch.value;
    renderBilingualList();
  });

  // 通訳ガイド集を1本のリーダー記事として保存（Kindle風に見開き読書できる）
  els.btnSendGuideToReader.addEventListener("click", () => {
    const items = getAllGuideItems();
    const today = new Date().toISOString().slice(0, 10);
    const md = [
      "# 有能な通訳ガイドのユニーク英会話Q&A集",
      "",
      "> 外国人観光客からの定番の質問に、ユーモアと知性で返す通訳ガイドの回答集です。気になったフレーズは選択してハイライトや用語メモへ保存できます。",
      ""
    ];
    items.forEach((g, idx) => {
      md.push(`## ${idx + 1}. [${g.tag}] ${g.questionJa}`);
      md.push(`> **Tourist**: ${g.questionEn}`);
      md.push("");
      md.push(`**Guide**: ${g.answerEn}`);
      md.push("");
      md.push(`**日本語訳**: ${g.answerJa}`);
      const vocabItems = g.vocab || g.phrases || [];
      if (vocabItems.length) {
        md.push("");
        md.push("### 重要単語・熟語");
        md.push("| 表現 | 意味・ニュアンス |");
        md.push("|---|---|");
        vocabItems.forEach((p) => {
          const desc = (p.ja + (p.detail ? " — " + p.detail : "")).replace(/\|/g, "／");
          md.push(`| **${p.en}** | ${desc} |`);
        });
      }
      if (g.grammar?.length) {
        md.push("");
        md.push("### 構文・文法ポイント");
        g.grammar.forEach((gr) => {
          md.push(`- **${gr.pattern}**：${gr.detail}`);
        });
      }
      if (g.tip) {
        md.push("");
        md.push(`> 💡 **視点転換のコツ**: ${g.tip}`);
      }
      md.push("");
      md.push("---");
      md.push("");
    });

    const newArticle = {
      id: "art-guide-" + Date.now(),
      title: "有能な通訳ガイドのユニーク英会話Q&A集",
      createdAt: today,
      markdown: md.join("\n"),
      highlights: [],
      progress: 0,
      source: "guide"
    };
    state.articles.unshift(newArticle);
    state.currentArticleId = newArticle.id;
    Storage.save(state);
    Cloud.upsertArticle(newArticle);
    renderArticleList();
    renderBilingualList();
    switchView("reader");
    renderCurrentArticle(0);
    showToast("通訳ガイドQ&A集をリーダー記事に追加しました");
  });

  // 日英対訳まとめを1本のリーダー記事（見やすい表形式）として保存
  els.btnSendBilingualToReader.addEventListener("click", () => {
    const pairs = Guide.buildBilingualSummary(state.articles, state.notes, state.customGuides, getAllLogosItems());
    const today = new Date().toISOString().slice(0, 10);
    const md = [
      `# 日英対訳まとめ（${today}）`,
      "",
      `> 保存済み記事・通訳ガイド・用語メモからまとめた全 ${pairs.length} 件の日英対訳です。`,
      "",
      "| 日本語 | 英訳 | 出典 |",
      "|---|---|---|"
    ];
    pairs.forEach((p) => {
      const ja = p.ja.replace(/\|/g, "／").replace(/\n/g, " ");
      const en = p.en.replace(/\|/g, "／").replace(/\n/g, " ");
      const src = (p.sourceLabel || "").replace(/\|/g, "／").slice(0, 20);
      md.push(`| ${ja} | ${en} | ${src} |`);
    });

    const newArticle = {
      id: "art-bilingual-" + Date.now(),
      title: `日英対訳まとめ（${today}）`,
      createdAt: today,
      markdown: md.join("\n"),
      highlights: [],
      progress: 0,
      source: "bilingual"
    };
    state.articles.unshift(newArticle);
    state.currentArticleId = newArticle.id;
    Storage.save(state);
    Cloud.upsertArticle(newArticle);
    renderArticleList();
    switchView("reader");
    renderCurrentArticle(0);
    showToast("日英対訳まとめをリーダー記事に追加しました");
  });

  /* ----- 一番上へ戻るショートカット（全スクロール画面対応） ----- */
  let activeScrollTarget = null;

  function updateScrollTopBtn(target) {
    const top = target ? target.scrollTop : 0;
    if (top > 180) {
      activeScrollTarget = target;
      els.btnScrollTop.classList.add("visible");
    } else {
      els.btnScrollTop.classList.remove("visible");
    }
  }

  document.querySelectorAll(".panel-scroll").forEach((el) => {
    el.addEventListener("scroll", () => updateScrollTopBtn(el), { passive: true });
  });

  els.readerPaper.addEventListener("scroll", () => {
    if (state.settings.layoutMode === "scroll") {
      updateScrollTopBtn(els.readerPaper);
    }
  }, { passive: true });

  els.btnScrollTop.addEventListener("click", () => {
    if (activeScrollTarget) {
      activeScrollTarget.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  /* ----- Service Worker 登録（HTTPS / ローカルサーバー時のみ） ----- */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("ServiceWorker registration skipped:", err);
      });
    });
  }

  /* ----- 初期起動 ----- */
  applySettings();
  updateNotifButtonUI();
  renderArticleList();
  renderNotes();
  renderTodos();
  renderGuide();
  renderCurrentArticle();
  checkReminders();
})(window);
