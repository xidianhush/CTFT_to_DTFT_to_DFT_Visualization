import { create } from 'zustand';
import { SignalType, WindowType, SignalMode, Point2D } from '../types';
import { generateSignal, sampleSignal, applyWindow, linspace, evaluateCustomSignal } from '../utils/mathUtils';
import { computeCTFT, computeDTFT, computeDFT } from '../utils/fftUtils';

interface SignalStore {
  // 用户参数
  signalMode: SignalMode;
  signalType: SignalType;
  customExpression: string;
  baseFrequency: number;
  amplitude: number;
  sampleRate: number;
  windowType: WindowType;
  nPoints: number;

  // Row 1: CTFT
  ctftTime: Point2D[];
  ctftMag: Point2D[];
  ctftPhase: Point2D[];

  // Row 2: DTFT（采样后，无限长）
  dtftTime: Point2D[];
  dtftMag: Point2D[];
  dtftPhase: Point2D[];

  // Row 3: 加窗 DTFT（有限长，频谱泄露）
  winTime: Point2D[];
  winDtftMag: Point2D[];
  winDtftPhase: Point2D[];

  // Row 4: DFT（频域采样 + 补零 DTFT 叠加）
  dftMag: Point2D[];
  dftPhase: Point2D[];
  dftOverlay: Point2D[];

  // Actions
  setSignalType: (t: SignalType) => void;
  setSignalMode: (m: SignalMode) => void;
  setCustomExpression: (e: string) => void;
  setBaseFrequency: (f: number) => void;
  setAmplitude: (a: number) => void;
  setSampleRate: (fs: number) => void;
  setWindowType: (w: WindowType) => void;
  setNPoints: (n: number) => void;
  computeAllSignals: () => void;
}

const DURATION = 0.1;
const CTFT_OVERSAMPLE = 50;

export const useSignalStore = create<SignalStore>((set, get) => ({
  signalMode: 'periodic',
  signalType: 'sine',
  customExpression: 'exp(-20*t) * sin(2*pi*80*t)',
  baseFrequency: 50,
  amplitude: 1,
  sampleRate: 200,
  windowType: 'rect',
  nPoints: 20,

  ctftTime: [], ctftMag: [], ctftPhase: [],
  dtftTime: [], dtftMag: [], dtftPhase: [],
  winTime: [], winDtftMag: [], winDtftPhase: [],
  dftMag: [], dftPhase: [], dftOverlay: [],

  setSignalMode: (m) => { set({ signalMode: m }); get().computeAllSignals(); },
  setSignalType: (t) => { set({ signalType: t }); get().computeAllSignals(); },
  setCustomExpression: (e) => { set({ customExpression: e }); get().computeAllSignals(); },
  setBaseFrequency: (f) => { set({ baseFrequency: f }); get().computeAllSignals(); },
  setAmplitude: (a) => { set({ amplitude: a }); get().computeAllSignals(); },
  setSampleRate: (fs) => { set({ sampleRate: fs }); get().computeAllSignals(); },
  setWindowType: (w) => { set({ windowType: w }); get().computeAllSignals(); },
  setNPoints: (n) => { set({ nPoints: n }); get().computeAllSignals(); },

  computeAllSignals: () => {
    try {
      const { signalMode, signalType, customExpression, baseFrequency, amplitude, sampleRate, windowType, nPoints } = get();

      // === CTFT：极高采样率近似连续信号 ===
      const ctftFs = Math.max(CTFT_OVERSAMPLE * baseFrequency, 100);
      const ctftN = Math.max(Math.floor(DURATION * ctftFs), 10);
      const tCtft = linspace(0, DURATION, ctftN);

      // 根据模式生成信号
      let ctftSignal: number[];
      if (signalMode === 'custom') {
        ctftSignal = evaluateCustomSignal(customExpression, tCtft);
      } else {
        ctftSignal = generateSignal(signalType, baseFrequency, amplitude, tCtft);
      }
      const ctftTime: Point2D[] = tCtft.map((t, i) => ({ x: t, y: ctftSignal[i] }));
      const ctft = computeCTFT(ctftSignal, tCtft, 4 * baseFrequency, 256);

      // === 采样（理想采样） ===
      const sampled = sampleSignal(ctftSignal, tCtft, sampleRate, DURATION);
      const sampledValues = sampled.map((p) => p.y);

      // === DTFT（无限长序列的 DTFT） ===
      const dtft = computeDTFT(sampledValues, sampleRate, 256);

      // === 加窗（取前 N 点，应用窗函数） ===
      const truncated = sampledValues.slice(0, nPoints);
      const windowed = applyWindow(truncated, windowType);
      const winTime: Point2D[] = sampled.slice(0, nPoints).map((p, i) => ({
        x: p.x,
        y: windowed[i],
      }));

      // === 加窗后 DTFT（展示频谱泄露） ===
      const winDtft = computeDTFT(windowed, sampleRate, 256);

      // === DFT（加窗序列的 N 点 DFT，仅基带 0 ~ Fs/2） ===
      const dft = computeDFT(windowed, sampleRate);

      // === DFT 叠加背景：用 DTFT 全周期范围作包络 ===
      const dftOverlay = computeDTFT(windowed, sampleRate, 256);

      set({
        ctftTime, ctftMag: ctft.mag, ctftPhase: ctft.phase,
        dtftTime: sampled, dtftMag: dtft.mag, dtftPhase: dtft.phase,
        winTime, winDtftMag: winDtft.mag, winDtftPhase: winDtft.phase,
        dftMag: dft.mag, dftPhase: dft.phase, dftOverlay: dftOverlay.mag,
      });
    } catch (e) {
      console.error('computeAllSignals error:', e);
    }
  },
}));
