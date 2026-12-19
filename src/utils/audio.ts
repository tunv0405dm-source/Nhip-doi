export type SoundType = 'tap' | 'coin' | 'warn' | 'levelup';

const MUSIC_STORAGE_KEY = 'nhip_doi_music_v1';
const SOUND_STORAGE_KEY = 'nhip_doi_sound_v1';

let audioCtx: AudioContext | null = null;
let soundEnabled = readBoolPref(SOUND_STORAGE_KEY, true);
let musicEnabled = readBoolPref(MUSIC_STORAGE_KEY, true);

// Background Music Engine Nodes & Scheduler
let musicMasterGain: GainNode | null = null;
let musicDelayIn: GainNode | null = null;
let musicTimer: number | null = null;
let musicRunning = false;
let musicDucked = false;
let chordStep = 0;

function readBoolPref(key: string, fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === '1';
  } catch {
    return fallback;
  }
}

function writeBoolPref(key: string, val: boolean): void {
  try {
    window.localStorage.setItem(key, val ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next;
  writeBoolPref(SOUND_STORAGE_KEY, next);
}

export function isMusicEnabled(): boolean {
  return musicEnabled;
}

export function setMusicEnabled(next: boolean): void {
  musicEnabled = next;
  writeBoolPref(MUSIC_STORAGE_KEY, next);
  if (next) {
    startBackgroundMusic();
  } else {
    stopBackgroundMusic();
  }
}

export function setMusicDucked(ducked: boolean): void {
  musicDucked = ducked;
  if (!audioCtx || !musicMasterGain || !musicRunning) return;
  const target = ducked ? 0.085 : 0.145;
  musicMasterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.35);
}

function getOrCreateContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) {
        audioCtx = new AudioCtor();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function ensureMusicBus(ctx: AudioContext): { master: GainNode; delayIn: GainNode } {
  if (musicMasterGain && musicDelayIn) {
    return { master: musicMasterGain, delayIn: musicDelayIn };
  }

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);

  // Warm low-pass mastering filter for velvety lo-fi luxury tone
  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = 'lowpass';
  masterFilter.frequency.setValueAtTime(2100, ctx.currentTime);
  masterFilter.Q.setValueAtTime(0.7, ctx.currentTime);

  // Subtle ambient echo bus (gives Rhodes piano a cozy sunset lounge space)
  const delayIn = ctx.createGain();
  delayIn.gain.setValueAtTime(0.28, ctx.currentTime);

  const delay = ctx.createDelay(1.0);
  delay.delayTime.setValueAtTime(0.42, ctx.currentTime);

  const feedback = ctx.createGain();
  feedback.gain.setValueAtTime(0.32, ctx.currentTime);

  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.setValueAtTime(1250, ctx.currentTime);

  delayIn.connect(delay);
  delay.connect(delayFilter);
  delayFilter.connect(feedback);
  feedback.connect(delay);
  delayFilter.connect(masterFilter);

  master.connect(masterFilter);
  masterFilter.connect(ctx.destination);

  musicMasterGain = master;
  musicDelayIn = delayIn;
  return { master, delayIn };
}

// 8-bar soulful warm Lo-Fi Rhodes chord progression (Hz)
const CHORD_PROGRESSION: { pad: number; chord: number[]; melody: number[] }[] = [
  // Fmaj9
  { pad: 87.31, chord: [174.61, 220.0, 261.63, 329.63, 392.0], melody: [523.25, 659.25, 587.33] },
  // Em7
  { pad: 82.41, chord: [164.81, 196.0, 246.94, 293.66, 392.0], melody: [493.88, 587.33, 659.25] },
  // Dm9
  { pad: 73.42, chord: [146.83, 174.61, 220.0, 261.63, 329.63], melody: [523.25, 440.0, 587.33] },
  // Cmaj9
  { pad: 65.41, chord: [130.81, 196.0, 246.94, 293.66, 329.63], melody: [659.25, 587.33, 523.25] },
  // Am9
  { pad: 110.0, chord: [220.0, 261.63, 329.63, 392.0, 493.88], melody: [783.99, 659.25, 587.33] },
  // Fmaj7
  { pad: 87.31, chord: [174.61, 220.0, 261.63, 329.63], melody: [659.25, 523.25, 440.0] },
  // G13sus4
  { pad: 98.0, chord: [196.0, 261.63, 293.66, 329.63, 440.0], melody: [587.33, 659.25, 783.99] },
  // Cmaj7
  { pad: 65.41, chord: [130.81, 164.81, 196.0, 246.94, 329.63], melody: [523.25, 659.25, 783.99] },
];

