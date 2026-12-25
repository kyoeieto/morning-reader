import {
  loadState,
  saveState,
  createDemoState,
  createEmptyState,
  getTodayStr,
  addSetLog,
  deleteSetLog,
  updateSetLog,
  addExercise,
  updateExerciseWeight
} from './store.js';

import {
  calc1RM,
  groupBySession,
  getPreviousSession,
  analyzeExercise,
  buildReport
} from './analytics.js';

import {
  SOUND_CATEGORIES,
  ALARM_SOUNDS,
  ALARM_DURATIONS,
  unlockAudio,
  playAlarmSound,
  stopAlarmSound,
  getPlayingSoundId,
  setSoundStateListener
} from './sounds.js';

import {
  initCloud,
  getCloudUser,
  signInCloud,
  signOutCloud,
  pullIronLog,
  saveIronLog
} from './cloud.js';

// App State
let state = loadState();
let activeTab = 'workout'; // 'workout' | 'calendar' | 'coach' | 'settings'
let workoutDate = getTodayStr(); // 記録対象の日付（前日・別日も選択可）
let selectedExerciseId = state.exercises[0]?.id || null;
let selectedReps = null;
let customRepDraft = '';
let editingLogId = null; // 編集中のセットID

// Analytics Chart State
let analyticsExerciseId = state.exercises[0]?.id || null;
let analyticsMetric = '1rm'; // '1rm' | 'weight' | 'volume'

// Presentation State
let presSlideIndex = 0;
let presChartExerciseId = selectedExerciseId;
let presChartMetric = '1rm';

const PRES_TABS = [
  { idx: 0, label: '総重量' },
  { idx: 1, label: 'MVP成長' },
  { idx: 2, label: '推移グラフ' },
  { idx: 3, label: '最大重量' },
  { idx: 4, label: 'トレーナー総評' }
];

// Calendar State
const nowDate = new Date();
let calYear = nowDate.getFullYear();
let calMonth = nowDate.getMonth();
let selectedCalDate = getTodayStr();
let calFilterExerciseId = 'all'; // 'all' | exerciseId
let calViewMode = 'month'; // 'month' | 'scroll'
let calScrollMonthsCount = 3; // 縦スクロール表示の月数

// Rest Timer State
let timerInterval = null;
let timerEndAt = 0;
let timerRemaining = 0;
let selectedSoundCat = 'all';

function playTimerFinishBeep(
  soundId = state.settings?.alarmSound || 'morning-breeze',
  durationSec = state.settings?.alarmDuration ?? 5
) {
  playAlarmSound(soundId, durationSec, false);
}

setSoundStateListener(() => {
  if (activeTab === 'settings') renderSettings();
});

// DOM Elements
const viewWorkout = document.getElementById('view-workout');
const viewCalendar = document.getElementById('view-calendar');
const viewCoach = document.getElementById('view-coach');
const viewSettings = document.getElementById('view-settings');
const demoBadge = document.getElementById('demo-badge');
const timerBar = document.getElementById('rest-timer-bar');
const timerDisplay = document.getElementById('timer-display');
const presOverlay = document.getElementById('pres-overlay');
const presTabsEl = document.getElementById('pres-tabs');
const presStage = document.getElementById('pres-stage');
const presCounter = document.getElementById('pres-counter');
const exerciseModal = document.getElementById('exercise-modal');
const cloudModal = document.getElementById('cloud-modal');
const cloudLoginForm = document.getElementById('cloud-login-form');
const cloudSignedInBox = document.getElementById('cloud-signed-in-box');
const cloudStatusText = document.getElementById('cloud-status-text');
const syncDot = document.getElementById('sync-dot');
const cloudBtnLabel = document.getElementById('cloud-btn-label');
const toastEl = document.getElementById('toast');

let cloudSaveDebounce = null;
let hasInitialPulled = false;

function scheduleCloudPush() {
  if (!getCloudUser()) return;
  clearTimeout(cloudSaveDebounce);
  cloudSaveDebounce = setTimeout(async () => {
    try {
      await saveIronLog(state);
    } catch (err) {
      console.warn('Cloud save failed:', err);
    }
  }, 450);
}

function updateCloudUI({ status, user, lastSyncedAt }) {
  syncDot.classList.remove('online', 'syncing');
  if (status === 'syncing') {
    syncDot.classList.add('syncing');
    cloudBtnLabel.textContent = '同期中';
  } else if (status === 'signed_in' && user) {
    syncDot.classList.add('online');
    cloudBtnLabel.textContent = '同期済';
    cloudLoginForm.classList.add('hidden');
    cloudSignedInBox.classList.remove('hidden');
    const timeStr = lastSyncedAt
      ? lastSyncedAt.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
      : '-';
    cloudStatusText.textContent = `ログイン中：${user.email}（最終同期: ${timeStr}）`;
  } else if (status === 'offline') {
    cloudBtnLabel.textContent = 'オフライン';
    cloudLoginForm.classList.remove('hidden');
    cloudSignedInBox.classList.add('hidden');
    cloudStatusText.textContent = '現在オフラインです。記録はこの端末に保存され、オンライン復帰後に同期できます。';
  } else {
    cloudBtnLabel.textContent = '同期';
    cloudLoginForm.classList.remove('hidden');
    cloudSignedInBox.classList.add('hidden');
    cloudStatusText.textContent =
      '葉隠・Morning Reader と同じアカウントでログインすると、iPhone・Android・Mac で筋トレ記録が自動同期されます。';
  }
}

async function syncFromCloud(showMessage = false) {
  if (!getCloudUser()) return;
  try {
    const remote = await pullIronLog();
    if (remote && Array.isArray(remote.exercises) && Array.isArray(remote.logs)) {
      const localUpdated = state.updatedAt ? Date.parse(state.updatedAt) : 0;
      const remoteUpdated = remote.updatedAt ? Date.parse(remote.updatedAt) : 1;
      // ローカルがデモ状態、またはクラウドの方が新しい場合はクラウドを採用
      if (state.isDemo || remoteUpdated >= localUpdated) {
        state = {
          ...state,
          ...remote,
          settings: { ...state.settings, ...(remote.settings || {}) }
        };
        saveState(state);
        renderAll();
        if (showMessage) showToast('クラウドから最新データを同期しました');
        return;
      }
    }
    // クラウドにまだデータがない、またはローカルが新しい場合はクラウドへ保存
    if (!state.isDemo || !remote) {
      await saveIronLog(state);
      if (showMessage) showToast('この端末のデータをクラウドへ保存しました');
    }
  } catch (err) {
    console.warn('Sync error:', err);
    if (showMessage) showToast('同期に失敗しました');
  }
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2200);
}

