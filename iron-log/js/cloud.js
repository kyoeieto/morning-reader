/**
 * Supabase クラウド同期モジュール（葉隠 / Morning Reader と安全に共用）
 * - user_settings.settings._ironLog にのみ読み書きし、他アプリの設定を一切壊さない
 * - iPhone / Android / Mac で自動同期
 */

const SUPABASE_URL = 'https://jjddhfflpcvmlhmnhrlq.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fULP1VFDkZNcEH9JT5dCiQ__PflVm2m';

let client = null;
let currentUser = null;
let lastSyncedAt = null;
let onStatusChangeCb = null;

function notify(status, event) {
  if (typeof onStatusChangeCb === 'function') {
    onStatusChangeCb({ status, event, user: currentUser, lastSyncedAt });
  }
}

export function initCloud(onStatusChange) {
  onStatusChangeCb = onStatusChange || null;
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    notify('offline', 'OFFLINE');
    return false;
  }

  client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  client.auth.onAuthStateChange((event, session) => {
    currentUser = session?.user || null;
    notify(currentUser ? 'signed_in' : 'signed_out', event);
  });

  client.auth
    .getSession()
    .then(({ data }) => {
      currentUser = data?.session?.user || null;
      notify(currentUser ? 'signed_in' : 'signed_out', 'INITIAL_SESSION');
    })
    .catch(() => {
      notify('offline', 'SESSION_ERROR');
    });

  return true;
}

export function getCloudUser() {
  return currentUser;
}

export function getLastSyncedAt() {
  return lastSyncedAt;
}

export async function signInCloud(email, password) {
  if (!client) throw new Error('オフラインのため接続できません');
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  currentUser = data?.user || null;
  notify('signed_in', 'SIGNED_IN');
  return data;
}

export async function signOutCloud() {
  if (!client) return;
  const { error } = await client.auth.signOut();
  if (error) throw error;
  currentUser = null;
  lastSyncedAt = null;
  notify('signed_out', 'SIGNED_OUT');
}

export async function pullIronLog() {
  if (!client || !currentUser) return null;
  notify('syncing', 'PULLING');

  const { data, error } = await client
    .from('user_settings')
    .select('settings')
    .eq('user_id', currentUser.id)
    .maybeSingle();

  if (error) {
    notify('signed_in', 'PULL_ERROR');
    throw error;
  }

  const raw = data && data.settings && typeof data.settings === 'object' ? data.settings : {};
  const ironLog = raw._ironLog && typeof raw._ironLog === 'object' ? raw._ironLog : null;

  lastSyncedAt = new Date();
  notify('signed_in', 'SYNCED');
  return ironLog;
}

export async function saveIronLog(appState) {
  if (!client || !currentUser) return false;
  notify('syncing', 'SAVING');

  // 既存 settings（Morning Reader / 葉隠のデータ）を読み取って安全にマージ
  const { data: existingRow, error: readErr } = await client
    .from('user_settings')
    .select('settings')
    .eq('user_id', currentUser.id)
    .maybeSingle();

  if (readErr) {
    notify('signed_in', 'SAVE_ERROR');
    throw readErr;
  }

  const base =
    existingRow && existingRow.settings && typeof existingRow.settings === 'object'
      ? { ...existingRow.settings }
      : {};

  base._ironLog = {
    ...appState,
    updatedAt: new Date().toISOString()
  };

  const { error: upsertErr } = await client
    .from('user_settings')
    .upsert(
      {
        user_id: currentUser.id,
        settings: base,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'user_id' }
    );

  if (upsertErr) {
    notify('signed_in', 'SAVE_ERROR');
    throw upsertErr;
  }

  lastSyncedAt = new Date();
  notify('signed_in', 'SYNCED');
  return true;
}
