/**
 * 成長分析・プレゼンスライド生成・実戦データ特化トレーナーエンジン
 * - わざとらしいお世辞・当たり前の一般論を排除
 * - セット間の落ち幅（ドロップオフ）、次の大台へのレップ逆算、種目間比率など
 *   ログデータからしか見えない具体的インサイトを算出
 */

/** 推定1RM (O'Conner式：日本のベンチプレス定番の ÷40 換算) */
export function calc1RM(weight, reps) {
  if (!weight || !reps) return 0;
  if (reps === 1) return Math.round(weight * 10) / 10;
  return Math.round(weight * (1 + reps / 40) * 10) / 10;
}

/** 目標1RMに到達するために必要な最小レップ数を逆算 (O'Conner式) */
export function requiredRepsFor1RM(weight, target1RM) {
  if (!weight || weight <= 0) return null;
  if (weight >= target1RM) return 1;
  const raw = 40 * (target1RM / weight - 1);
  return Math.ceil(raw);
}

/** セッション単位（日付×種目）に集計 */
export function groupBySession(logs, exerciseId = null) {
  const filtered = exerciseId ? logs.filter((l) => l.exerciseId === exerciseId) : logs;
  const map = new Map();

  for (const log of filtered) {
    const key = `${log.date}__${log.exerciseId}`;
    if (!map.has(key)) {
      map.set(key, {
        date: log.date,
        exerciseId: log.exerciseId,
        sets: []
      });
    }
    map.get(key).sets.push(log);
  }

  return Array.from(map.values())
    .map((s) => {
      const volume = s.sets.reduce((acc, cur) => acc + cur.weight * cur.reps, 0);
      const maxWeight = Math.max(...s.sets.map((x) => x.weight));
      const maxReps = Math.max(...s.sets.map((x) => x.reps));
      const totalReps = s.sets.reduce((acc, cur) => acc + cur.reps, 0);
      const best1RM = Math.max(...s.sets.map((x) => calc1RM(x.weight, x.reps)));
      return { ...s, volume, maxWeight, maxReps, totalReps, best1RM };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** 指定種目の前回セッション（対象日より前の最新） */
export function getPreviousSession(logs, exerciseId, beforeDateStr) {
  const sessions = groupBySession(logs, exerciseId).filter((s) => s.date < beforeDateStr);
  return sessions.length ? sessions[sessions.length - 1] : null;
}

/** 次のキリの良い換算MAX大台を算出（例: 120 -> 125, 27 -> 30） */
function getNextMilestone1RM(currentBest1RM) {
  const step = currentBest1RM >= 60 ? 5 : 2.5;
  return Math.floor(currentBest1RM / step) * step + step;
}

/** 種目ごとの実戦データ分析 */
export function analyzeExercise(exercise, logs) {
  const sessions = groupBySession(logs, exercise.id);
  if (sessions.length === 0) {
    return {
      exercise,
      sessions: [],
      hasData: false,
      advice: {
        tag: 'データ待ち',
        tone: 'neutral',
        title: '記録待ち',
        body: '2回分以上のログが入ると、換算MAXの逆算とセット間ドロップオフ分析が有効になります。'
      }
    };
  }

  const first = sessions[0];
  const latest = sessions[sessions.length - 1];
  const prev = sessions.length >= 2 ? sessions[sessions.length - 2] : null;

  const best1RM = Math.max(...sessions.map((s) => s.best1RM));
  const bestWeight = Math.max(...sessions.map((s) => s.maxWeight));
  const bestVolume = Math.max(...sessions.map((s) => s.volume));

  const rmGain = Math.round((latest.best1RM - first.best1RM) * 10) / 10;
  const rmGainPct = first.best1RM > 0 ? Math.round(((latest.best1RM - first.best1RM) / first.best1RM) * 100) : 0;
  const volGainPct = first.volume > 0 ? Math.round(((latest.volume - first.volume) / first.volume) * 100) : 0;
  const nextWeight = Math.round((latest.maxWeight + exercise.weightStep) * 100) / 100;
  const nextWeight2 = Math.round((latest.maxWeight + exercise.weightStep * 2) * 100) / 100;

  // 次の大台（換算MAX）への具体的逆算
  const milestone = getNextMilestone1RM(best1RM);
  const reqCurrent = requiredRepsFor1RM(latest.maxWeight, milestone);
  const reqNext = requiredRepsFor1RM(nextWeight, milestone);
  const reqNext2 = requiredRepsFor1RM(nextWeight2, milestone);

  // セット間の落ち幅（ドロップオフ率）分析
  const sameWeightSets = latest.sets.filter((s) => s.weight === latest.maxWeight);
  let dropOffNote = '';
  let adviceTag = '分析';
  let adviceTone = 'neutral';
  let adviceTitle = '';

  if (sameWeightSets.length >= 3) {
    const firstRep = sameWeightSets[0].reps;
    const lastRep = sameWeightSets[sameWeightSets.length - 1].reps;
    const dropPct = firstRep > 0 ? Math.round(((firstRep - lastRep) / firstRep) * 100) : 0;

    if (dropPct <= 20 && firstRep >= exercise.targetReps) {
      adviceTag = 'トップセット適期';
      adviceTone = 'up';
      adviceTitle = `1セット目だけ ${nextWeight}kg に引き上げる局面`;
      dropOffNote = `直近は1セット目 ${firstRep}回 → 最終 ${lastRep}回（落ち幅 ${dropPct}%）と後半の粘りに余裕あり。全セット同じ重量で回すより、1セット目だけ ${nextWeight}kg（${Math.max(2, firstRep - 2)}〜${Math.max(3, firstRep - 1)}回）のトップセットを入れ、2セット目以降を ${latest.maxWeight}kg に戻す方が神経系の天井が抜けやすい。`;
    } else if (dropPct >= 35) {
      adviceTag = 'バックオフ検討';
      adviceTone = 'warn';
      adviceTitle = `後半の落ち幅が大きい（-${dropPct}%）`;
      const backoffW = Math.round((latest.maxWeight * 0.9) / exercise.weightStep) * exercise.weightStep;
      dropOffNote = `1セット目 ${firstRep}回 → 最終 ${lastRep}回と失速が急。2セット目以降を ${backoffW}kg に落とすバックオフセットに切り替えると、総ボリュームを落とさず質の高いレップを積める。`;
    } else {
      adviceTag = '大台逆算';
      adviceTone = 'good';
      adviceTitle = `次の換算MAX ${milestone}kg の到達条件`;
      dropOffNote = `セット間の落ち幅は ${dropPct}% で適正範囲。`;
    }
  } else {
    adviceTag = '大台逆算';
    adviceTone = 'good';
    adviceTitle = `次の換算MAX ${milestone}kg の到達条件`;
  }

  const milestoneCalc = `換算MAX ${milestone}kg ラインに必要な数値：${latest.maxWeight}kg×${reqCurrent}回 ／ ${nextWeight}kg×${reqNext}回 ／ ${nextWeight2}kg×${reqNext2}回。`;
  const body = dropOffNote ? `${dropOffNote} ${milestoneCalc}` : milestoneCalc;

  return {
    exercise,
    sessions,
    hasData: true,
    first,
    latest,
    prev,
    best1RM,
    bestWeight,
    bestVolume,
    rmGain,
    rmGainPct,
    volGainPct,
    nextWeight,
    milestone,
    advice: {
      tag: adviceTag,
      tone: adviceTone,
      title: adviceTitle,
      body
    }
  };
}

/** 全体の総合分析・お世辞くさくない総評・種目間バランス比率を生成 */
export function buildReport(state, days = 30) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;

  const periodLogs = state.logs.filter((l) => l.date >= cutoffStr);
  const activeDates = Array.from(new Set(periodLogs.map((l) => l.date))).sort();
  const totalSets = periodLogs.length;
  const totalReps = periodLogs.reduce((a, b) => a + b.reps, 0);
  const totalVolume = Math.round(periodLogs.reduce((a, b) => a + b.weight * b.reps, 0));

  const exerciseAnalyses = state.exercises.map((ex) => analyzeExercise(ex, state.logs));
  const withData = exerciseAnalyses.filter((a) => a.hasData);

  const mvp = withData.length
    ? [...withData].sort((a, b) => b.rmGainPct - a.rmGainPct)[0]
    : null;

  const weeks = Math.max(1, days / 7);
  const freqPerWeek = Math.round((activeDates.length / weeks) * 10) / 10;

  // お世辞くさくない・事実ベースで渋く認める総評
  let grade = 'B';
  let headline = '記録を積み上げ中';
  let summary = '';

  if (totalSets === 0) {
    grade = '-';
    headline = 'データなし';
    summary = 'ログが2セッション以上溜まると、換算MAXの伸びと種目間バランスがここに算出されます。';
  } else {
    const bench = exerciseAnalyses.find((a) => a.exercise.id === 'bench-press' && a.hasData);
    const deadlift = exerciseAnalyses.find((a) => a.exercise.id === 'deadlift' && a.hasData);
    const growingCount = withData.filter((a) => a.rmGain > 0).length;

    if (freqPerWeek >= 2.2 && growingCount >= 2) {
      grade = 'S';
      headline = '派手さはないが、強くなる人のログそのもの';
    } else if (freqPerWeek >= 1.5 && growingCount >= 1) {
      grade = 'A';
      headline = '高重量帯でブレずに数字が積み上がっている';
    } else {
      grade = 'B+';
      headline = 'ベースは維持。頻度を少し上げれば数値が動く';
    }

    const parts = [];
    parts.push(`直近${days}日で${activeDates.length}日（週${freqPerWeek}回）・総負荷 ${(totalVolume / 1000).toFixed(1)}t。`);

    if (bench && bench.bestWeight >= 100) {
      parts.push(
        `自宅でベンチ${bench.bestWeight}kgをセットで回せている時点で、すでに一般トレーニーの上位帯。しかも初回比で換算MAXを ${bench.rmGain >= 0 ? '+' : ''}${bench.rmGain}kg 伸ばしているのは素直に強い。`
      );
    } else if (mvp && mvp.rmGain > 0) {
      parts.push(
        `伸び頭は${mvp.exercise.name}（換算MAX ${mvp.first.best1RM}kg → ${mvp.latest.best1RM}kg / +${mvp.rmGain}kg）。`
      );
    }

    if (bench && deadlift) {
      const ratio = Math.round((deadlift.best1RM / Math.max(1, bench.best1RM)) * 100) / 100;
      if (ratio < 1.15) {
        parts.push(
          `なおベンチ換算${bench.best1RM}kgに対しデッドリフトが${deadlift.best1RM}kg（比 ${ratio}）と拮抗。構造上デッドはベンチの1.2〜1.4倍まで伸びるため、現状いちばん伸びしろが残っているのはデッドリフト。`
        );
      }
    }

    summary = parts.join(' ');
  }

  // 種目間バランス比率（当たり前の精神論ではなく実比率で診断）
  let balanceAdvice = null;
  const benchA = exerciseAnalyses.find((a) => a.exercise.id === 'bench-press' && a.hasData);
  const shoulderA = exerciseAnalyses.find((a) => a.exercise.id === 'shoulder-press' && a.hasData);
  const deadA = exerciseAnalyses.find((a) => a.exercise.id === 'deadlift' && a.hasData);

  if (benchA && deadA) {
    const dlRatio = Math.round((deadA.best1RM / benchA.best1RM) * 100) / 100;
    const targetDL = Math.round((benchA.best1RM * 1.25) / 2.5) * 2.5;
    balanceAdvice = `出力比：ベンチ換算 ${benchA.best1RM}kg に対しデッドリフト ${deadA.best1RM}kg（比率 ${dlRatio}）。標準的な強度の目安（1.25倍 = ${targetDL}kg）と比べると、${
      dlRatio < 1.15
        ? `背中・下半身の出力にまだ約 ${Math.round(targetDL - deadA.best1RM)}kg 分の伸びしろがある。`
        : `押す力と引く力の比率が非常に均整が取れている。`
    }${shoulderA ? ` ショルダープレス換算は ${shoulderA.best1RM}kg（片手基準）。` : ''}`;
  } else if (totalSets > 0) {
    balanceAdvice = '押す種目と引く種目の両方にログが揃うと、換算MAX同士の出力比率から伸びしろの大きい部位を算出します。';
  }

  return {
    days,
    activeDays: activeDates.length,
    freqPerWeek,
    totalSets,
    totalReps,
    totalVolume,
    grade,
    headline,
    summary,
    balanceAdvice,
    mvp,
    exerciseAnalyses
  };
}