function shiftDateStr(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function formatCompactVolume(vol) {
  if (vol >= 1000) return `${(vol / 1000).toFixed(1)}t`;
  return `${Math.round(vol)}kg`;
}

/** パターン2：1日のセット内訳 縦タワー・ブロックHTML */
function buildSetTowersHtml(sets, ex) {
  if (!sets || sets.length === 0) return '';
  const maxReps = Math.max(6, ...sets.map((s) => s.reps));
  const displayMax = Math.min(maxReps, 10); // 最大10段まで見やすく表示
  const best1RM = Math.max(...sets.map((s) => calc1RM(s.weight, s.reps)));
  const maxWeight = Math.max(...sets.map((s) => s.weight));
  const baseColor = ex?.color || '#38bdf8';

  const cols = sets
    .map((s, idx) => {
      const oneRM = calc1RM(s.weight, s.reps);
      const isPeak = oneRM === best1RM && sets.length > 1;
      const isBackoff = s.weight < maxWeight;
      const fillColor = isBackoff ? '#64748b' : baseColor;
      const filledCount = Math.min(s.reps, displayMax);

      const blocks = Array.from({ length: displayMax }, (_, i) => {
        const lvl = displayMax - i;
        const filled = lvl <= filledCount;
        return `<div class="tower-block ${filled ? 'filled' : ''}" style="background:${filled ? fillColor : 'transparent'}; opacity:${filled ? (isPeak ? 1 : 0.78) : 0.22};"></div>`;
      }).join('');

      return `
        <div class="tower-col">
          <span class="tower-rep" style="color:${isPeak ? '#e2e8f0' : 'var(--text-muted)'}">${s.reps}回</span>
          <div class="tower-stack">${blocks}</div>
          <span class="tower-weight">${s.weight}kg</span>
          <span class="tower-set-lbl">S${idx + 1}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="set-towers-wrap">
      <div class="set-towers">${cols}</div>
    </div>
  `;
}

/** カレンダーセル用：1日のセット数・回数をミニ縦タワーで表示 */
function buildMiniTowersHtml(dayLogs, exercises) {
  if (!dayLogs || dayLogs.length === 0) return '<div class="cal-mini-towers"></div>';
  const maxRep = Math.max(6, ...dayLogs.map((l) => l.reps));
  const best1RM = Math.max(...dayLogs.map((l) => calc1RM(l.weight, l.reps)));
  // セル幅に収まるよう最大8本まで表示
  const shown = dayLogs.slice(0, 8);

  const bars = shown
    .map((l) => {
      const ex = exercises.find((e) => e.id === l.exerciseId);
      const col = ex?.color || '#38bdf8';
      const hPct = Math.max(22, Math.round((l.reps / maxRep) * 100));
      return `<span class="cal-mini-bar" style="height:${hPct}%; background:${col};"></span>`;
    })
    .join('');

  return `<div class="cal-mini-towers">${bars}</div>`;
}

/* ===========================
   Rest Timer
=========================== */
function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function updateTimerTick() {
  const remainMs = timerEndAt - Date.now();
  timerRemaining = Math.max(0, Math.ceil(remainMs / 1000));
  timerDisplay.textContent = formatSeconds(timerRemaining);

  if (remainMs <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerRemaining = 0;
    timerDisplay.textContent = '00:00';
    playTimerFinishBeep();
    if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 350]);
    showToast('インターバル終了（4分）！次のセットへ');
  }
}

function startRestTimer(seconds = 240) {
  unlockAudio();
  clearInterval(timerInterval);
  timerEndAt = Date.now() + seconds * 1000;
  timerRemaining = seconds;
  timerBar.classList.remove('hidden');
  timerDisplay.textContent = formatSeconds(timerRemaining);
  timerInterval = setInterval(updateTimerTick, 500);
}

function stopRestTimer() {
  stopAlarmSound();
  clearInterval(timerInterval);
  timerInterval = null;
  timerEndAt = 0;
  timerRemaining = 0;
  timerBar.classList.add('hidden');
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && timerInterval) {
    updateTimerTick();
  }
  if (!document.hidden && getCloudUser()) {
    syncFromCloud(false);
  }
});

document.querySelectorAll('[data-timer-delta]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const delta = Number(btn.dataset.timerDelta);
    if (!timerEndAt) return;
    timerEndAt = Math.max(Date.now(), timerEndAt + delta * 1000);
    updateTimerTick();
  });
});

document.getElementById('timer-stop-btn').addEventListener('click', stopRestTimer);

/* ===========================
   Shared SVG Line Chart
=========================== */
function getMetricMeta(metric) {
  if (metric === 'weight') {
    return { label: '持ち上げた最大重量', unit: 'kg', getValue: (s) => s.maxWeight };
  }
  if (metric === 'volume') {
    return { label: '1日の総重量（ボリューム）', unit: 'kg', getValue: (s) => Math.round(s.volume) };
  }
  return { label: 'レップ数換算 最大重量（推定1RM）', unit: 'kg', getValue: (s) => s.best1RM };
}

