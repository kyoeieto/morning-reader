/**
 * 癒し系 × やる気が出る温かいメロディー 30選（Web Audio API）
 * - 耳に刺さる矩形波・ノコギリ波・高周波ビープを全廃
 * - すべての音をローパスフィルター＋柔らかいエコーで丸く温かい響きに整形
 * - 同じ曲を再タップで即停止できるトグル再生に対応
 */

export const SOUND_CATEGORIES = [
  { id: 'all', label: 'すべて (30)' },
  { id: 'morning', label: '朝・爽やか' },
  { id: 'focus', label: '静かなやる気' },
  { id: 'lofi', label: 'エレピ・Lo-Fi' },
  { id: 'acoustic', label: 'ハープ・木琴' },
  { id: 'ambient', label: '深い癒し' }
];

// 音階ヘルパー（中音域中心で耳に優しい帯域）
const N = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0
};

export const ALARM_SOUNDS = [
  // 朝・爽やか (6)
  { id: 'morning-breeze', cat: 'morning', name: 'モーニングブリーズ', sub: '爽やかに背中を押すピアノ', timbre: 'epiano', notes: [N.C4, N.E4, N.G4, N.B4, N.C5, N.G4, N.A4, N.G4], step: 0.34 },
  { id: 'sunrise-piano', cat: 'morning', name: '朝日のピアノ', sub: '明るく開ける上昇メロディ', timbre: 'epiano', notes: [N.F4, N.A4, N.C5, N.D5, N.C5, N.A4, N.G4, N.C5], step: 0.36 },
  { id: 'clear-sky', cat: 'morning', name: 'クリアスカイ', sub: '澄んだ青空のアルペジオ', timbre: 'harp', notes: [N.G4, N.B4, N.D5, N.G5, N.E5, N.D5, N.B4, N.G4], step: 0.28 },
  { id: 'blue-step', cat: 'morning', name: '青空ステップ', sub: '軽快で前向きなリズム', timbre: 'marimba', notes: [N.C4, N.G4, N.E4, N.A4, N.G4, N.C5, N.B4, N.C5], step: 0.26 },
  { id: 'daybreak', cat: 'morning', name: 'デイブレイク', sub: '静かに目が覚める和音', timbre: 'pad', notes: [N.D4, N.Fs4, N.A4, N.D5, N.A4, N.B4, N.D5], step: 0.44 },
  { id: 'fresh-start', cat: 'morning', name: 'フレッシュスタート', sub: '次のセットへ切り替わる音', timbre: 'epiano', notes: [N.E4, N.G4, N.B4, N.D5, N.C5, N.B4, N.G4, N.E4], step: 0.32 },

  // 静かなやる気 (6)
  { id: 'quiet-fire', cat: 'focus', name: '静かな闘志', sub: '落ち着きつつ芯のある上昇', timbre: 'epiano', notes: [N.A3, N.E4, N.A4, N.B4, N.C5, N.B4, N.A4, N.E5], step: 0.36 },
  { id: 'next-step', cat: 'focus', name: 'ネクストステップ', sub: '一歩踏み出す4音フレーズ', timbre: 'marimba', notes: [N.D4, N.F4, N.A4, N.C5, N.D5, N.C5, N.A4, N.D5], step: 0.3 },
  { id: 'gentle-rise', cat: 'focus', name: '穏やかな上昇', sub: 'じわっと気分が上がる進行', timbre: 'pad', notes: [N.C4, N.D4, N.E4, N.G4, N.A4, N.C5, N.D5, N.E5], step: 0.35 },
  { id: 'hope-melody', cat: 'focus', name: '希望のメロディ', sub: '映画のワンシーン風', timbre: 'epiano', notes: [N.G3, N.D4, N.G4, N.A4, N.B4, N.D5, N.C5, N.B4], step: 0.38 },
  { id: 'core-focus', cat: 'focus', name: 'コア・フォーカス', sub: '集中力を研ぎ澄ます響き', timbre: 'kalimba', notes: [N.E4, N.B4, N.G4, N.B4, N.A4, N.B4, N.D5, N.E5], step: 0.32 },
  { id: 'second-wind', cat: 'focus', name: 'セカンドウィンド', sub: '疲れが抜ける爽快進行', timbre: 'epiano', notes: [N.F4, N.G4, N.A4, N.C5, N.G4, N.A4, N.C5, N.D5], step: 0.32 },

  // エレピ・Lo-Fi (6)
  { id: 'lofi-groove', cat: 'lofi', name: 'ローファイ・グルーヴ', sub: '心地よいオシャレ和音', timbre: 'rhodes', notes: [N.D4, N.F4, N.A4, N.C5, N.E5, N.C5, N.A4, N.G4], step: 0.38 },
  { id: 'rhodes-chord', cat: 'lofi', name: 'ローズ・コード', sub: '温かいエレピのメジャー7th', timbre: 'rhodes', notes: [N.C4, N.E4, N.G4, N.B4, N.D5, N.B4, N.G4, N.E4], step: 0.42 },
  { id: 'chill-flow', cat: 'lofi', name: 'チル・フロー', sub: '肩の力が抜ける流れ', timbre: 'rhodes', notes: [N.F3, N.C4, N.E4, N.A4, N.G4, N.E4, N.D4, N.C4], step: 0.4 },
  { id: 'rainy-cafe', cat: 'lofi', name: 'レイニーカフェ', sub: '落ち着いたジャジーな響き', timbre: 'rhodes', notes: [N.A3, N.E4, N.G4, N.B4, N.C5, N.G4, N.E4, N.D4], step: 0.42 },
  { id: 'night-gym', cat: 'lofi', name: 'ナイト・ジム', sub: '夜の自宅トレに合う深み', timbre: 'rhodes', notes: [N.E3, N.B3, N.G4, N.Fs4, N.E4, N.B4, N.A4, N.G4], step: 0.4 },
  { id: 'warm-jazz', cat: 'lofi', name: 'ウォームジャズ', sub: 'おしゃれで前向きな進行', timbre: 'rhodes', notes: [N.G3, N.B3, N.F4, N.A4, N.G4, N.E4, N.C4, N.D4], step: 0.38 },

  // ハープ・木琴 (6)
  { id: 'harp-light', cat: 'acoustic', name: 'ハープの光', sub: 'ふんわり包み込むアルペジオ', timbre: 'harp', notes: [N.C4, N.E4, N.G4, N.C5, N.E5, N.C5, N.G4, N.E4], step: 0.25 },
  { id: 'marimba-walk', cat: 'acoustic', name: 'マリンバ散歩', sub: '木琴の温かく軽快な音', timbre: 'marimba', notes: [N.G4, N.A4, N.B4, N.D5, N.B4, N.A4, N.G4, N.D5], step: 0.26 },
  { id: 'kalimba-spring', cat: 'acoustic', name: 'カリンバの泉', sub: '親指ピアノの癒しフレーズ', timbre: 'kalimba', notes: [N.C5, N.G4, N.E4, N.G4, N.A4, N.G4, N.D5, N.C5], step: 0.3 },
  { id: 'music-box', cat: 'acoustic', name: 'オルゴール', sub: '優しく澄んだメロディ', timbre: 'kalimba', notes: [N.E5, N.D5, N.C5, N.G4, N.A4, N.C5, N.D5, N.E5], step: 0.34 },
  { id: 'wood-chime', cat: 'acoustic', name: 'ウッドチャイム', sub: '木のぬくもりを感じる響き', timbre: 'marimba', notes: [N.F4, N.A4, N.C5, N.A4, N.G4, N.C5, N.D5, N.C5], step: 0.3 },
  { id: 'forest-stream', cat: 'acoustic', name: '森のせせらぎ', sub: '自然を感じる穏やかな波', timbre: 'harp', notes: [N.D4, N.A4, N.D5, N.E5, N.Fs4, N.A4, N.D5, N.A4], step: 0.3 },

  // 深い癒し (6)
  { id: 'sunset-pad', cat: 'ambient', name: 'サンセット・パッド', sub: '夕焼けのように温かい余韻', timbre: 'pad', notes: [N.C4, N.G4, N.E4, N.B4, N.G4, N.C5], step: 0.55 },
  { id: 'deep-breath', cat: 'ambient', name: '深い呼吸', sub: '呼吸を整えて次へ向かう音', timbre: 'pad', notes: [N.F3, N.C4, N.G4, N.A4, N.G4, N.C4], step: 0.58 },
  { id: 'starlight', cat: 'ambient', name: 'スターライト', sub: '静かな夜空のきらめき', timbre: 'kalimba', notes: [N.G4, N.D5, N.B4, N.G5, N.D5, N.B4, N.A4, N.G4], step: 0.36 },
  { id: 'ocean-wave', cat: 'ambient', name: 'オーシャンウェーブ', sub: '寄せて返す優しいうねり', timbre: 'pad', notes: [N.A3, N.E4, N.A4, N.C5, N.A4, N.E4], step: 0.52 },
  { id: 'calm-resolve', cat: 'ambient', name: '穏やかな決意', sub: '静かに背中を押す和音', timbre: 'epiano', notes: [N.C4, N.G4, N.A4, N.E4, N.F4, N.C5, N.G4, N.C5], step: 0.42 },
  { id: 'ambient-bell', cat: 'ambient', name: 'アンビエントベル', sub: '角のない丸い鐘の余韻', timbre: 'pad', notes: [N.E4, N.B4, N.G4, N.D5, N.B4, N.E5], step: 0.5 },

  // ミュート
  { id: 'mute', cat: 'ambient', name: '音なし', sub: 'バイブ・表示のみ', timbre: 'none', notes: [] }
];

