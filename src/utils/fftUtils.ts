import { SpectrumPoint, DFTPoint, Point2D } from '../types';
import { dftIndexToFreq } from './mathUtils';

/**
 * 使用 DFT 直接计算（不使用 fft-js，避免零填充和库兼容问题）。
 * 输入为实数数组，输出前 N/2+1 个频点的幅度。
 */
export function computeDFT(samples: number[]): DFTPoint[] {
  const N = samples.length;
  const result: DFTPoint[] = [];
  const halfN = Math.floor(N / 2) + 1;

  for (let k = 0; k < halfN; k++) {
    let real = 0;
    let imag = 0;
    for (let n = 0; n < N; n++) {
      const angle = (-2 * Math.PI * k * n) / N;
      real += samples[n] * Math.cos(angle);
      imag += samples[n] * Math.sin(angle);
    }
    const amp = Math.sqrt(real * real + imag * imag) / N;
    result.push({ index: k, freq: k, amp });
  }
  return result;
}

/**
 * 计算 DTFT 连续包络（离散时间傅里叶变换）。
 * 在密集频率网格上直接用求和公式计算。
 *
 * @param samples 时域采样序列
 * @param freqPoints 频率网格点数（越多越平滑）
 * @returns 归一化数字频率 [0, π] 范围内的幅度谱点
 */
export function computeDTFTEnvelope(samples: number[], freqPoints: number = 512): Point2D[] {
  const N = samples.length;
  const result: Point2D[] = [];

  for (let i = 0; i < freqPoints; i++) {
    // ω 从 0 到 π
    const omega = (Math.PI * i) / (freqPoints - 1);
    let real = 0;
    let imag = 0;
    for (let n = 0; n < N; n++) {
      real += samples[n] * Math.cos(omega * n);
      imag -= samples[n] * Math.sin(omega * n);
    }
    const amp = Math.sqrt(real * real + imag * imag) / N;
    result.push({ x: omega, y: amp });
  }
  return result;
}

/**
 * 近似计算 CTFT（连续时间傅里叶变换）。
 * 用极高采样率对信号采样后做 DFT，逼近连续频谱。
 *
 * @param signal 时域信号值
 * @param t 对应时间点
 * @param freqMax 最大显示频率 (Hz)
 * @param freqPoints 频率点数
 */
export function computeCTFTApprox(
  signal: number[],
  t: number[],
  freqMax: number,
  freqPoints: number = 512,
): SpectrumPoint[] {
  const N = signal.length;
  const dt = t[1] - t[0];
  const result: SpectrumPoint[] = [];

  for (let i = 0; i < freqPoints; i++) {
    const f = (freqMax * i) / (freqPoints - 1);
    const omega = 2 * Math.PI * f;
    let real = 0;
    let imag = 0;
    for (let n = 0; n < N; n++) {
      real += signal[n] * Math.cos(-omega * t[n]) * dt;
      imag += signal[n] * Math.sin(-omega * t[n]) * dt;
    }
    const amp = Math.sqrt(real * real + imag * imag);
    result.push({ freq: f, amp });
  }
  return result;
}

/**
 * 将 DFT 频点索引映射到实际物理频率
 */
export function mapDFTToFreq(dftData: DFTPoint[], Fs: number): Point2D[] {
  const N = (dftData.length - 1) * 2;
  return dftData.map((d) => ({
    x: dftIndexToFreq(d.index, N, Fs),
    y: d.amp,
  }));
}