function buildLineChartSVG(sessions, metric = '1rm', color = '#38bdf8') {
  if (!sessions || sessions.length === 0) {
    return `<div class="empty-hint">この種目の記録がまだありません</div>`;
  }

  const meta = getMetricMeta(metric);
  const w = 360;
  const h = 185;
  const padX = 32;
  const padY = 26;
  const values = sessions.map(meta.getValue);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const margin = Math.max(1, (rawMax - rawMin) * 0.25 || rawMax * 0.08 || 2);
  const minV = Math.max(0, rawMin - margin);
  const maxV = rawMax + margin;
  const range = Math.max(1, maxV - minV);

  const pts = sessions.map((s, idx) => {
    const val = meta.getValue(s);
    const x =
      sessions.length === 1
        ? w / 2
        : padX + (idx / (sessions.length - 1)) * (w - padX * 2);
    const y = h - padY - ((val - minV) / range) * (h - padY * 2);
    return { x, y, val, date: s.date.slice(5) };
  });

  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${pathD} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padY} L ${pts[0].x.toFixed(1)} ${h - padY} Z`;
  const gradId = `chartFill-${metric}-${Math.random().toString(36).slice(2, 6)}`;

  return `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:auto; display:block;">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <path d="${areaD}" fill="url(#${gradId})" />
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      ${pts
        .map(
          (p) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#0b0d12" stroke="${color}" stroke-width="2.5" />
          <text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" fill="#e2e8f0" font-size="10" font-weight="700">${p.val.toLocaleString()}</text>
          <text x="${p.x.toFixed(1)}" y="${h - 5}" text-anchor="middle" fill="#94a3b8" font-size="9">${p.date}</text>
        `
        )
        .join('')}
    </svg>
  `;
}

/* ===========================
   Render: Tab 1 Workout (日付選択 + 1回から選択＋保存確定)
=========================== */
function getSelectedExercise() {
  return state.exercises.find((e) => e.id === selectedExerciseId) || state.exercises[0];
}

function renderWorkout() {
  const ex = getSelectedExercise();
  if (!ex) return;
  selectedExerciseId = ex.id;

  const todayStr = getTodayStr();
  const isToday = workoutDate === todayStr;
  const targetDateSets = state.logs.filter((l) => l.date === workoutDate && l.exerciseId === ex.id);
  const prevSession = getPreviousSession(state.logs, ex.id, workoutDate);
  const analysis = analyzeExercise(ex, state.logs);

  const quickReps = [1, 2, 3, 4, 5, 6, 7, 8];

  const prevSummary = prevSession
    ? `${prevSession.maxWeight}kg × ${prevSession.sets.map((s) => s.reps).join(', ')}回`
    : 'まだ前回記録なし';

  const dayTotalReps = targetDateSets.reduce((a, b) => a + b.reps, 0);
  const dayVol = Math.round(targetDateSets.reduce((a, b) => a + b.weight * b.reps, 0));

  const activeReps = selectedReps || (Number(customRepDraft) > 0 ? Number(customRepDraft) : null);
  const preview1RM = activeReps ? calc1RM(ex.defaultWeight, activeReps) : null;
  const dateHeading = isToday ? '今日のセット' : `${workoutDate.slice(5)} のセット`;

  viewWorkout.innerHTML = `
    <!-- 日付セレクター（前日・別日の記録に対応） -->
    <div class="date-bar ${isToday ? '' : 'past-mode'}">
      <button id="date-prev-btn" class="date-nav-btn">← 前日</button>
      <div class="date-center">
        <input id="workout-date-input" class="date-input" type="date" value="${workoutDate}" />
        ${isToday ? '' : `<button id="date-today-btn" class="today-jump-btn">今日</button>`}
      </div>
      <button id="date-next-btn" class="date-nav-btn">翌日 →</button>
    </div>

    <div class="exercise-strip">
      ${state.exercises
        .map(
          (item) => `
          <button class="ex-pill ${item.id === ex.id ? 'active' : ''}" data-select-ex="${item.id}">
            <span>${item.name}</span>
            <small>${item.defaultWeight}kg・${item.bodyPart}</small>
          </button>
        `
        )
        .join('')}
      <button class="ex-pill add-btn" id="open-add-ex-btn">＋</button>
    </div>

    <div class="prev-banner">
      <span class="muted">前回 (${prevSession ? prevSession.date.slice(5) : '-'})</span>
      <span class="prev-reps">${prevSummary}</span>
    </div>

    <div class="card">
      <div class="card-title-row">
        <span class="card-label">重量（前回値を固定・必要時のみ調整）</span>
        <span class="tone-badge tone-${analysis.advice.tone}">${analysis.advice.tag}</span>
      </div>

      <div class="weight-bar">
        <button class="step-btn" data-weight-delta="${-ex.weightStep}">-${ex.weightStep}</button>
        <div class="weight-center">
          <span class="weight-caption">${ex.name}</span>
          <span class="weight-num">${ex.defaultWeight}</span><span class="weight-unit">kg</span>
        </div>
        <button class="step-btn" data-weight-delta="${ex.weightStep}">+${ex.weightStep}</button>
      </div>

      <div class="reps-header">
        <span class="card-label">回数を選んで「保存」で確定</span>
        <span class="reps-hint">目標 ${ex.targetReps}回 × ${ex.targetSets}セット</span>
      </div>

      <div class="reps-grid">
        ${quickReps
          .map((r) => {
            const isSelected = activeReps === r;
            const isTarget = !isSelected && r === ex.targetReps;
            return `
              <button class="rep-btn ${isSelected ? 'selected' : ''} ${isTarget ? 'target' : ''}" data-select-rep="${r}">
                <span>${r}</span>
                <span class="sub">${r === ex.targetReps ? '目標' : '回'}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="custom-rep-row">
        <input id="custom-rep-input" class="custom-rep-input" type="number" min="1" max="100" value="${customRepDraft}" placeholder="9回以上はこちらに入力 (例: 10)" />
      </div>

      <div class="save-set-box">
        <div class="save-preview-row">
          <span>${activeReps ? `選択中: ${ex.defaultWeight}kg × ${activeReps}回` : '回数を選択してください'}</span>
          <span>${preview1RM ? `換算MAX: <strong style="color:#cbd5e1; font-size:13px;">${preview1RM}kg</strong>` : ''}</span>
        </div>
        <button id="save-set-btn" class="save-set-btn" ${activeReps ? '' : 'disabled'}>
          ${activeReps ? `${isToday ? '' : `[${workoutDate.slice(5)}] `}${ex.defaultWeight}kg × ${activeReps}回 を保存` : '回数を選んで保存'}
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-title-row">
        <span class="card-label">${dateHeading} (${targetDateSets.length} / ${ex.targetSets}セット)</span>
        <span class="card-label">${dayTotalReps}回 ・ ${dayVol.toLocaleString()}kg</span>
      </div>

      ${
        targetDateSets.length === 0
          ? `<div class="empty-hint">回数を選んで「保存」を押すと記録されます</div>`
          : `
            ${buildSetTowersHtml(targetDateSets, ex)}
            <div class="set-list">
              ${targetDateSets
                .map((s, idx) => {
                  if (editingLogId === s.id) {
                    return `
                      <div class="set-edit-row">
                        <div class="set-edit-inputs">
                          <span class="set-num">${idx + 1}</span>
                          <input id="edit-weight-input" class="set-edit-input" type="number" step="0.5" value="${s.weight}" />
                          <span>kg ×</span>
                          <input id="edit-reps-input" class="set-edit-input reps" type="number" min="1" max="100" value="${s.reps}" />
                          <span>回</span>
                        </div>
                        <div class="set-edit-actions">
                          <button class="mini-save-btn" data-save-edit="${s.id}">更新</button>
                          <button class="mini-cancel-btn" data-cancel-edit="1">戻す</button>
                        </div>
                      </div>
                    `;
                  }
                  return `
                    <div class="set-row">
                      <div class="set-row-left">
                        <span class="set-num">${idx + 1}</span>
                        <div class="set-detail">${s.weight}kg × ${s.reps}回</div>
                      </div>
                      <div class="set-row-right">
                        <div class="set-1rm-badge">
                          <span class="set-1rm-label">換算MAX</span>
                          <span class="set-1rm-val">${calc1RM(s.weight, s.reps)}kg</span>
                        </div>
                        <button class="edit-set-btn" data-edit-log="${s.id}" title="重量・回数を修正">✎</button>
                        <button class="delete-set-btn" data-del-log="${s.id}" title="削除">✕</button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </div>
  `;

  // Date selector events
  document.getElementById('date-prev-btn')?.addEventListener('click', () => {
    workoutDate = shiftDateStr(workoutDate, -1);
    renderWorkout();
  });
  document.getElementById('date-next-btn')?.addEventListener('click', () => {
    workoutDate = shiftDateStr(workoutDate, 1);
    renderWorkout();
  });
  document.getElementById('date-today-btn')?.addEventListener('click', () => {
    workoutDate = getTodayStr();
    renderWorkout();
  });
  document.getElementById('workout-date-input')?.addEventListener('change', (e) => {
    if (e.target.value) {
      workoutDate = e.target.value;
      renderWorkout();
    }
  });

  // Exercise selector
  viewWorkout.querySelectorAll('[data-select-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedExerciseId = btn.dataset.selectEx;
      selectedReps = null;
      customRepDraft = '';
      renderWorkout();
    });
  });

  document.getElementById('open-add-ex-btn')?.addEventListener('click', () => {
    exerciseModal.classList.remove('hidden');
  });

  viewWorkout.querySelectorAll('[data-weight-delta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.weightDelta);
      const nextWeight = Math.round((ex.defaultWeight + delta) * 100) / 100;
      state = updateExerciseWeight(state, ex.id, nextWeight);
      state.updatedAt = new Date().toISOString();
      saveState(state);
      scheduleCloudPush();
      renderWorkout();
    });
  });

  viewWorkout.querySelectorAll('[data-select-rep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedReps = Number(btn.dataset.selectRep);
      customRepDraft = '';
      renderWorkout();
    });
  });

  const customInput = document.getElementById('custom-rep-input');
  customInput?.addEventListener('input', (e) => {
    customRepDraft = e.target.value;
    const num = Number(customRepDraft);
    selectedReps = num > 0 ? num : null;

    const saveBtn = document.getElementById('save-set-btn');
    const previewRow = viewWorkout.querySelector('.save-preview-row');
    viewWorkout.querySelectorAll('[data-select-rep]').forEach((b) => {
      b.classList.toggle('selected', Number(b.dataset.selectRep) === selectedReps);
    });
    if (selectedReps) {
      saveBtn.disabled = false;
      saveBtn.textContent = `${isToday ? '' : `[${workoutDate.slice(5)}] `}${ex.defaultWeight}kg × ${selectedReps}回 を保存`;
      previewRow.innerHTML = `
        <span>選択中: ${ex.defaultWeight}kg × ${selectedReps}回</span>
        <span>換算MAX (1RM): <strong style="color:#fbbf24; font-size:14px;">${calc1RM(ex.defaultWeight, selectedReps)}kg</strong></span>
      `;
    } else {
      saveBtn.disabled = true;
      saveBtn.textContent = '回数を選んで保存';
      previewRow.innerHTML = `<span>回数を選択してください</span><span></span>`;
    }
  });

  document.getElementById('save-set-btn')?.addEventListener('click', () => {
    const repsToSave = selectedReps || Number(customRepDraft);
    if (!repsToSave || repsToSave <= 0) return;

    state = addSetLog(state, {
      exerciseId: ex.id,
      weight: ex.defaultWeight,
      reps: repsToSave,
      date: workoutDate
    });
    state.updatedAt = new Date().toISOString();
    saveState(state);
    scheduleCloudPush();
    selectedReps = null;
    customRepDraft = '';
    if (workoutDate === getTodayStr()) {
      startRestTimer(ex.restSeconds || 240);
    }
    showToast(`${workoutDate.slice(5)} ${ex.name} ${ex.defaultWeight}kg × ${repsToSave}回 を保存`);
    renderAll();
  });

  viewWorkout.querySelectorAll('[data-edit-log]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editingLogId = btn.dataset.editLog;
      renderWorkout();
    });
  });

  viewWorkout.querySelectorAll('[data-cancel-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editingLogId = null;
      renderWorkout();
    });
  });

  viewWorkout.querySelectorAll('[data-save-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const w = Number(document.getElementById('edit-weight-input')?.value);
      const r = Number(document.getElementById('edit-reps-input')?.value);
      if (w >= 0 && r > 0) {
        state = updateSetLog(state, btn.dataset.saveEdit, { weight: w, reps: r });
        state.updatedAt = new Date().toISOString();
        saveState(state);
        scheduleCloudPush();
        editingLogId = null;
        showToast(`セットを ${w}kg × ${r}回 に修正しました`);
        renderAll();
      }
    });
  });

  viewWorkout.querySelectorAll('[data-del-log]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state = deleteSetLog(state, btn.dataset.delLog);
      state.updatedAt = new Date().toISOString();
      saveState(state);
      scheduleCloudPush();
      if (editingLogId === btn.dataset.delLog) editingLogId = null;
      showToast('セットを削除しました');
      renderAll();
    });
  });
}

/* ===========================
   Render: Tab 2 Calendar (種目フィルター + 色タグ + 換算MAX表示)
=========================== */
function getShortExLabel(ex) {
  if (!ex) return '';
  if (ex.id === 'bench-press') return 'ベンチ';
  if (ex.id === 'shoulder-press') return '肩';
  if (ex.id === 'deadlift') return 'デッド';
  return ex.name.slice(0, 3);
}

function buildCalendarData(year, month, filterExerciseId = 'all') {
  const firstDay = new Date(year, month, 1);
  const lastDate = new Date(year, month + 1, 0).getDate();
  const startWeekday = firstDay.getDay();

  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const byDate = new Map();
  const monthExSummary = new Map();
  let monthTotalVolume = 0;
  let monthBest1RM = 0;

  for (const log of state.logs) {
    if (!log.date.startsWith(prefix)) continue;

    // 月間サマリーは全種目分を常に集計
    const vol = log.weight * log.reps;
    if (!monthExSummary.has(log.exerciseId)) {
      monthExSummary.set(log.exerciseId, { sets: 0, volume: 0, days: new Set(), best1RM: 0 });
    }
    const exObj = monthExSummary.get(log.exerciseId);
    exObj.sets += 1;
    exObj.volume += vol;
    exObj.days.add(log.date);
    exObj.best1RM = Math.max(exObj.best1RM, calc1RM(log.weight, log.reps));

    // カレンダー表示用はフィルター適用
    if (filterExerciseId !== 'all' && log.exerciseId !== filterExerciseId) continue;

    monthTotalVolume += vol;
    const oneRM = calc1RM(log.weight, log.reps);
    monthBest1RM = Math.max(monthBest1RM, oneRM);

    if (!byDate.has(log.date)) {
      byDate.set(log.date, { exIds: new Set(), volume: 0, sets: 0, best1RM: 0, logs: [] });
    }
    const dayObj = byDate.get(log.date);
    dayObj.exIds.add(log.exerciseId);
    dayObj.volume += vol;
    dayObj.sets += 1;
    dayObj.best1RM = Math.max(dayObj.best1RM, oneRM);
    dayObj.logs.push(log);
  }

  const maxDayVol = Math.max(1, ...Array.from(byDate.values()).map((d) => d.volume));

  return {
    startWeekday,
    lastDate,
    byDate,
    activeDayCount: byDate.size,
    monthTotalVolume: Math.round(monthTotalVolume),
    monthBest1RM,
    monthExSummary,
    maxDayVol
  };
}

function buildMonthGridHtml(year, month, filteredEx, todayStr) {
  const data = buildCalendarData(year, month, filteredEx ? filteredEx.id : 'all');
  const cellsHtml = [];
  for (let i = 0; i < data.startWeekday; i++) {
    cellsHtml.push(`<div class="cal-cell empty"></div>`);
  }
  for (let d = 1; d <= data.lastDate; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const info = data.byDate.get(dateStr);
    const exIds = info ? Array.from(info.exIds) : [];
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === selectedCalDate;

    let volClass = '';
    let cellStyle = '';
    if (info && info.volume > 0) {
      const ratio = info.volume / data.maxDayVol;
      if (filteredEx) {
        const alpha = ratio >= 0.7 ? '0.36' : ratio >= 0.35 ? '0.24' : '0.14';
        cellStyle = `background: color-mix(in srgb, ${filteredEx.color || '#38bdf8'} ${Math.round(Number(alpha) * 100)}%, #141822);`;
      } else {
        volClass = ratio >= 0.7 ? 'vol-high' : ratio >= 0.35 ? 'vol-mid' : 'vol-low';
      }
    }

    const tagsHtml = exIds
      .map((id) => {
        const ex = state.exercises.find((e) => e.id === id);
        return `<span class="cal-ex-tag" style="background:${ex?.color || '#38bdf8'}">${getShortExLabel(ex)}</span>`;
      })
      .join('');

    const rmLabel = info && info.best1RM > 0 ? `${Math.round(info.best1RM)}k` : '';
    const miniTowers = info ? buildMiniTowersHtml(info.logs, state.exercises) : '<div class="cal-mini-towers"></div>';

    cellsHtml.push(`
      <button class="cal-cell ${volClass} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" style="${cellStyle}" data-cal-date="${dateStr}">
        <span>${d}</span>
        ${
          filteredEx
            ? `${miniTowers}
               <span class="cal-1rm-text">${rmLabel}</span>`
            : `<div class="cal-tags">${tagsHtml}</div>
               ${miniTowers}
               <span class="cal-1rm-text">${rmLabel}</span>`
        }
      </button>
    `);
  }
  return { ...data, cellsHtml: cellsHtml.join('') };
}

function buildSelectedDayDetailCardHtml(filteredEx) {
  const selectedDayLogs = state.logs.filter(
    (l) => l.date === selectedCalDate && (calFilterExerciseId === 'all' || l.exerciseId === calFilterExerciseId)
  );
  const selectedDaySessions = groupBySession(selectedDayLogs);
  const selectedDayVol = Math.round(selectedDaySessions.reduce((a, b) => a + b.volume, 0));

  return `
    <div class="card" style="margin-top:12px;">
      <div class="card-title-row">
        <span class="card-label">📌 ${selectedCalDate} のトレーニング詳細</span>
        <button class="today-jump-btn" data-cal-log-day="1">＋ この日に記録する</button>
      </div>
      ${
        selectedDaySessions.length === 0
          ? `<div class="empty-hint">${filteredEx ? `この日の${filteredEx.name}の記録はありません` : 'この日の記録はありません'}</div>`
          : `
            <div style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">
              この日の総負荷：<strong style="color:var(--text);">${selectedDayVol.toLocaleString()}kg</strong>
            </div>
            ${selectedDaySessions
              .map((s) => {
                const ex = state.exercises.find((e) => e.id === s.exerciseId);
                return `
                  <div class="history-session" style="margin-bottom:10px; background:var(--surface-2);">
                    <div class="history-head">
                      <span class="history-ex" style="display:flex; align-items:center; gap:6px;">
                        <span class="cal-ex-tag" style="background:${ex?.color || '#38bdf8'}">${getShortExLabel(ex)}</span>
                        ${ex ? ex.name : s.exerciseId}
                      </span>
                      <div style="display:flex; align-items:center; gap:8px;">
                        <span class="history-date" style="color:#cbd5e1; font-weight:700;">換算MAX ${s.best1RM}kg</span>
                        <button class="edit-set-btn" data-cal-edit-ex="${s.exerciseId}" title="この日のセットを修正">✎</button>
                      </div>
                    </div>
                    ${buildSetTowersHtml(s.sets, ex)}
                    <div style="font-size:11px; color:var(--text-muted);">
                      総負荷 ${Math.round(s.volume).toLocaleString()}kg（合計 ${s.totalReps}回 / ${s.sets.length}セット）
                    </div>
                  </div>
                `;
              })
              .join('')}
          `
      }
    </div>
  `;
}

function renderCalendar() {
  const todayStr = getTodayStr();
  const filteredEx =
    calFilterExerciseId === 'all'
      ? null
      : state.exercises.find((e) => e.id === calFilterExerciseId) || null;
  if (calFilterExerciseId !== 'all' && !filteredEx) calFilterExerciseId = 'all';

  const filterBarHtml = `
    <div class="cal-mode-toggle">
      <button class="cal-mode-btn ${calViewMode === 'month' ? 'active' : ''}" data-cal-mode="month">月ごと表示</button>
      <button class="cal-mode-btn ${calViewMode === 'scroll' ? 'active' : ''}" data-cal-mode="scroll">縦スクロール</button>
    </div>

    <div class="pres-chart-tabs" style="margin-bottom:12px;">
      <button class="chart-tab ${calFilterExerciseId === 'all' ? 'active' : ''}" data-cal-filter="all">すべて</button>
      ${state.exercises
        .map(
          (ex) => `
          <button
            class="chart-tab ${calFilterExerciseId === ex.id ? 'active' : ''}"
            style="${calFilterExerciseId === ex.id ? `background:${ex.color}; border-color:${ex.color}; color:#071019;` : ''}"
            data-cal-filter="${ex.id}"
          >
            ${ex.name}
          </button>
        `
        )
        .join('')}
    </div>
  `;

  const legendHtml = `
    <div class="cal-legend">
      ${state.exercises
        .map(
          (ex) => `
          <span class="cal-legend-item">
            <span class="cal-ex-tag" style="background:${ex.color || '#38bdf8'}">${getShortExLabel(ex)}</span>
            <span>${ex.name}</span>
          </span>
        `
        )
        .join('')}
      <span class="cal-legend-item" style="color:#cbd5e1;">数値＝換算MAX (kg)</span>
    </div>
  `;

  if (calViewMode === 'month') {
    const m = buildMonthGridHtml(calYear, calMonth, filteredEx, todayStr);
    const monthLabel = `${calYear}年${calMonth + 1}月`;

    viewCalendar.innerHTML = `
      <div class="card">
        ${filterBarHtml}

        <div class="cal-header">
          <button id="cal-prev-btn" class="cal-nav-btn">←</button>
          <div style="text-align:center;">
            <div class="cal-month-title">${monthLabel}${filteredEx ? `・${filteredEx.name}` : ''}</div>
            <div class="card-label" style="margin-top:2px;">
              ${m.activeDayCount}日 ・ 総負荷 ${m.monthTotalVolume.toLocaleString()}kg${m.monthBest1RM ? ` ・ 月間換算MAX ${m.monthBest1RM}kg` : ''}
            </div>
          </div>
          <button id="cal-next-btn" class="cal-nav-btn">→</button>
        </div>

        <div class="cal-weekdays">
          <span>日</span><span>月</span><span>火</span><span>水</span><span>木</span><span>金</span><span>土</span>
        </div>

        <div class="cal-grid">
          ${m.cellsHtml}
        </div>

        ${legendHtml}

        <div class="month-summary-grid">
          ${state.exercises
            .map((ex) => {
              const sum = m.monthExSummary.get(ex.id);
              return `
                <div class="month-ex-box" style="border-left-color:${ex.color || '#38bdf8'}; cursor:pointer;" data-cal-filter="${ex.id}">
                  <div class="month-ex-name">${ex.name}</div>
                  <div class="month-ex-val" style="color:#e2e8f0;">${sum ? `MAX ${sum.best1RM}kg` : '-'}</div>
                  <div class="month-ex-sub">${sum ? `${sum.days.size}日 / ${formatCompactVolume(sum.volume)}` : '未実施'}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      ${buildSelectedDayDetailCardHtml(filteredEx)}
    `;
  } else {
    // 縦スクロールモード（今月から過去へ連続表示）
    const now = new Date();
    const monthsList = [];
    for (let i = 0; i < calScrollMonthsCount; i++) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthsList.push({ y: dt.getFullYear(), m: dt.getMonth() });
    }

    const monthsHtml = monthsList
      .map(({ y, m }) => {
        const prefix = `${y}-${String(m + 1).padStart(2, '0')}-`;
        const grid = buildMonthGridHtml(y, m, filteredEx, todayStr);
        const showInlineDetail = selectedCalDate.startsWith(prefix);

        return `
          <div class="cal-scroll-month">
            <div class="cal-scroll-month-head">
              <div class="cal-month-title">${y}年${m + 1}月${filteredEx ? `・${filteredEx.name}` : ''}</div>
              <div class="card-label">${grid.activeDayCount}日 ・ ${formatCompactVolume(grid.monthTotalVolume)}${grid.monthBest1RM ? ` ・ MAX ${grid.monthBest1RM}kg` : ''}</div>
            </div>
            <div class="cal-weekdays">
              <span>日</span><span>月</span><span>火</span><span>水</span><span>木</span><span>金</span><span>土</span>
            </div>
            <div class="cal-grid">
              ${grid.cellsHtml}
            </div>
            ${showInlineDetail ? buildSelectedDayDetailCardHtml(filteredEx) : ''}
          </div>
        `;
      })
      .join('');

    viewCalendar.innerHTML = `
      <div class="card">
        ${filterBarHtml}
        ${legendHtml}
        <div style="margin-top:12px;">
          ${monthsHtml}
        </div>
        <button id="cal-load-more-btn" class="secondary-btn" style="width:100%; margin-top:14px;">
          さらに前の月を表示（現在 ${calScrollMonthsCount}ヶ月分）
        </button>
      </div>
    `;
  }

  viewCalendar.querySelectorAll('[data-cal-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      calViewMode = btn.dataset.calMode;
      renderCalendar();
    });
  });

  viewCalendar.querySelectorAll('[data-cal-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      calFilterExerciseId = btn.dataset.calFilter;
      renderCalendar();
    });
  });

  document.getElementById('cal-prev-btn')?.addEventListener('click', () => {
    calMonth -= 1;
    if (calMonth < 0) {
      calMonth = 11;
      calYear -= 1;
    }
    renderCalendar();
  });

  document.getElementById('cal-next-btn')?.addEventListener('click', () => {
    calMonth += 1;
    if (calMonth > 11) {
      calMonth = 0;
      calYear += 1;
    }
    renderCalendar();
  });

  document.getElementById('cal-load-more-btn')?.addEventListener('click', () => {
    calScrollMonthsCount += 3;
    renderCalendar();
  });

  viewCalendar.querySelectorAll('[data-cal-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCalDate = btn.dataset.calDate;
      renderCalendar();
    });
  });

  viewCalendar.querySelectorAll('[data-cal-log-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      workoutDate = selectedCalDate;
      if (filteredEx) selectedExerciseId = filteredEx.id;
      switchTab('workout');
      showToast(`${selectedCalDate} の記録入力に切り替えました`);
    });
  });

  viewCalendar.querySelectorAll('[data-cal-edit-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      workoutDate = selectedCalDate;
      selectedExerciseId = btn.dataset.calEditEx;
      switchTab('workout');
      showToast(`${selectedCalDate} のセット編集画面を開きました`);
    });
  });
}

/* ===========================
   Render: Tab 3 Coach (種目別3指標推移 + 総評)
=========================== */
function findBest1RMSet(logs, exerciseId) {
  const exLogs = logs.filter((l) => l.exerciseId === exerciseId);
  if (!exLogs.length) return null;
  let best = exLogs[0];
  let bestVal = calc1RM(best.weight, best.reps);
  for (const l of exLogs) {
    const v = calc1RM(l.weight, l.reps);
    if (v > bestVal) {
      best = l;
      bestVal = v;
    }
  }
  return { ...best, oneRM: bestVal };
}

function renderCoach() {
  const report = buildReport(state, 30);
  const targetEx =
    state.exercises.find((e) => e.id === analyticsExerciseId) || state.exercises[0];
  analyticsExerciseId = targetEx?.id || null;
  const targetAnalysis = report.exerciseAnalyses.find((a) => a.exercise.id === analyticsExerciseId);
  const best1RMSet = targetEx ? findBest1RMSet(state.logs, targetEx.id) : null;
  const metricMeta = getMetricMeta(analyticsMetric);

  viewCoach.innerHTML = `
    <div class="card">
      <div class="card-title-row">
        <span class="card-label">種目別の推移・最大重量（単体分析）</span>
      </div>

      <div class="pres-chart-tabs">
        ${state.exercises
          .map(
            (e) => `
            <button class="chart-tab ${e.id === analyticsExerciseId ? 'active' : ''}" data-ana-ex="${e.id}">
              ${e.name}
            </button>
          `
          )
          .join('')}
      </div>

      ${
        targetAnalysis?.hasData
          ? `
            <div class="kpi-grid">
              <div class="kpi-card">
                <div class="kpi-val">${targetAnalysis.bestWeight}kg</div>
                <div class="kpi-sub">実測 最大重量</div>
              </div>
              <div class="kpi-card highlight">
                <div class="kpi-val" style="color:#e2e8f0;">${targetAnalysis.best1RM}kg</div>
                <div class="kpi-sub">換算MAX (1RM)</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-val">${Math.round(targetAnalysis.bestVolume).toLocaleString()}kg</div>
                <div class="kpi-sub">1日最高 総重量</div>
              </div>
            </div>

            <div class="metric-tabs">
              <button class="metric-tab ${analyticsMetric === '1rm' ? 'active' : ''}" data-ana-metric="1rm">換算MAX (1RM)</button>
              <button class="metric-tab ${analyticsMetric === 'weight' ? 'active' : ''}" data-ana-metric="weight">持ち上げた重量</button>
              <button class="metric-tab ${analyticsMetric === 'volume' ? 'active' : ''}" data-ana-metric="volume">総重量の推移</button>
            </div>

            <div style="background:var(--surface-2); border-radius:14px; padding:12px 10px 6px;">
              <div class="card-title-row" style="margin-bottom:4px; padding:0 4px;">
                <span class="card-label">${targetEx.name}：${metricMeta.label}</span>
              </div>
              ${buildLineChartSVG(targetAnalysis.sessions, analyticsMetric, targetEx.color || '#38bdf8')}
            </div>

            <div class="formula-note">
              ${
                best1RMSet
                  ? `※ 換算MAXベスト：<strong>${best1RMSet.weight}kg × ${best1RMSet.reps}回 → 推定 ${best1RMSet.oneRM}kg</strong>（O'Conner式：重量 × (1 + 回数÷40) で自動算出）`
                  : ''
              }
            </div>
          `
          : `<div class="empty-hint">この種目の記録をつけると、最大重量・換算1RM・総重量の推移グラフが表示されます。</div>`
      }
    </div>

    <div class="grade-hero">
      <div class="grade-top">
        <div class="grade-badge">${report.grade}</div>
        <div>
          <p class="grade-headline">${report.headline}</p>
          <p class="grade-sub">直近30日間の専属トレーナー総評</p>
        </div>
      </div>

      <p class="grade-summary">${report.summary}</p>

      <div class="stats-3">
        <div class="stat-box">
          <div class="stat-val">${(report.totalVolume / 1000).toFixed(1)}t</div>
          <div class="stat-lbl">総挙上重量</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">${report.activeDays}日</div>
          <div class="stat-lbl">トレ日数 (週${report.freqPerWeek})</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">${report.totalSets}</div>
          <div class="stat-lbl">合計セット数</div>
        </div>
      </div>

      <button id="coach-open-pres" class="primary-btn full">▶ 成長プレゼンを見る</button>
    </div>

    ${
      report.balanceAdvice
        ? `<div class="advice-card">
            <div class="advice-header">
              <span class="advice-ex-name">⚖️ 部位バランス診断</span>
              <span class="tone-badge tone-good">コンディショニング</span>
            </div>
            <p class="advice-body">${report.balanceAdvice}</p>
          </div>`
        : ''
    }

    <div class="card-title-row" style="margin: 14px 2px 8px;">
      <span class="card-label">種目別アドバイス＆次の目標</span>
    </div>

    ${report.exerciseAnalyses
      .map((a) => {
        const latestStr = a.hasData
          ? `${a.latest.maxWeight}kg × ${a.latest.sets.map((s) => s.reps).join(',')}`
          : '未記録';
        return `
          <div class="advice-card">
            <div class="advice-header">
              <span class="advice-ex-name">${a.exercise.name}</span>
              <span class="tone-badge tone-${a.advice.tone}">${a.advice.tag}</span>
            </div>
            <div class="advice-title">${a.advice.title}</div>
            <p class="advice-body">${a.advice.body}</p>
            ${
              a.hasData
                ? `<div class="advice-metrics">
                    <span>最新: <strong>${latestStr}</strong></span>
                    <span>換算MAX: <strong>${a.best1RM}kg</strong></span>
                    <span>伸び: <strong>${a.rmGain >= 0 ? '+' : ''}${a.rmGain}kg</strong></span>
                  </div>`
                : ''
            }
          </div>
        `;
      })
      .join('')}
  `;

  viewCoach.querySelectorAll('[data-ana-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      analyticsExerciseId = btn.dataset.anaEx;
      renderCoach();
    });
  });

  viewCoach.querySelectorAll('[data-ana-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      analyticsMetric = btn.dataset.anaMetric;
      renderCoach();
    });
  });

  document.getElementById('coach-open-pres')?.addEventListener('click', openPresentation);
}