export const ALARM_DURATIONS = [
  { sec: 5, label: '5秒' },
  { sec: 8, label: '8秒' },
  { sec: 10, label: '10秒' },
  { sec: 3, label: '短め(3秒)' }
];

let audioCtx = null;
let masterOut = null;
let playingId = null;
let loopTimer = null;
let stopTimer = null;
let activeOscs = [];
let onStateChangeCb = null;

export function setSoundStateListener(cb) {
  onStateChangeCb = cb;
}

export function getPlayingSoundId() {
  return playingId;
}

export function unlockAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();

      // 温かい音色にするマスターローパスフィルター + 軽いエコー
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1650;
      filter.Q.value = 0.5;

      const dryGain = audioCtx.createGain();
      dryGain.gain.value = 0.85;

      const delay = audioCtx.createDelay(1.0);
      delay.delayTime.value = 0.28;
      const feedback = audioCtx.createGain();
      feedback.gain.value = 0.24;
      const wetGain = audioCtx.createGain();
      wetGain.gain.value = 0.28;

      filter.connect(dryGain);
      dryGain.connect(audioCtx.destination);

      filter.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(audioCtx.destination);

      masterOut = filter;
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

export function stopAlarmSound() {
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
  if (stopTimer) {
    clearTimeout(stopTimer);
    stopTimer = null;
  }
  activeOscs.forEach((o) => {
    try {
      o.stop();
    } catch {
      // already stopped
    }
  });
  activeOscs = [];
  const wasPlaying = playingId !== null;
  playingId = null;
  if (wasPlaying && onStateChangeCb) onStateChangeCb(null);
}

