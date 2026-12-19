/* =========================================================
   js/app.js — アプリ本体のUI制御・自動再ページング・各種操作
   ========================================================= */
(function (global) {
  const { Storage, Parser, Highlights, Cloud } = global.MorningReader;

  // 折りたたみスマホ展開時(約650〜750px)でも自然に2カラムになるしきい値
  const TWO_COL_BREAKPOINT = 640;

  let state = Storage.load();
  let currentPage = 0;
  let totalPages = 1;
  let pageStride = 0;
  let activeCols = 1;
  let currentNoteFilter = "all";
  let selectedTextCache = "";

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
    btnAddTodo: document.getElementById("btnAddTodo"),
    todoList: document.getElementById("todoList"),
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
          <button class="article-delete-btn" data-delete-note="${note.id}">削除</button>
        </div>
      `;
      els.notesGrid.appendChild(card);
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

    const sorted = [...state.todos].sort((a, b) => Number(a.done) - Number(b.done));
    sorted.forEach((todo) => {
      const row = document.createElement("div");
      row.className = "todo-item" + (todo.done ? " done" : "");
      row.innerHTML = `
        <input type="checkbox" class="todo-check" ${todo.done ? "checked" : ""} data-toggle-todo="${todo.id}" />
        <div class="todo-main">
          <div class="todo-title">${Parser.escapeHtml(todo.title)}</div>
          ${todo.due ? `<div class="todo-meta">期限：${Parser.escapeHtml(todo.due)}</div>` : ""}
        </div>
        <button class="article-delete-btn" data-delete-todo="${todo.id}">削除</button>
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
          renderTodos();
        }
      });
    });

    els.todoList.querySelectorAll("[data-delete-todo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteTodo;
        state.todos = state.todos.filter((t) => t.id !== id);
        Storage.save(state);
        Cloud.deleteTodo(id);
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
    } else {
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
    const newTodo = {
      id: "todo-" + Date.now(),
      title,
      due: els.todoDue.value || "",
      done: false
    };
    state.todos.unshift(newTodo);
    Storage.save(state);
    Cloud.upsertTodo(newTodo);
    els.todoTitle.value = "";
    els.todoDue.value = "";
    renderTodos();
    showToast("Todoを追加しました");
  });

  els.todoTitle.addEventListener("keydown", (e) => {
    if (e.key === "Enter") els.btnAddTodo.click();
  });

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
      Cloud.upsertSettings(state.settings);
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
        state.currentArticleId = mergedArticles.some((a) => a.id === prevArticleId)
          ? prevArticleId
          : (mergedArticles[0]?.id || null);

        Storage.save(state);
        applySettings();
        renderArticleList();
        renderNotes();
        renderTodos();
        renderCurrentArticle();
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
    if (document.visibilityState === "visible" && Cloud.getUser()) {
      if (Date.now() - lastPullTimestamp > 10000) {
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
  renderArticleList();
  renderNotes();
  renderTodos();
  renderCurrentArticle();
})(window);