/* ===========================
   Render: Tab 4 Settings
=========================== */
function renderSettings() {
  const recentSessions = groupBySession(state.logs).reverse().slice(0, 10);
  const currentSound = ALARM_SOUNDS.some((s) => s.id === state.settings?.alarmSound)
    ? state.settings.alarmSound
    : 'morning-breeze';
  const currentDuration = state.settings?.alarmDuration >= 3 ? state.settings.alarmDuration : 5;
  const currentSoundObj = ALARM_SOUNDS.find((s) => s.id === currentSound);
  const playingId = getPlayingSoundId();
  const visibleSounds =
    selectedSoundCat === 'all'
      ? ALARM_SOUNDS
      : ALARM_SOUNDS.filter((s) => s.cat === selectedSoundCat);

  viewSettings.innerHTML = `
    <div class="card">
      <div class="card-title-row">
        <span class="card-label">🎵 癒し×やる気メロディー（再タップで停止）</span>
        <span class="card-label">現在：${currentSoundObj?.name || currentSound}</span>
      </div>

      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
        <span class="card-label">鳴らす長さ</span>
      </div>
      <div class="metric-tabs" style="grid-template-columns: repeat(4, 1fr); margin-bottom:12px;">
        ${ALARM_DURATIONS.map(
          (d) => `
            <button class="metric-tab ${currentDuration === d.sec ? 'active' : ''}" data-alarm-dur="${d.sec}">
              ${d.label}
            </button>
          `
        ).join('')}
      </div>

      <div class="pres-chart-tabs" style="margin-bottom:10px;">
        ${SOUND_CATEGORIES.map(
          (c) => `
            <button class="chart-tab ${selectedSoundCat === c.id ? 'active' : ''}" data-sound-cat="${c.id}">
              ${c.label}
            </button>
          `
        ).join('')}
      </div>

      <div class="sound-grid">
        ${visibleSounds
          .map((s) => {
            const isSelected = s.id === currentSound;
            const isPlaying = s.id === playingId;
            return `
              <button class="sound-option ${isSelected ? 'active' : ''}" data-sound-id="${s.id}">
                <span class="sound-option-title">${isPlaying ? '■ ' : isSelected ? '● ' : ''}${s.name}</span>
                <span class="sound-option-sub">${isPlaying ? '再生中（もう一度押すと停止）' : s.sub}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-title-row">
        <span class="card-label">データ管理・同期設定</span>
        <span class="tone-badge tone-neutral">${state.isDemo ? 'デモモード' : '本番記録中'}</span>
      </div>
      <div class="settings-actions">
        ${
          state.isDemo
            ? `<button id="start-fresh-btn" class="primary-btn full">デモ履歴を消して自分の記録を始める</button>`
            : `<button id="load-demo-btn" class="secondary-btn">サンプル成長履歴を読み込んで試す</button>`
        }
        <button id="export-json-btn" class="secondary-btn">データをJSONでバックアップ保存</button>
        <label class="secondary-btn" style="text-align:center; display:block;">
          JSONバックアップを復元
          <input id="import-json-input" type="file" accept="application/json" style="display:none;" />
        </label>
        <button id="clear-all-btn" class="secondary-btn danger">すべての記録をリセット</button>
      </div>
      <p class="advice-body" style="margin-top:10px; font-size:12px;">
        ※ Step 2 で Supabase / Firebase を接続すると、iPhone と Android で自動同期できるようになります。
      </p>
    </div>

    <div class="card-title-row" style="margin: 14px 2px 8px;">
      <span class="card-label">直近のトレーニング一覧</span>
    </div>

    ${
      recentSessions.length === 0
        ? `<div class="card"><div class="empty-hint">まだ履歴がありません</div></div>`
        : recentSessions
            .map((s) => {
              const ex = state.exercises.find((e) => e.id === s.exerciseId);
              return `
                <div class="history-session">
                  <div class="history-head">
                    <span class="history-ex">${ex ? ex.name : s.exerciseId}</span>
                    <span class="history-date">${s.date} ・ 総負荷 ${Math.round(s.volume).toLocaleString()}kg</span>
                  </div>
                  <div class="history-chips">
                    ${s.sets
                      .map((set, i) => `<span class="history-chip">#${i + 1} ${set.weight}kg×${set.reps}</span>`)
                      .join('')}
                  </div>
                </div>
              `;
            })
            .join('')
    }
  `;

  viewSettings.querySelectorAll('[data-alarm-dur]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dur = Number(btn.dataset.alarmDur);
      state = {
        ...state,
        updatedAt: new Date().toISOString(),
        settings: {
          ...(state.settings || {}),
          alarmDuration: dur
        }
      };
      saveState(state);
      scheduleCloudPush();
      playAlarmSound(currentSound, dur, false);
      showToast(`鳴らす長さを「${dur}秒」に変更しました`);
      renderSettings();
    });
  });

  viewSettings.querySelectorAll('[data-sound-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSoundCat = btn.dataset.soundCat;
      renderSettings();
    });
  });

  viewSettings.querySelectorAll('[data-sound-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const soundId = btn.dataset.soundId;
      const dur = state.settings?.alarmDuration >= 3 ? state.settings.alarmDuration : 5;
      state = {
        ...state,
        updatedAt: new Date().toISOString(),
        settings: {
          ...(state.settings || {}),
          alarmSound: soundId
        }
      };
      saveState(state);
      scheduleCloudPush();
      const started = playAlarmSound(soundId, dur, true);
      const found = ALARM_SOUNDS.find((s) => s.id === soundId);
      if (started) {
        showToast(`「${found?.name || soundId}」を選択（再タップで停止）`);
      } else {
        showToast('再生を停止しました');
      }
      renderSettings();
    });
  });

  document.getElementById('start-fresh-btn')?.addEventListener('click', () => {
    state = createEmptyState();
    state.updatedAt = new Date().toISOString();
    saveState(state);
    scheduleCloudPush();
    showToast('デモ履歴をクリアしました！今日から記録スタート');
    renderAll();
  });

  document.getElementById('load-demo-btn')?.addEventListener('click', () => {
    state = createDemoState();
    state.updatedAt = new Date().toISOString();
    saveState(state);
    showToast('サンプル成長履歴を読み込みました');
    renderAll();
  });

  document.getElementById('clear-all-btn')?.addEventListener('click', () => {
    if (confirm('すべての記録を消去しますか？')) {
      state = createEmptyState();
      state.updatedAt = new Date().toISOString();
      saveState(state);
      scheduleCloudPush();
      showToast('記録をリセットしました');
      renderAll();
    }
  });

  document.getElementById('export-json-btn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iron-log-backup-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('バックアップを保存しました');
  });

  document.getElementById('import-json-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed.exercises && Array.isArray(parsed.logs)) {
          state = parsed;
          saveState(state);
          showToast('データを復元しました');
          renderAll();
        }
      } catch {
        showToast('ファイルの読み込みに失敗しました');
      }
    };
    reader.readAsText(file);
  });
}