/** 優しい音色（サイン波＋倍音の柔らかいブレンドのみ）で1音鳴らす */
function playWarmNote(ctx, freq, startTime, timbre) {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  let attack = 0.03;
  let release = 0.9;
  let peak = 0.2;

  if (timbre === 'epiano' || timbre === 'rhodes') {
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    attack = 0.025;
    release = timbre === 'rhodes' ? 1.25 : 1.0;
    peak = 0.22;
  } else if (timbre === 'marimba' || timbre === 'kalimba') {
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * (timbre === 'kalimba' ? 3 : 4), startTime);
    attack = 0.015;
    release = timbre === 'kalimba' ? 0.95 : 0.55;
    peak = 0.24;
  } else if (timbre === 'harp') {
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    attack = 0.02;
    release = 1.3;
    peak = 0.18;
  } else {
    // pad
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 1.003, startTime); // わずかな揺らぎで温かく
    attack = 0.14;
    release = 1.6;
    peak = 0.18;
  }

  const subGain = ctx.createGain();
  subGain.gain.value = timbre === 'pad' ? 0.6 : 0.22;

  gain.gain.setValueAtTime(0.0005, startTime);
  gain.gain.linearRampToValueAtTime(peak, startTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.0005, startTime + attack + release);

  osc1.connect(gain);
  osc2.connect(subGain);
  subGain.connect(gain);
  gain.connect(masterOut);

  const stopAt = startTime + attack + release + 0.05;
  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(stopAt);
  osc2.stop(stopAt);

  activeOscs.push(osc1, osc2);
  osc1.onended = () => {
    activeOscs = activeOscs.filter((o) => o !== osc1 && o !== osc2);
  };
}

function schedulePhrase(ctx, sound) {
  const base = ctx.currentTime + 0.02;
  sound.notes.forEach((freq, idx) => {
    playWarmNote(ctx, freq, base + idx * sound.step, sound.timbre);
  });
}

/**
 * メロディーを再生（toggle=true のとき同じ曲を再タップで停止）
 */
export function playAlarmSound(soundId = 'morning-breeze', durationSec = 5, toggle = false) {
  if (toggle && playingId === soundId) {
    stopAlarmSound();
    return false;
  }

  stopAlarmSound();
  const sound = ALARM_SOUNDS.find((s) => s.id === soundId) || ALARM_SOUNDS[0];
  if (!sound || sound.id === 'mute' || !sound.notes.length) {
    return false;
  }

  const ctx = unlockAudio();
  if (!ctx) return false;

  playingId = sound.id;
  if (onStateChangeCb) onStateChangeCb(playingId);

  const dur = Math.max(3, Number(durationSec) || 5);
  const phraseSec = sound.notes.length * sound.step + 0.45;
  const endAt = Date.now() + dur * 1000;

  schedulePhrase(ctx, sound);

  if (dur > phraseSec) {
    loopTimer = setInterval(() => {
      if (Date.now() + 600 >= endAt) {
        clearInterval(loopTimer);
        loopTimer = null;
        return;
      }
      schedulePhrase(ctx, sound);
    }, Math.round(phraseSec * 1000));
  }

  stopTimer = setTimeout(() => {
    stopAlarmSound();
  }, dur * 1000 + 400);

  return true;
}
