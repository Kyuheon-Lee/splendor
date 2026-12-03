import { useSettingsStore } from "@/store/useSettingsStore";
import { GemColor } from "@/types/game";

/**
 * Web Audio로 합성하는 효과음. 음원 파일 없이 짧은 음을 겹쳐 만든다.
 * AudioContext는 첫 소리를 낼 때(사용자 클릭 직후) 만든다.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

interface ToneOptions {
  freq: number;
  at?: number; // 시작 지연(초)
  duration?: number;
  type?: OscillatorType;
  gain?: number;
  attack?: number;
  /** 끝 주파수: 주면 미끄러지듯 변한다 */
  glideTo?: number;
}

function tone({ freq, at = 0, duration = 0.2, type = "sine", gain = 1, attack = 0.005, glideTo }: ToneOptions) {
  const audio = getContext();
  if (!audio || !master) return;

  const start = audio.currentTime + at;
  const osc = audio.createOscillator();
  const env = audio.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + duration);

  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(gain, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(env).connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

/** 맑은 종소리: 기본음 + 배음 */
function bell(freq: number, at = 0, duration = 0.5, gain = 0.6) {
  tone({ freq, at, duration, type: "sine", gain });
  tone({ freq: freq * 2.76, at, duration: duration * 0.4, type: "sine", gain: gain * 0.25 });
  tone({ freq: freq * 5.4, at, duration: duration * 0.15, type: "sine", gain: gain * 0.1 });
}

/** 원소마다 다른 음 (펜타토닉이라 어떤 순서로 눌러도 어울린다) */
const GEM_PITCH: Record<GemColor, number> = {
  white: 1046.5, // C6
  blue: 1174.7, // D6
  green: 1318.5, // E6
  red: 1568.0, // G6
  black: 880.0, // A5
  gold: 1760.0, // A6
};

const SOUNDS = {
  /** 토큰 하나 고르기 */
  pick: (color: GemColor = "white") => bell(GEM_PITCH[color], 0, 0.25, 0.45),

  /** 토큰 가져오기 확정: 짤랑 */
  take: () => {
    [0, 0.06, 0.12].forEach((at, i) => bell(1318.5 + i * 220, at, 0.22, 0.35));
  },

  /** 토큰을 내거나 돌려놓기: 낮고 짧은 소리 */
  spend: () => tone({ freq: 520, duration: 0.12, type: "triangle", gain: 0.35, glideTo: 380 }),

  /** 카드 구매: 밝은 화음이 펼쳐짐 */
  buy: () => {
    [523.3, 659.3, 784.0, 1046.5].forEach((f, i) => bell(f, i * 0.07, 0.5, 0.4));
  },

  /** 카드 예약: 부드럽게 올라가는 두 음 */
  reserve: () => {
    tone({ freq: 392, duration: 0.25, type: "triangle", gain: 0.35 });
    bell(587.3, 0.1, 0.45, 0.35);
  },

  /** 귀족 방문: 짧은 팡파르 */
  noble: () => {
    [523.3, 659.3, 784.0].forEach((f, i) => tone({ freq: f, at: i * 0.11, duration: 0.3, type: "sawtooth", gain: 0.12 }));
    bell(1046.5, 0.33, 1.1, 0.55);
    bell(1568.0, 0.33, 0.9, 0.25);
  },

  /** 차례 전환: 은은한 종 */
  turn: () => bell(659.3, 0, 0.9, 0.3),

  /** 승리 */
  victory: () => {
    [523.3, 659.3, 784.0, 1046.5, 1318.5, 1568.0].forEach((f, i) => bell(f, i * 0.09, 0.7, 0.35));
    [1046.5, 1318.5, 1568.0].forEach((f) => bell(f, 0.62, 1.6, 0.3));
  },
} as const;

export type SoundName = keyof typeof SOUNDS;

export function playSound(name: "pick", color: GemColor): void;
export function playSound(name: Exclude<SoundName, "pick">): void;
export function playSound(name: SoundName, color?: GemColor) {
  if (!useSettingsStore.getState().soundOn) return;
  if (name === "pick") SOUNDS.pick(color);
  else SOUNDS[name]();
}
