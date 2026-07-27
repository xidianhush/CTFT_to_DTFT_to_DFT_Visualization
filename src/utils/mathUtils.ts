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
  if (N <= 1) return 1;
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

import { parse, type EvalFunction } from 'mathjs';

/** 辅助：找匹配的 }（处理嵌套） */
function matchBrace(str: string, start: number): number {
  let depth = 1;
  for (let i = start + 1; i < str.length; i++) {
    if (str[i] === '{') depth++;
    if (str[i] === '}') depth--;
    if (depth === 0) return i;
  }
  return -1;
}

/**
 * LaTeX 公式 → math.js 表达式（薄转换层）。
 * math.js 原生处理 ^、函数、优先级、除零等，我们只需处理 LaTeX 特有语法。
 */
function latexToMathJS(expr: string): string {
  let s = expr;

  // e^{...} → e^(...) 和 var^{...} → var^(...)
  let idx = s.length;
  while ((idx = s.lastIndexOf('^{', idx - 1)) !== -1) {
    const end = matchBrace(s, idx + 1);
    if (end === -1) break;
    const content = s.slice(idx + 2, end);
    // 找 ^{ 前面的变量名（可能为空，表示 e^{...}）
    let varStart = idx - 1;
    while (varStart >= 0 && /[a-zA-Z0-9.]/.test(s[varStart])) varStart--;
    varStart++;
    const varName = s.slice(varStart, idx) || 'e'; // 默认为 e
    s = s.slice(0, varStart) + varName + '^(' + content + ')' + s.slice(end + 1);
    idx = varStart;
  }

  // \frac{a}{b} → (a)/(b)
  idx = 0;
  while ((idx = s.indexOf('\\frac', idx)) !== -1) {
    const b1 = idx + 5;
    if (s[b1] !== '{') { idx++; continue; }
    const e1 = matchBrace(s, b1);
    if (e1 === -1) { idx++; continue; }
    const b2 = e1 + 1;
    if (s[b2] !== '{') { idx = e1 + 1; continue; }
    const e2 = matchBrace(s, b2);
    if (e2 === -1) { idx = e1 + 1; continue; }
    const num = s.slice(b1 + 1, e1);
    const den = s.slice(b2 + 1, e2);
    s = s.slice(0, idx) + '(' + num + ')/(' + den + ')' + s.slice(e2 + 1);
  }

  // LaTeX 命令 → 标准函数名
  s = s.replace(/\\sin/g, 'sin');
  s = s.replace(/\\cos/g, 'cos');
  s = s.replace(/\\tan/g, 'tan');
  s = s.replace(/\\exp/g, 'exp');
  s = s.replace(/\\ln/g, 'log');
  s = s.replace(/\\log/g, 'log');
  s = s.replace(/\\sqrt/g, 'sqrt');
  s = s.replace(/\\pi/g, 'pi');
  s = s.replace(/\\cdot/g, '*');
  s = s.replace(/\\times/g, '*');

  // 清理格式命令
  s = s.replace(/\\left/g, '');
  s = s.replace(/\\right/g, '');
  s = s.replace(/\\,/g, '');
  s = s.replace(/\\;/g, '');
  s = s.replace(/\\!/g, '');

  // 剩余花括号 → 普通括号
  s = s.replace(/\{/g, '(');
  s = s.replace(/\}/g, ')');

  // 去掉空格
  s = s.replace(/\s+/g, '');

  // |...| → abs(...)
  s = s.replace(/\|([^|]+)\|/g, 'abs($1)');

  // 隐式乘法
  s = s.replace(/(\d)([a-zA-Z])/g, '$1*$2');
  s = s.replace(/\)([a-zA-Z\d])/g, ')*$1');
  s = s.replace(/(\d)\(/g, '$1*(');
  s = s.replace(/\)\(/g, ')*(');

  return s;
}

/** math.js 编译缓存：避免每次参数变化都重新 parse */
let cachedExpr = '';
let cachedFn: EvalFunction | null = null;

/**
 * 使用 math.js 安全求值用户输入的非周期信号表达式。
 * 支持 LaTeX 风格（如 e^{-{t^2}} \sin(2\pi \cdot 80t)）。
 */
export function evaluateCustomSignal(expression: string, t: number[]): number[] {
  const mathExpr = latexToMathJS(expression);
  console.log('[evaluateCustomSignal] 原始:', expression);
  console.log('[evaluateCustomSignal] math.js:', mathExpr);

  // 缓存：表达式不变则复用编译结果
  if (mathExpr !== cachedExpr || !cachedFn) {
    try {
      cachedFn = parse(mathExpr).compile();
      cachedExpr = mathExpr;
    } catch (e) {
      console.error('[evaluateCustomSignal] parse 失败:', e);
      return t.map(() => 0);
    }
  }

  return t.map((ti) => {
    try {
      const val = cachedFn!.evaluate({ t: ti, x: ti });
      return isFinite(val as number) ? (val as number) : 0;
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
