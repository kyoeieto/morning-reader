/* =========================================================
   js/cloud.js — Supabase クラウド同期 & 認証モジュール
   - iPhone / Android / Mac / Win の全端末自動同期
   - オフライン時は localStorage キャッシュで継続動作
   ========================================================= */
(function (global) {
  const MR = (global.MorningReader = global.MorningReader || {});

  const SUPABASE_URL = "https://jjddhfflpcvmlhmnhrlq.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fULP1VFDkZNcEH9JT5dCiQ__PflVm2m";

  let client = null;
  let currentUser = null;
  let lastSyncedAt = null;
  let onStatusChangeCb = null;

  function init(onStatusChange) {
    onStatusChangeCb = onStatusChange || null;
    if (!global.supabase || typeof global.supabase.createClient !== "function") {
      console.warn("Supabase SDK not loaded (offline mode).");
      notifyStatus("offline");
      return false;
    }
    client = global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

    client.auth.onAuthStateChange((event, session) => {
      currentUser = session?.user || null;
      notifyStatus(currentUser ? "signed_in" : "signed_out", event);
    });

    client.auth.getSession().then(({ data }) => {
      currentUser = data?.session?.user || null;
      notifyStatus(currentUser ? "signed_in" : "signed_out", "INITIAL_SESSION");
    });

    return true;
  }

  function notifyStatus(status, event) {
    if (typeof onStatusChangeCb === "function") {
      onStatusChangeCb({ status, event, user: currentUser, lastSyncedAt });
    }
  }

  function isReady() {
    return Boolean(client);
  }

  function getUser() {
    return currentUser;
  }

  function getLastSyncedAt() {
    return lastSyncedAt;
  }

  async function signUp(email, password) {
    if (!client) throw new Error("オフラインのため接続できません");
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) throw error;
    currentUser = data?.user || null;
    return data;
  }

  async function signIn(email, password) {
    if (!client) throw new Error("オフラインのため接続できません");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    currentUser = data?.user || null;
    return data;
  }

  async function signOut() {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) throw error;
    currentUser = null;
    lastSyncedAt = null;
    notifyStatus("signed_out", "SIGNED_OUT");
  }

  /* ----- 行データ ⇔ アプリ状態 変換 ----- */
  function toArticleRow(userId, a) {
    return {
      user_id: userId,
      id: a.id,
      title: a.title || "無題の記事",
      markdown: a.markdown || "",
      highlights: Array.isArray(a.highlights) ? a.highlights : [],
      progress: Number(a.progress || 0),
      created_date: a.createdAt || new Date().toISOString().slice(0, 10),
      source: a.source || "manual",
      updated_at: new Date().toISOString()
    };
  }

  function fromArticleRow(r) {
    return {
      id: r.id,
      title: r.title,
      markdown: r.markdown,
      highlights: Array.isArray(r.highlights) ? r.highlights : [],
      progress: Number(r.progress || 0),
      createdAt: r.created_date || String(r.created_at || "").slice(0, 10),
      source: r.source || "manual"
    };
  }

  function toNoteRow(userId, n) {
    return {
      user_id: userId,
      id: n.id,
      term: n.term || "",
      category: n.category || "英語フレーズ",
      meaning: n.meaning || "",
      source_title: n.sourceTitle || "",
      created_date: n.createdAt || new Date().toISOString().slice(0, 10)
    };
  }

  function fromNoteRow(r) {
    return {
      id: r.id,
      term: r.term,
      category: r.category,
      meaning: r.meaning || "",
      sourceTitle: r.source_title || "",
      createdAt: r.created_date || String(r.created_at || "").slice(0, 10)
    };
  }

  function toTodoRow(userId, t) {
    return {
      user_id: userId,
      id: t.id,
      title: t.title || "",
      due: t.due || "",
      done: Boolean(t.done)
    };
  }

  function fromTodoRow(r) {
    return {
      id: r.id,
      title: r.title,
      due: r.due || "",
      done: Boolean(r.done)
    };
  }

  /* ----- クラウドから全データ取得 ----- */
  async function pullAll() {
    if (!client || !currentUser) return null;

    const [artRes, noteRes, todoRes, setRes] = await Promise.all([
      client.from("articles").select("*").order("created_at", { ascending: false }),
      client.from("notes").select("*").order("created_at", { ascending: false }),
      client.from("todos").select("*").order("created_at", { ascending: false }),
      client.from("user_settings").select("settings").eq("user_id", currentUser.id).maybeSingle()
    ]);

    if (artRes.error) throw artRes.error;
    if (noteRes.error) throw noteRes.error;
    if (todoRes.error) throw todoRes.error;
    if (setRes.error) throw setRes.error;

    lastSyncedAt = new Date();
    notifyStatus("signed_in", "SYNCED");

    const rawSettings = setRes.data?.settings || null;
    let customGuides = null;
    let customLogos = null;
    let cleanSettings = null;
    if (rawSettings) {
      const { _customGuides, _customLogos, ...rest } = rawSettings;
      cleanSettings = rest;
      if (Array.isArray(_customGuides)) customGuides = _customGuides;
      if (Array.isArray(_customLogos)) customLogos = _customLogos;
    }

    return {
      articles: (artRes.data || []).map(fromArticleRow),
      notes: (noteRes.data || []).map(fromNoteRow),
      todos: (todoRes.data || []).map(fromTodoRow),
      customGuides,
      customLogos,
      settings: cleanSettings
    };
  }

  /* ----- ローカル全データをクラウドへ一括アップロード（初回移行・手動同期用） ----- */
  async function pushAll(state) {
    if (!client || !currentUser) return;
    const uid = currentUser.id;

    if (state.articles?.length) {
      const rows = state.articles.map((a) => toArticleRow(uid, a));
      const { error } = await client.from("articles").upsert(rows, { onConflict: "user_id,id" });
      if (error) throw error;
    }

    if (state.notes?.length) {
      const rows = state.notes.map((n) => toNoteRow(uid, n));
      const { error } = await client.from("notes").upsert(rows, { onConflict: "user_id,id" });
      if (error) throw error;
    }

    if (state.todos?.length) {
      const rows = state.todos.map((t) => toTodoRow(uid, t));
      const { error } = await client.from("todos").upsert(rows, { onConflict: "user_id,id" });
      if (error) throw error;
    }

    if (state.settings) {
      const payload = {
        ...state.settings,
        _customGuides: Array.isArray(state.customGuides) ? state.customGuides : [],
        _customLogos: Array.isArray(state.customLogos) ? state.customLogos : []
      };
      const { error } = await client
        .from("user_settings")
        .upsert({ user_id: uid, settings: payload, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (error) throw error;
    }

    lastSyncedAt = new Date();
    notifyStatus("signed_in", "SYNCED");
  }

  /* ----- 個別アイテムのリアルタイム保存・削除 ----- */
  async function upsertArticle(article) {
    if (!client || !currentUser || !article) return;
    const { error } = await client
      .from("articles")
      .upsert(toArticleRow(currentUser.id, article), { onConflict: "user_id,id" });
    if (error) console.warn("Cloud upsertArticle error:", error);
    else lastSyncedAt = new Date();
  }

  async function deleteArticle(id) {
    if (!client || !currentUser || !id) return;
    const { error } = await client
      .from("articles")
      .delete()
      .eq("user_id", currentUser.id)
      .eq("id", id);
    if (error) console.warn("Cloud deleteArticle error:", error);
  }

  async function upsertNote(note) {
    if (!client || !currentUser || !note) return;
    const { error } = await client
      .from("notes")
      .upsert(toNoteRow(currentUser.id, note), { onConflict: "user_id,id" });
    if (error) console.warn("Cloud upsertNote error:", error);
    else lastSyncedAt = new Date();
  }

  async function deleteNote(id) {
    if (!client || !currentUser || !id) return;
    const { error } = await client
      .from("notes")
      .delete()
      .eq("user_id", currentUser.id)
      .eq("id", id);
    if (error) console.warn("Cloud deleteNote error:", error);
  }

  async function upsertTodo(todo) {
    if (!client || !currentUser || !todo) return;
    const { error } = await client
      .from("todos")
      .upsert(toTodoRow(currentUser.id, todo), { onConflict: "user_id,id" });
    if (error) console.warn("Cloud upsertTodo error:", error);
    else lastSyncedAt = new Date();
  }

  async function deleteTodo(id) {
    if (!client || !currentUser || !id) return;
    const { error } = await client
      .from("todos")
      .delete()
      .eq("user_id", currentUser.id)
      .eq("id", id);
    if (error) console.warn("Cloud deleteTodo error:", error);
  }

  async function upsertSettings(settings, customGuides = null, customLogos = null) {
    if (!client || !currentUser || !settings) return;
    const payload = { ...settings };
    if (customGuides !== null) payload._customGuides = customGuides;
    if (customLogos !== null) payload._customLogos = customLogos;
    const { error } = await client
      .from("user_settings")
      .upsert(
        { user_id: currentUser.id, settings: payload, updated_at: new Date().toISOString() },
        { onConflict: "user_id" }
      );
    if (error) console.warn("Cloud upsertSettings error:", error);
  }

  /* ----- 外部連携用トークン（郵便受けの合言葉）管理 ----- */
  function generateRandomToken() {
    const bytes = new Uint8Array(18);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return "mr_" + hex;
  }

  async function getIngestToken() {
    if (!client || !currentUser) return null;
    const { data, error } = await client
      .from("ingest_tokens")
      .select("token, created_at")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data?.token || null;
  }

  async function regenerateIngestToken() {
    if (!client || !currentUser) throw new Error("ログインが必要です");
    await client.from("ingest_tokens").delete().eq("user_id", currentUser.id);
    const token = generateRandomToken();
    const { error } = await client
      .from("ingest_tokens")
      .insert({ token, user_id: currentUser.id, label: "default" });
    if (error) throw error;
    return token;
  }

  function getIngestEndpoint() {
    return `${SUPABASE_URL}/rest/v1/rpc/ingest_to_morning_reader`;
  }

  MR.Cloud = {
    init,
    isReady,
    getUser,
    getLastSyncedAt,
    signUp,
    signIn,
    signOut,
    pullAll,
    pushAll,
    upsertArticle,
    deleteArticle,
    upsertNote,
    deleteNote,
    upsertTodo,
    deleteTodo,
    upsertSettings,
    getIngestToken,
    regenerateIngestToken,
    getIngestEndpoint
  };
})(window);