/* ===========================
   Presentation Mode (ワンクリック切替)
=========================== */
function renderPresentation() {
  const report = buildReport(state, 30);
  const totalSlides = PRES_TABS.length;
  presSlideIndex = Math.max(0, Math.min(totalSlides - 1, presSlideIndex));

  // ワンクリック切替タブ
  presTabsEl.innerHTML = PRES_TABS.map(
    (t) => `
      <button class="pres-tab-btn ${t.idx === presSlideIndex ? 'active' : ''}" data-pres-jump="${t.idx}">
        ${t.label}
      </button>
    `
  ).join('');

  presTabsEl.querySelectorAll('[data-pres-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      presSlideIndex = Number(btn.dataset.presJump);
      renderPresentation();
    });
  });

  presCounter.textContent = `${presSlideIndex + 1} / ${totalSlides}`;
  document.getElementById('pres-prev-btn').disabled = presSlideIndex === 0;
  document.getElementById('pres-next-btn').textContent =
    presSlideIndex === totalSlides - 1 ? '完了 ✓' : '次へ →';

  if (presSlideIndex === 0) {
    presStage.innerHTML = `
      <div class="slide-kicker">01 // 30-DAY VOLUME</div>
      <h2 class="slide-title">直近30日間の総挙上重量</h2>
      <div class="slide-big-num">${report.totalVolume.toLocaleString()}<span style="font-size:22px;"> kg</span></div>
      <p class="slide-desc">
        稼働日数 <strong>${report.activeDays}日</strong>（週平均 <strong>${report.freqPerWeek}回</strong>）・合計 <strong>${report.totalSets}セット</strong> / <strong>${report.totalReps}レップ</strong>。
      </p>
      <div class="slide-card">
        <div class="card-label">客観評価</div>
        <div style="display:flex; align-items:center; gap:12px; margin-top:8px;">
          <div class="grade-badge">${report.grade}</div>
          <div style="font-size:15px; font-weight:800;">${report.headline}</div>
        </div>
      </div>
    `;
  } else if (presSlideIndex === 1) {
    const mvp = report.mvp;
    presStage.innerHTML = mvp
      ? `
        <div class="slide-kicker">02 // MOST IMPROVED</div>
        <h2 class="slide-title">いま最も伸びている種目</h2>
        <div class="slide-big-num" style="font-size:38px;">${mvp.exercise.name}</div>
        <p class="slide-desc">
          初回の記録から換算MAX (1RM) が <strong>${mvp.rmGain >= 0 ? '+' : ''}${mvp.rmGain}kg</strong>、
          1セッションあたりの総負荷が <strong>${mvp.volGainPct >= 0 ? '+' : ''}${mvp.volGainPct}%</strong> アップしました。
        </p>
        <div class="slide-card">
          <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
            <span class="card-label">初回 (${mvp.first.date.slice(5)})</span>
            <strong>${mvp.first.maxWeight}kg × ${mvp.first.sets.map((s) => s.reps).join(', ')}回</strong>
          </div>
          <div style="display:flex; justify-content:space-between; color:var(--accent);">
            <span class="card-label" style="color:var(--accent);">最新 (${mvp.latest.date.slice(5)})</span>
            <strong>${mvp.latest.maxWeight}kg × ${mvp.latest.sets.map((s) => s.reps).join(', ')}回</strong>
          </div>
        </div>
      `
      : `<div class="slide-title">まだ成長データが不足しています</div><p class="slide-desc">2回以上記録すると、伸び率ハイライトが表示されます。</p>`;
  } else if (presSlideIndex === 2) {
    const targetEx =
      state.exercises.find((e) => e.id === presChartExerciseId) || state.exercises[0];
    const targetAnalysis = report.exerciseAnalyses.find((a) => a.exercise.id === targetEx.id);
    const meta = getMetricMeta(presChartMetric);

    presStage.innerHTML = `
      <div class="slide-kicker">03 // GROWTH CURVE</div>
      <h2 class="slide-title">種目別の成長推移</h2>
      <div class="pres-chart-tabs">
        ${state.exercises
          .map(
            (e) =>
              `<button class="chart-tab ${e.id === targetEx.id ? 'active' : ''}" data-chart-ex="${e.id}">${e.name}</button>`
          )
          .join('')}
      </div>
      <div class="metric-tabs">
        <button class="metric-tab ${presChartMetric === '1rm' ? 'active' : ''}" data-pres-metric="1rm">換算MAX (1RM)</button>
        <button class="metric-tab ${presChartMetric === 'weight' ? 'active' : ''}" data-pres-metric="weight">持ち上げた重量</button>
        <button class="metric-tab ${presChartMetric === 'volume' ? 'active' : ''}" data-pres-metric="volume">総重量</button>
      </div>
      <div class="slide-card">
        <div class="card-title-row">
          <span class="card-label">${targetEx.name}：${meta.label}</span>
        </div>
        ${buildLineChartSVG(targetAnalysis?.sessions || [], presChartMetric, targetEx.color || '#38bdf8')}
      </div>
    `;

    presStage.querySelectorAll('[data-chart-ex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        presChartExerciseId = btn.dataset.chartEx;
        renderPresentation();
      });
    });

    presStage.querySelectorAll('[data-pres-metric]').forEach((btn) => {
      btn.addEventListener('click', () => {
        presChartMetric = btn.dataset.presMetric;
        renderPresentation();
      });
    });
  } else if (presSlideIndex === 3) {
    presStage.innerHTML = `
      <div class="slide-kicker">04 // PERSONAL RECORDS</div>
      <h2 class="slide-title">種目別の最大重量＆換算MAX</h2>
      ${report.exerciseAnalyses
        .map(
          (a) => `
          <div class="slide-card" style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <div style="font-weight:800; font-size:16px;">${a.exercise.name}</div>
              <div style="font-size:12px; color:var(--text-muted); margin-top:3px;">
                ${a.hasData ? `実測MAX ${a.bestWeight}kg / <span style="color:#e2e8f0; font-weight:700;">換算1RM ${a.best1RM}kg</span>` : '未記録'}
              </div>
            </div>
            <span class="tone-badge tone-${a.advice.tone}">${a.advice.tag}</span>
          </div>
        `
        )
        .join('')}
    `;
  } else {
    const missions = report.exerciseAnalyses
      .filter((a) => a.hasData)
      .map((a) => `<li><strong>${a.exercise.name}</strong>：${a.advice.title}</li>`)
      .join('');

    presStage.innerHTML = `
      <div class="slide-kicker">05 // COACH VERDICT</div>
      <h2 class="slide-title">専属トレーナー総評</h2>
      <div class="slide-card">
        <p class="slide-desc" style="margin:0; font-size:14px;">${report.summary}</p>
      </div>
      <div class="slide-card">
        <div class="card-label" style="margin-bottom:8px;">次のトレーニングの具体的ミッション</div>
        <ul style="margin:0; padding-left:18px; line-height:1.8; font-size:13px; color:#e2e8f0;">
          ${missions || '<li>まずは今日の1セットを記録しよう！</li>'}
        </ul>
      </div>
    `;
  }
}

