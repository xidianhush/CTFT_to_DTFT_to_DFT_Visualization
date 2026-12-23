import { Point2D } from '../types';
import { linspace } from './mathUtils';

/**
 * 混叠（Aliasing）纯逻辑与数据生成。
 *
 * 核心事实：以采样率 Fs 对连续正弦 x(t)=A·sin(2πf0·t) 理想采样后，
 * 离散序列只由「数字角频率」决定，而数字角频率以 2π 为周期、且 sin 关于 π 奇对称，
 * 因此任何高于奈奎斯特频率 Fs/2 的成分，都会折叠到基带 [-Fs/2, Fs/2]，
 * 表现为一个完全无法与真实低频区分的「假低频」，即混叠。
 */

/** 奈奎斯特频率（Hz）：可无混叠表示的最高频率 */
export function nyquist(Fs: number): number {
  return Fs / 2;
}

/** 把任意频率归一化（折叠）到基带 [-Fs/2, Fs/2]，返回带符号表观频率 */
export function foldSigned(f0: number, Fs: number): number {
  if (Fs <= 0) return 0;
  const digitalW = (2 * Math.PI * f0) / Fs; // 数字角频率（未包裹）
  // 包裹到 [-π, π]
  const wrapped = ((digitalW + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  return (wrapped * Fs) / (2 * Math.PI);
}

/** 归一化到基带的非负表观频率（即人耳听到的音高、谱线显示位置），范围 [0, Fs/2] */
export function foldFrequency(f0: number, Fs: number): number {
  return Math.abs(foldSigned(f0, Fs));
}

/** 是否发生混叠：真实频率（取绝对值）超过奈奎斯特频率 */
export function isAliased(f0: number, Fs: number): boolean {
  return Math.abs(f0) > nyquist(Fs) + 1e-9;
}

/**
 * 真实频率落在第几个频谱副本（折叠次数/频带索引）。
 * 0 = 基带（无混叠）；1 = 第一次折叠；2 = 第二次折叠……
 */
export function aliasBandIndex(f0: number, Fs: number): number {
  if (Fs <= 0) return 0;
  return Math.floor(Math.abs(f0) / Fs + 0.5);
}

/** 采样时刻数组 t_n = n/Fs */
export function sampleTimes(Fs: number, duration: number): number[] {
  const n = Math.max(1, Math.floor(duration * Fs));
  return Array.from({ length: n }, (_, i) => i / Fs);
}

/** 连续正弦在给定时间点的值 */
export function sineValue(f0: number, amplitude: number, t: number): number {
  return amplitude * Math.sin(2 * Math.PI * f0 * t);
}

export interface AliasingData {
  /** 奈奎斯特频率 Fs/2 (Hz) */
  nyquist: number;
  /** 是否发生混叠 */
  aliased: boolean;
  /** 基带非负表观频率（音高）(Hz) */
  aliasFreq: number;
  /** 带符号表观频率（含相位镜像信息）(Hz) */
  signedAliasFreq: number;
  /** 折叠频带索引（0 表示无混叠） */
  bandIndex: number;
  /** 真实连续信号曲线（高密度，用于绘制平滑正弦） */
  continuous: Point2D[];
  /** 理想采样点 */
  samples: Point2D[];
  /** 表观低频曲线：精确穿过所有采样点的「假低频」正弦 */
  aliasCurve: Point2D[];
}

/** 连续曲线的高密度点数（与 Fs 无关，仅用于平滑绘制） */
const CONTINUOUS_POINTS = 600;

/**
 * 生成混叠实验所需的全部时域数据。
 * @param f0 真实频率 (Hz)
 * @param Fs 采样率 (Hz)
 * @param amplitude 振幅
 * @param duration 显示时长 (s)
 */
export function buildAliasingData(
  f0: number,
  Fs: number,
  amplitude: number,
  duration: number,
): AliasingData {
  const tGrid = linspace(0, duration, CONTINUOUS_POINTS);
  const continuous: Point2D[] = tGrid.map((t) => ({ x: t, y: sineValue(f0, amplitude, t) }));

  const tSamples = sampleTimes(Fs, duration);
  const samples: Point2D[] = tSamples.map((t) => ({ x: t, y: sineValue(f0, amplitude, t) }));

  const signed = foldSigned(f0, Fs);
  const aliasCurve: Point2D[] = tGrid.map((t) => ({
    x: t,
    // 用带符号表观频率重建，保证该曲线精确穿过每一个采样点
    y: amplitude * Math.sin(2 * Math.PI * signed * t),
  }));

  return {
    nyquist: nyquist(Fs),
    aliased: isAliased(f0, Fs),
    aliasFreq: foldFrequency(f0, Fs),
    signedAliasFreq: signed,
    bandIndex: aliasBandIndex(f0, Fs),
    continuous,
    samples,
    aliasCurve,
  };
}
