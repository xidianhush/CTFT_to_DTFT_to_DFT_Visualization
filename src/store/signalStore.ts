import { create } from 'zustand';
import { SignalType, WindowType, Point2D, SpectrumPoint } from '../types';
import { generateSignal, sampleSignal, applyWindow, linspace } from '../utils/mathUtils';
import { computeCTFTApprox, computeDTFTEnvelope, computeDFT, mapDFTToFreq } from '../utils/fftUtils';

interface SignalStore {
  // 用户参数
  signalType: SignalType;
  baseFrequency: number;
  amplitude: number;
  sampleRate: number;
  windowType: WindowType;

  // 计算输出
  timeDomainData: Point2D[];
  sampledTimeData: Point2D[];
  windowedTimeData: Point2D[];
  ctftData: SpectrumPoint[];
  dtftData: Point2D[];
  dftData: Point2D[];

  // Actions
  setSignalType: (t: SignalType) => void;
  setBaseFrequency: (f: number) => void;
  setAmplitude: (a: number) => void;
  setSampleRate: (fs: number) => void;
  setWindowType: (w: WindowType) => void;
  computeAllSignals: () => void;
}

const DURATION = 0.1; // 100ms 窗口，展示几个周期
const CTFT_OVERSAMPLE = 50; // CTFT 过采样倍数

export const useSignalStore = create<SignalStore>((set, get) => ({
  signalType: 'sine',
  baseFrequency: 50,
  amplitude: 1,
  sampleRate: 200,
  windowType: 'rect',

  timeDomainData: [],
  sampledTimeData: [],
  windowedTimeData: [],
  ctftData: [],
  dtftData: [],
  dftData: [],

  setSignalType: (t) => {
    set({ signalType: t });
    get().computeAllSignals();
  },
  setBaseFrequency: (f) => {
    set({ baseFrequency: f });
    get().computeAllSignals();
  },
  setAmplitude: (a) => {
    set({ amplitude: a });
    get().computeAllSignals();
  },
  setSampleRate: (fs) => {
    set({ sampleRate: fs });
    get().computeAllSignals();
  },
  setWindowType: (w) => {
    set({ windowType: w });
    get().computeAllSignals();
  },

  computeAllSignals: () => {
    try {
      const { signalType, baseFrequency, amplitude, sampleRate, windowType } = get();

      // === CTFT：用极高采样率近似连续信号 ===
      const ctftFs = Math.max(CTFT_OVERSAMPLE * baseFrequency, 100);
      const ctftN = Math.max(Math.floor(DURATION * ctftFs), 10);
      const tCtft = linspace(0, DURATION, ctftN);
      const ctftSignal = generateSignal(signalType, baseFrequency, amplitude, tCtft);
      const ctftTimeData: Point2D[] = tCtft.map((t, i) => ({ x: t, y: ctftSignal[i] }));
      const ctftSpectrum = computeCTFTApprox(ctftSignal, tCtft, 4 * baseFrequency, 512);

      // === 采样 ===
      const sampled = sampleSignal(ctftSignal, tCtft, sampleRate, DURATION);

      // === DTFT ===
      const sampledValues = sampled.map((p) => p.y);
      const dtftEnvelope = computeDTFTEnvelope(sampledValues, 512);
      const dtftFreqData: Point2D[] = dtftEnvelope.map((p) => ({
        x: (p.x * sampleRate) / (2 * Math.PI),
        y: p.y,
      }));

      // === DFT（加窗后） ===
      const windowed = applyWindow(sampledValues, windowType);
      const windowedTimeData: Point2D[] = sampled.map((p, i) => ({
        x: p.x,
        y: windowed[i],
      }));
      const dftRaw = computeDFT(windowed);
      const dftFreqData = mapDFTToFreq(dftRaw, sampleRate);

      set({
        timeDomainData: ctftTimeData,
        sampledTimeData: sampled,
        windowedTimeData,
        ctftData: ctftSpectrum,
        dtftData: dtftFreqData,
        dftData: dftFreqData,
      });
    } catch (e) {
      console.error('computeAllSignals error:', e);
    }
  },
}));
