/* =========================================================
   js/cloud.js — Supabase クラウド同期（Morning Reader 互換）
   - user_settings.settings._customLogos を Morning Reader と共有同期
   - チャット直送スクリプト (/Users/toe/.morning-reader-add-logos.rb) にもそのまま対応
   - 葉隠固有データ（お気に入り・感応メモ・表示/音声設定）は settings._hagakure に保存
   - 保存時は既存 settings を破壊せず安全にマージ
   ========================================================= */
(function (global) {
  const HG = (global.Hagakure = global.Hagakure || {});

  const SUPABASE_URL = "https://jjddhfflpcvmlhmnhrlq.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fULP1VFDkZNcEH9JT5dCiQ__PflVm2m";
  const DEFAULT_TTS_ENDPOINT = `${SUPABASE_URL}/functions/v1/tts`;

  let client = null;
  let currentUser = null;
  let currentSession = null;
  let lastSyncedAt = null;
  let onStatusChangeCb = null;

  function init(onStatusChange) {
    onStatusChangeCb = onStatusChange || null;
    if (!global.supabase || typeof global.supabase.createClient !== "function") {
      console.warn("Supabase SDK not loaded (offline mode).");
      notifyStatus("offline", "OFFLINE");
      return false;
    }
    client = global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

    client.auth.onAuthStateChange((event, session) => {
      currentSession = session || null;
      currentUser = session?.user || null;
      notifyStatus(currentUser ? "signed_in" : "signed_out", event);
    });

    client.auth.getSession().then(({ data }) => {
      currentSession = data?.session || null;
      currentUser = data?.session?.user || null;
      notifyStatus(currentUser ? "signed_in" : "signed_out", "INITIAL_SESSION");
    }).catch((err) => {
      console.warn("getSession error:", err);
      notifyStatus("offline", "SESSION_ERROR");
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

  function getAccessToken() {
    return currentSession?.access_token || null;
  }

  function getLastSyncedAt() {
    return lastSyncedAt;
  }

  async function signIn(email, password) {
    if (!client) throw new Error("オフラインのため接続できません");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    currentSession = data?.session || null;
    currentUser = data?.user || null;
    return data;
  }

  async function signUp(email, password) {
    if (!client) throw new Error("オフラインのため接続できません");
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) throw error;
    currentSession = data?.session || null;
    currentUser = data?.user || null;
    return data;
  }

  async function signOut() {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) throw error;
    currentSession = null;
    currentUser = null;
    lastSyncedAt = null;
    notifyStatus("signed_out", "SIGNED_OUT");
  }

  async function pull() {
    if (!client || !currentUser) return null;
    const { data, error } = await client
      .from("user_settings")
      .select("settings")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (error) throw error;

    const raw = (data && data.settings && typeof data.settings === "object") ? data.settings : {};
    const customLogos = Array.isArray(raw._customLogos) ? raw._customLogos : [];
    const hagakure = (raw._hagakure && typeof raw._hagakure === "object") ? raw._hagakure : {};

    lastSyncedAt = new Date();
    notifyStatus("signed_in", "SYNCED");
    return { customLogos, hagakure };
  }

  async function save(customLogos, hagakure) {
    if (!client || !currentUser) return false;
    notifyStatus("syncing", "SAVING");

    // 最新の settings を読んで Morning Reader の設定や _customGuides を保持したまま安全にマージ
    const { data: existingRow, error: readErr } = await client
      .from("user_settings")
      .select("settings")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (readErr) throw readErr;

    const base = (existingRow && existingRow.settings && typeof existingRow.settings === "object")
      ? { ...existingRow.settings }
      : {};

    if (Array.isArray(customLogos)) {
      base._customLogos = customLogos;
    }
    if (hagakure && typeof hagakure === "object") {
      base._hagakure = hagakure;
    }

    const { error: upsertErr } = await client
      .from("user_settings")
      .upsert(
        {
          user_id: currentUser.id,
          settings: base,
          updated_at: new Date().toISOString()
        },
        { onConflict: "user_id" }
      );

    if (upsertErr) throw upsertErr;

    lastSyncedAt = new Date();
    notifyStatus("signed_in", "SYNCED");
    return true;
  }

  HG.Cloud = {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    DEFAULT_TTS_ENDPOINT,
    init,
    isReady,
    getUser,
    getAccessToken,
    getLastSyncedAt,
    signIn,
    signUp,
    signOut,
    pull,
    save
  };
})(window);