function playRhodesNote(
  ctx: AudioContext,
  master: GainNode,
  delayIn: GainNode,
  freq: number,
  startTime: number,
  duration: number,
  volume: number,
  sendToDelay = true,
): void {
  // Fundamental sine + gentle bell overtone
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'sine';
  osc2.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, startTime);
  osc2.frequency.setValueAtTime(freq * 2, startTime);

  const g1 = ctx.createGain();
  const g2 = ctx.createGain();
  const noteGain = ctx.createGain();

  g1.gain.setValueAtTime(0.82, startTime);
  g2.gain.setValueAtTime(0.14, startTime);
  g2.gain.exponentialRampToValueAtTime(0.01, startTime + Math.min(0.45, duration * 0.4));

  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.linearRampToValueAtTime(volume, startTime + 0.035);
  noteGain.gain.exponentialRampToValueAtTime(volume * 0.42, startTime + duration * 0.45);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc1.connect(g1);
  osc2.connect(g2);
  g1.connect(noteGain);
  g2.connect(noteGain);

  noteGain.connect(master);
  if (sendToDelay) {
    noteGain.connect(delayIn);
  }

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + duration + 0.05);
  osc2.stop(startTime + duration + 0.05);
}

function playWarmPad(
  ctx: AudioContext,
  master: GainNode,
  freq: number,
  startTime: number,
  duration: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(0.16, startTime + 0.9);
  gain.gain.setValueAtTime(0.14, startTime + duration - 0.9);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(master);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.08);
}

function scheduleNextBar(): void {
  if (!musicRunning || !musicEnabled) return;
  const ctx = getOrCreateContext();
  if (!ctx || ctx.state !== 'running') return;

  const { master, delayIn } = ensureMusicBus(ctx);
  const now = ctx.currentTime + 0.05;
  const barSec = 3.4;
  const bar = CHORD_PROGRESSION[chordStep % CHORD_PROGRESSION.length];
  chordStep += 1;

  // Warm breathing bass pad
  playWarmPad(ctx, master, bar.pad, now, barSec + 0.25);

  // Soft arpeggiated Rhodes chord strum
  bar.chord.forEach((freq, idx) => {
    const strumOffset = idx * 0.048 + Math.random() * 0.012;
    playRhodesNote(ctx, master, delayIn, freq, now + strumOffset, barSec * 0.96, 0.088, true);
  });

  // Gentle syncopated mid-bar chord whisper for cozy groove
  const midIdx = chordStep % bar.chord.length;
  playRhodesNote(
    ctx,
    master,
    delayIn,
    bar.chord[midIdx],
    now + barSec * 0.5,
    1.35,
    0.05,
    true,
  );

  // Delicate pentatonic upper melody motif (2–3 soft sparse notes per bar)
  const mel0 = bar.melody[chordStep % bar.melody.length];
  const mel1 = bar.melody[(chordStep + 1) % bar.melody.length];
  playRhodesNote(ctx, master, delayIn, mel0, now + 0.85, 1.5, 0.068, true);
  if (Math.random() < 0.78) {
    playRhodesNote(ctx, master, delayIn, mel1, now + 2.15, 1.45, 0.058, true);
  }
}

let visibilityListenerBound = false;

export function startBackgroundMusic(): void {
  if (!musicEnabled) return;
  const ctx = getOrCreateContext();
  if (!ctx) return;

  if (!visibilityListenerBound && typeof document !== 'undefined') {
    visibilityListenerBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!audioCtx || !musicMasterGain || !musicRunning) return;
      if (document.hidden) {
        musicMasterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.15);
      } else if (musicEnabled) {
        if (audioCtx.state === 'suspended') void audioCtx.resume();
        const target = musicDucked ? 0.085 : 0.145;
        musicMasterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.35);
      }
    });
  }

  const { master } = ensureMusicBus(ctx);
  const target = musicDucked ? 0.085 : 0.145;
  master.gain.setTargetAtTime(target, ctx.currentTime, 0.55);

  if (musicRunning) return;
  musicRunning = true;

  // Give suspended context a tiny moment to resume before first bar
  const kick = () => {
    if (!musicRunning || !musicEnabled) return;
    scheduleNextBar();
    musicTimer = window.setInterval(scheduleNextBar, 3400);
  };

  if (ctx.state === 'running') {
    kick();
  } else {
    void ctx.resume().then(kick).catch(() => {
      musicRunning = false;
    });
  }
}

export function stopBackgroundMusic(): void {
  musicRunning = false;
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  if (audioCtx && musicMasterGain) {
    musicMasterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
  }
}

export function playSound(type: SoundType): void {
  // Also unlock & start background music gently on any user gesture if enabled
  if (musicEnabled && !musicRunning) {
    startBackgroundMusic();
  }

  if (!soundEnabled) return;
  const ctx = getOrCreateContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === 'tap') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.05);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.055);
  } else if (type === 'coin') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.setValueAtTime(988, now + 0.06);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.19);
  } else if (type === 'warn') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(175, now + 0.14);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.16);
  } else if (type === 'levelup') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.08);
    osc.frequency.setValueAtTime(783.99, now + 0.16);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.start(now);
    osc.stop(now + 0.38);
  }
}