function openPresentation() {
  presSlideIndex = 0;
  presChartExerciseId = selectedExerciseId || state.exercises[0]?.id;
  presChartMetric = '1rm';
  presOverlay.classList.remove('hidden');
  renderPresentation();
}

function closePresentation() {
  presOverlay.classList.add('hidden');
}

document.getElementById('open-pres-btn').addEventListener('click', openPresentation);
document.getElementById('close-pres-btn').addEventListener('click', closePresentation);
document.getElementById('pres-prev-btn').addEventListener('click', () => {
  if (presSlideIndex > 0) {
    presSlideIndex -= 1;
    renderPresentation();
  }
});
document.getElementById('pres-next-btn').addEventListener('click', () => {
  if (presSlideIndex < PRES_TABS.length - 1) {
    presSlideIndex += 1;
    renderPresentation();
  } else {
    closePresentation();
  }
});

/* ===========================
   Navigation & Modal
=========================== */
function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  document.getElementById(`view-${tab}`).classList.add('active');
  document.querySelectorAll('.nav-item').forEach((n) => {
    n.classList.toggle('active', n.dataset.tab === tab);
  });
  renderAll();
}

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('close-modal-btn').addEventListener('click', () => {
  exerciseModal.classList.add('hidden');
});

document.getElementById('add-exercise-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = addExercise(state, {
    name: fd.get('name'),
    bodyPart: fd.get('bodyPart'),
    defaultWeight: fd.get('defaultWeight'),
    weightStep: fd.get('weightStep'),
    targetReps: fd.get('targetReps'),
    targetSets: 4,
    restSeconds: 240
  });
  state = res.state;
  state.updatedAt = new Date().toISOString();
  saveState(state);
  scheduleCloudPush();
  selectedExerciseId = res.exercise.id;
  analyticsExerciseId = res.exercise.id;
  selectedReps = null;
  customRepDraft = '';
  e.target.reset();
  exerciseModal.classList.add('hidden');
  showToast(`「${res.exercise.name}」を追加しました`);
  renderAll();
});

