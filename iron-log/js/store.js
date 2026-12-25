/**
 * データ永続化・リポジトリ層
 * Step 2 で Supabase / Firebase へそのまま差し替えられるように
 * すべての読み書きをこのモジュール経由に集約しています。
 */

const STORAGE_KEY = 'iron_log_data_v1';

export const EXERCISE_COLORS = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#f97316'];

export const DEFAULT_EXERCISES = [
  {
    id: 'bench-press',
    name: 'ベンチプレス',
    bodyPart: '胸',
    color: '#38bdf8',
    defaultWeight: 100,
    weightStep: 2.5,
    targetReps: 6,
    targetSets: 4,
    restSeconds: 240,
    note: 'バーベル'
  },
  {
    id: 'shoulder-press',
    name: 'ショルダープレス',
    bodyPart: '肩',
    color: '#a78bfa',
    defaultWeight: 22.5,
    weightStep: 1.25,
    targetReps: 6,
    targetSets: 4,
    restSeconds: 240,
    note: 'ダンベル片手 / 固定重量'
  },
  {
    id: 'deadlift',
    name: 'デッドリフト',
    bodyPart: '背中・脚',
    color: '#34d399',
    defaultWeight: 95,
    weightStep: 5,
    targetReps: 5,
    targetSets: 3,
    restSeconds: 240,
    note: 'バーベル'
  }
];

function formatDateOffset(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTodayStr() {
  return formatDateOffset(0);
}

/**
 * 初回起動時に成長プレゼン・総評の動作をすぐ体感できるサンプル履歴
 * （設定画面からワンタップで空の状態にリセット可能）
 */
export function createDemoState() {
  const logs = [];
  let seq = 1;
  const pushSession = (daysAgo, exerciseId, weight, repsList) => {
    const date = formatDateOffset(daysAgo);
    repsList.forEach((reps, idx) => {
      logs.push({
        id: `demo-${seq++}`,
        date,
        timestamp: Date.now() - daysAgo * 86400000 + idx * 180000,
        exerciseId,
        weight,
        reps
      });
    });
  };

  // ベンチプレス: 95kg -> 100kg で5〜6回×4セットへ順調に成長
  pushSession(32, 'bench-press', 95, [5, 5, 4, 4]);
  pushSession(27, 'bench-press', 95, [6, 5, 5, 5]);
  pushSession(21, 'bench-press', 97.5, [5, 5, 5, 4]);
  pushSession(16, 'bench-press', 100, [5, 4, 4, 4]);
  pushSession(11, 'bench-press', 100, [5, 5, 5, 4]);
  pushSession(6, 'bench-press', 100, [6, 5, 5, 5]);
  pushSession(2, 'bench-press', 100, [6, 6, 5, 5]);

  // ショルダープレス: 20kg -> 22.5kg で5回前後
  pushSession(30, 'shoulder-press', 20, [6, 5, 5]);
  pushSession(24, 'shoulder-press', 22.5, [4, 4, 3]);
  pushSession(18, 'shoulder-press', 22.5, [5, 4, 4]);
  pushSession(12, 'shoulder-press', 22.5, [5, 5, 4]);
  pushSession(7, 'shoulder-press', 22.5, [5, 5, 5]);
  pushSession(3, 'shoulder-press', 22.5, [6, 5, 5]);

  // デッドリフト: 90kg -> 95kg -> 100kg
  pushSession(29, 'deadlift', 90, [5, 5, 5]);
  pushSession(20, 'deadlift', 95, [5, 5, 4]);
  pushSession(13, 'deadlift', 95, [6, 5, 5]);
  pushSession(5, 'deadlift', 100, [5, 5, 4]);

  return {
    version: 1,
    isDemo: true,
    exercises: structuredClone(DEFAULT_EXERCISES),
    logs,
    settings: {
      defaultRestSeconds: 240,
      alarmSound: 'morning-breeze',
      alarmDuration: 5,
      syncProvider: 'local'
    }
  };
}

export function createEmptyState() {
  return {
    version: 1,
    isDemo: false,
    exercises: structuredClone(DEFAULT_EXERCISES),
    logs: [],
    settings: {
      defaultRestSeconds: 240,
      alarmSound: 'morning-breeze',
      alarmDuration: 5,
      syncProvider: 'local'
    }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = createDemoState();
      saveState(demo);
      return demo;
    }
    const parsed = JSON.parse(raw);
    if (!parsed.exercises || !Array.isArray(parsed.logs)) {
      return createDemoState();
    }
    parsed.exercises = parsed.exercises.map((ex, idx) => ({
      ...ex,
      color: ex.color || EXERCISE_COLORS[idx % EXERCISE_COLORS.length],
      restSeconds: 240
    }));
    parsed.settings = {
      ...(parsed.settings || {}),
      defaultRestSeconds: 240,
      alarmSound: parsed.settings?.alarmSound || 'morning-breeze',
      alarmDuration: parsed.settings?.alarmDuration >= 3 ? parsed.settings.alarmDuration : 5
    };
    return parsed;
  } catch {
    return createDemoState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addSetLog(state, { exerciseId, weight, reps, date = getTodayStr() }) {
  const newLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date,
    timestamp: Date.now(),
    exerciseId,
    weight: Number(weight),
    reps: Number(reps)
  };
  const next = {
    ...state,
    exercises: state.exercises.map((ex) =>
      ex.id === exerciseId ? { ...ex, defaultWeight: Number(weight) } : ex
    ),
    logs: [...state.logs, newLog]
  };
  saveState(next);
  return next;
}

export function deleteSetLog(state, logId) {
  const next = {
    ...state,
    logs: state.logs.filter((l) => l.id !== logId)
  };
  saveState(next);
  return next;
}

export function updateSetLog(state, logId, { weight, reps }) {
  const next = {
    ...state,
    logs: state.logs.map((l) =>
      l.id === logId ? { ...l, weight: Number(weight), reps: Number(reps) } : l
    )
  };
  saveState(next);
  return next;
}

export function addExercise(state, { name, bodyPart, defaultWeight, weightStep, targetReps, targetSets, restSeconds }) {
  const id = `ex-${Date.now()}`;
  const ex = {
    id,
    name: name.trim(),
    bodyPart: bodyPart || '全身',
    color: EXERCISE_COLORS[state.exercises.length % EXERCISE_COLORS.length],
    defaultWeight: Number(defaultWeight) || 20,
    weightStep: Number(weightStep) || 2.5,
    targetReps: Number(targetReps) || 6,
    targetSets: Number(targetSets) || 4,
    restSeconds: Number(restSeconds) || 240,
    note: ''
  };
  const next = {
    ...state,
    exercises: [...state.exercises, ex]
  };
  saveState(next);
  return { state: next, exercise: ex };
}

export function updateExerciseWeight(state, exerciseId, weight) {
  const next = {
    ...state,
    exercises: state.exercises.map((ex) =>
      ex.id === exerciseId ? { ...ex, defaultWeight: Math.max(0, Number(weight)) } : ex
    )
  };
  saveState(next);
  return next;
}
