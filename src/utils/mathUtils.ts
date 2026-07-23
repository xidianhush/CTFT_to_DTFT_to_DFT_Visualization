import { SignalType, WindowType, Point2D } from '../types';

// ============ 频率转换 ============

/** 模拟角频率 Ω = 2πf (rad/s) */
export function freqToAngular(f: number): number {
  return 2 * Math.PI * f;
}

/** 数字角频率 ω = 2πf / Fs (rad/样本) */
export function freqToDigitalAngular(f: number, Fs: number): number {
  return (2 * Math.PI * f) / Fs;
}

/** DFT 索引 k 对应的物理频率 f = k * Fs / N */
export function dftIndexToFreq(k: number, N: number, Fs: number): number {
  return (k * Fs) / N;
}

// ============ 信号生成 ============

/**
 * 生成周期信号在时间点的采样值
 * @param type 信号类型
 * @param freq 基频 (Hz)
 * @param amp 振幅
 * @param t 时间点数组
 */
export function generateSignal(type: SignalType, freq: number, amp: number, t: number[]): number[] {
  const omega = freqToAngular(freq);
  return t.map((ti) => {
    switch (type) {
      case 'sine':
        return amp * Math.sin(omega * ti);
      case 'square':
        // 方波：用 sin 符号近似
        return amp * Math.sign(Math.sin(omega * ti));
      case 'sawtooth':
        // 锯齿波：使用傅里叶级数前 10 项近似，避免相位跳变
        return amp * sawtoothApprox(omega * ti, 10);
      default:
        return amp * Math.sin(omega * ti);
    }
  });
}

/** 锯齿波傅里叶级数近似：2/π * Σ (-1)^{n+1} sin(nθ) / n */
function sawtoothApprox(theta: number, terms: number): number {
  let sum = 0;
  for (let n = 1; n <= terms; n++) {
    sum += (Math.pow(-1, n + 1) * Math.sin(n * theta)) / n;
  }
  return (2 / Math.PI) * sum;
}

/**
 * 对信号进行理想采样，返回离散点
 * @param signal 连续信号生成函数
 * @param Fs 采样率 (Hz)
 * @param duration 时长 (s)
 */
export function sampleSignal(
  signal: number[],
  tContinuous: number[],
  Fs: number,
  duration: number,
): Point2D[] {
  const Ts = 1 / Fs;
  const N = Math.floor(duration * Fs);
  const result: Point2D[] = [];

  for (let n = 0; n < N; n++) {
    const t = n * Ts;
    // 找最接近的连续时间点
    const idx = tContinuous.findIndex((tc) => Math.abs(tc - t) < Ts / 2);
    const y = idx >= 0 ? signal[idx] : 0;
    result.push({ x: t, y });
  }
  return result;
}

// ============ 窗函数 ============

/**
 * 对采样数组应用窗函数
 */
export function applyWindow(samples: number[], windowType: WindowType): number[] {
  const N = samples.length;
  return samples.map((s, n) => s * windowValue(n, N, windowType));
}

/** 计算窗函数在位置 n 的值 */
function windowValue(n: number, N: number, type: WindowType): number {
  switch (type) {
    case 'rect':
      return 1;
    case 'hann':
      return 0.5 * (1 - Math.cos((2 * Math.PI * n) / (N - 1)));
    case 'hamming':
      return 0.54 - 0.46 * Math.cos((2 * Math.PI * n) / (N - 1));
    case 'blackman':
      return (
        0.42 -
        0.5 * Math.cos((2 * Math.PI * n) / (N - 1)) +
        0.08 * Math.cos((4 * Math.PI * n) / (N - 1))
      );
    default:
      return 1;
  }
}

/** 窗函数中文名 */
export function windowLabel(type: WindowType): string {
  const map: Record<WindowType, string> = {
    rect: '矩形窗',
    hann: '汉宁窗',
    hamming: '汉明窗',
    blackman: '布莱克曼窗',
  };
  return map[type];
}

// ============ 自定义信号 ============

/**
 * 安全求值用户输入的非周期信号表达式。
 * 可用变量：t（时间），可用函数：sin, cos, exp, abs, sqrt, pi
 * 例如："exp(-20*t) * sin(2*pi*80*t)"
 */
export function evaluateCustomSignal(expression: string, t: number[]): number[] {
  // 用 new Function 创建求值器，注入数学函数
  const fn = new Function(
    't',
    'sin', 'cos', 'exp', 'abs', 'sqrt',
    'PI',
    `return ${expression};`,
  );
  return t.map((ti) => {
    try {
      return fn(ti, Math.sin, Math.cos, Math.exp, Math.abs, Math.sqrt, Math.PI);
    } catch {
      return 0;
    }
  });
}

// ============ 数值工具 ============

/** 生成等间距数组 */
export function linspace(start: number, end: number, n: number): number[] {
  if (n <= 0) return [];
  if (n === 1) return [start];
  const arr = new Array(n);
  const step = (end - start) / (n - 1);
  for (let i = 0; i < n; i++) {
    arr[i] = start + i * step;
  }
  return arr;
}
