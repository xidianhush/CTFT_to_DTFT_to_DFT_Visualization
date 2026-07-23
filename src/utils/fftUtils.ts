import { Point2D, SpectrumResult } from '../types';
import { dftIndexToFreq } from './mathUtils';

/** 计算相位（弧度，范围 -π ~ π） */
function phase(real: number, imag: number): number {
  return Math.atan2(imag, real);
}

/** 幅度归一化因子 */
function mag(real: number, imag: number, N: number): number {
  return Math.sqrt(real * real + imag * imag) / N;
}

/**
 * 近似计算 CTFT（连续时间傅里叶变换）。
 * 展示正负频率的对称频谱。
 */
export function computeCTFT(
  signal: number[],
  t: number[],
  freqMax: number,
  freqPoints: number = 256,
): SpectrumResult {
  const N = signal.length;
  const dt = t[1] - t[0];
  const magData: Point2D[] = [];
  const phaseData: Point2D[] = [];

  for (let i = 0; i < freqPoints; i++) {
    const f = -freqMax + (2 * freqMax * i) / (freqPoints - 1);
    const omega = 2 * Math.PI * f;
    let real = 0;
    let imag = 0;
    for (let n = 0; n < N; n++) {
      real += signal[n] * Math.cos(-omega * t[n]) * dt;
      imag += signal[n] * Math.sin(-omega * t[n]) * dt;
    }
    magData.push({ x: f, y: Math.sqrt(real * real + imag * imag) });
    phaseData.push({ x: f, y: phase(real, imag) });
  }
  return { mag: magData, phase: phaseData };
}

/**
 * 计算 DTFT 连续包络（离散时间傅里叶变换）。
 * DTFT 在频域是周期性的，周期为 Fs。
 *
 * @param samples 时域采样序列
 * @param Fs 采样率
 * @param freqPoints 频率网格点数
 * @param omegaMin 数字角频率下限（默认 -2π，显示 2 个周期）
 * @param omegaMax 数字角频率上限（默认 2π）
 */
export function computeDTFT(
  samples: number[],
  Fs: number,
  freqPoints: number = 256,
  omegaMin: number = -2 * Math.PI,
  omegaMax: number = 2 * Math.PI,
): SpectrumResult {
  const N = samples.length;
  const magData: Point2D[] = [];
  const phaseData: Point2D[] = [];

  for (let i = 0; i < freqPoints; i++) {
    const omega = omegaMin + ((omegaMax - omegaMin) * i) / (freqPoints - 1);
    let real = 0;
    let imag = 0;
    for (let n = 0; n < N; n++) {
      real += samples[n] * Math.cos(omega * n);
      imag -= samples[n] * Math.sin(omega * n);
    }
    const f = (omega * Fs) / (2 * Math.PI);
    magData.push({ x: f, y: mag(real, imag, N) });
    phaseData.push({ x: f, y: phase(real, imag) });
  }
  return { mag: magData, phase: phaseData };
}

/**
 * 计算 DFT（离散傅里叶变换）
 * @param samples 时域采样序列（长度 N）
 * @param Fs 采样率
 * @returns 前 N/2+1 个频点的幅度和相位
 */
export function computeDFT(
  samples: number[],
  Fs: number,
): SpectrumResult {
  const N = samples.length;
  const halfN = Math.floor(N / 2) + 1;
  const magData: Point2D[] = [];
  const phaseData: Point2D[] = [];

  for (let k = 0; k < halfN; k++) {
    let real = 0;
    let imag = 0;
    for (let n = 0; n < N; n++) {
      const angle = (-2 * Math.PI * k * n) / N;
      real += samples[n] * Math.cos(angle);
      imag += samples[n] * Math.sin(angle);
    }
    const f = dftIndexToFreq(k, N, Fs);
    magData.push({ x: f, y: mag(real, imag, N) });
    phaseData.push({ x: f, y: phase(real, imag) });
  }
  return { mag: magData, phase: phaseData };
}

/**
 * 补零 DFT：将 N 点序列补零到 padTo 点后做 DFT，
 * 得到更高频率分辨率的 DTFT 采样（用于 DFT 叠加背景）
 */
export function computeZeroPaddedDFT(
  samples: number[],
  Fs: number,
  padTo: number = 2048,
): SpectrumResult {
  const padded = new Float64Array(padTo);
  padded.set(samples);
  return computeDFT(Array.from(padded), Fs);
}
