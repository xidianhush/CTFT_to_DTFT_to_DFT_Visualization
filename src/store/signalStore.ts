import { create } from 'zustand';
import { SignalType, WindowType, SignalMode, Point2D } from '../types';
import { generateSignal, sampleSignal, applyWindow, linspace, evaluateCustomSignal } from '../utils/mathUtils';
import { computeCTFT, computeDTFT } from '../utils/fftUtils';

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

  // Row 4: DFT（频域采样 + DTFT 包络叠加）
  dftMag: Point2D[];
  dftPhase: Point2D[];
  dftOverlayMag: Point2D[];
  dftOverlayPhase: Point2D[];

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

const CTFT_OVERSAMPLE = 50;

export const useSignalStore = create<SignalStore>((set, get) => ({
  signalMode: 'periodic',
  signalType: 'sine',
  customExpression: 'e^{-10t} \\sin(2\\pi \\cdot 80t)',
  baseFrequency: 50,
  amplitude: 1,
  sampleRate: 200,
  windowType: 'rect',
  nPoints: 20,

  ctftTime: [], ctftMag: [], ctftPhase: [],
  dtftTime: [], dtftMag: [], dtftPhase: [],
  winTime: [], winDtftMag: [], winDtftPhase: [],
  dftMag: [], dftPhase: [], dftOverlayMag: [], dftOverlayPhase: [],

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

      // CTFT 显示时长：固定（与采样参数无关），展示约 4 个周期
      const ctftDuration = Math.max(0.1, 4 / baseFrequency);
      // 信号总时长：若 N 点采样需要更长则扩展
      const totalDuration = Math.max(ctftDuration, nPoints / sampleRate);

      // === CTFT：极高采样率近似连续信号 ===
      const ctftFs = Math.max(CTFT_OVERSAMPLE * baseFrequency, 100);
      const ctftN = Math.max(Math.floor(totalDuration * ctftFs), 10);
      const tFull = linspace(0, totalDuration, ctftN);

      // 生成完整信号
      let fullSignal: number[];
      if (signalMode === 'custom') {
        fullSignal = evaluateCustomSignal(customExpression, tFull);
      } else {
        fullSignal = generateSignal(signalType, baseFrequency, amplitude, tFull);
      }

      // CTFT 仅在固定显示时长上计算，不受采样参数影响
      const ctftEndIdx = Math.min(ctftN - 1, Math.floor(ctftDuration / totalDuration * ctftN));
      const tCtft = tFull.slice(0, ctftEndIdx + 1);
      const ctftSignalSlice = fullSignal.slice(0, ctftEndIdx + 1);
      const ctftTime: Point2D[] = tCtft.map((t, i) => ({ x: t, y: ctftSignalSlice[i] }));
      const ctft = computeCTFT(ctftSignalSlice, tCtft, 4 * baseFrequency, 256);

      // === 完整信号上采样 ===
      const sampled = sampleSignal(fullSignal, tFull, sampleRate, totalDuration);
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

      // === 加窗后 DTFT（ω∈[-2π,2π] → f∈[-Fs,Fs]，2个周期，展示周期性频谱泄露） ===
      const winDtft = computeDTFT(windowed, sampleRate, 512, -2 * Math.PI, 2 * Math.PI);

      // === 全 N 点 DFT，在 [-Fs, Fs] 上显示两个周期 ===
      const N_dft = windowed.length;
      const dftBins: { real: number; imag: number }[] = [];
      for (let k = 0; k < N_dft; k++) {
        let real = 0, imag = 0;
        for (let n = 0; n < N_dft; n++) {
          const angle = (-2 * Math.PI * k * n) / N_dft;
          real += windowed[n] * Math.cos(angle);
          imag += windowed[n] * Math.sin(angle);
        }
        dftBins.push({ real, imag });
      }

      const dftMag: Point2D[] = [];
      const dftPhase: Point2D[] = [];
      for (let period = -1; period <= 0; period++) {
        for (let k = 0; k < N_dft; k++) {
          const f = (k * sampleRate) / N_dft + period * sampleRate;
          const { real, imag } = dftBins[k];
          dftMag.push({ x: f, y: Math.sqrt(real * real + imag * imag) / N_dft });
          dftPhase.push({ x: f, y: Math.atan2(imag, real) });
        }
      }
      dftMag.sort((a, b) => a.x - b.x);
      dftPhase.sort((a, b) => a.x - b.x);

      // === DFT 叠加背景：直接复用第三板块 DTFT（同为 [-Fs, Fs]，像素级一致） ===
      const dftOverlayMag = winDtft.mag;
      const dftOverlayPhase = winDtft.phase;

      set({
        ctftTime, ctftMag: ctft.mag, ctftPhase: ctft.phase,
        dtftTime: sampled, dtftMag: dtft.mag, dtftPhase: dtft.phase,
        winTime, winDtftMag: winDtft.mag, winDtftPhase: winDtft.phase,
        dftMag, dftPhase,
        dftOverlayMag, dftOverlayPhase,
      });
    } catch (e) {
      console.error('computeAllSignals error:', e);
    }
  },
}));