function renderAll() {
  demoBadge.classList.toggle('hidden', !state.isDemo);
  if (activeTab === 'workout') renderWorkout();
  if (activeTab === 'calendar') renderCalendar();
  if (activeTab === 'coach') renderCoach();
  if (activeTab === 'settings') renderSettings();
}

// Cloud Modal Events
document.getElementById('open-cloud-btn')?.addEventListener('click', () => {
  cloudModal.classList.remove('hidden');
});

document.getElementById('close-cloud-modal-btn')?.addEventListener('click', () => {
  cloudModal.classList.add('hidden');
});

cloudLoginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    await signInCloud(fd.get('email'), fd.get('password'));
    e.target.reset();
    showToast('ログインしました！クラウドと同期します');
    await syncFromCloud(true);
    cloudModal.classList.add('hidden');
  } catch (err) {
    showToast(`ログイン失敗: ${err.message || '確認してください'}`);
  }
});

document.getElementById('cloud-sync-now-btn')?.addEventListener('click', async () => {
  await syncFromCloud(true);
});

document.getElementById('cloud-logout-btn')?.addEventListener('click', async () => {
  await signOutCloud();
  showToast('ログアウトしました');
});

// Init Supabase Cloud Sync
initCloud((info) => {
  updateCloudUI(info);
  if (info.status === 'signed_in' && !hasInitialPulled) {
    hasInitialPulled = true;
    syncFromCloud(false);
  }
});

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Initial Render
renderAll();
