import { sineValue } from './aliasing';

/**
 * Web Audio 听信号引擎。
 *
 * 提供两种声音对比：
 *  - 原始连续音：理想正弦振荡器，频率为真实频率 f0；
 *  - 采样重建音：在低采样率 Fs 下采样后，用零阶保持（采样保持）在声卡采样率上重建，
 *    其主体音高正是折叠后的表观频率，可直接「听出混叠」。
 *
 * 安全：统一限制峰值增益、加入淡入淡出避免爆音与咔哒声；全部节点可即时停止与释放。
 */

/** 主输出安全增益（防止刺耳/过载） */
const MASTER_GAIN = 0.15;
/** 淡入淡出时长（秒） */
const FADE = 0.03;

export type AudioKind = 'original' | 'reconstructed';

/**
 * 纯函数：零阶保持（采样保持）重建。
 * 把以 Fs 采样自频率 f0 的离散序列，在更高的目标采样率 targetRate 上重建为波形。
 *
 * @returns 长度为 floor(duration*targetRate) 的样本数组
 */
export function reconstructZOH(
  f0: number,
  Fs: number,
  targetRate: number,
  duration: number,
): Float32Array {
  const length = Math.max(1, Math.floor(duration * targetRate));
  const out = new Float32Array(length);
  const lowCount = Math.floor(duration * Fs);
  for (let k = 0; k < length; k++) {
    const tau = k / targetRate;
    const n = Math.min(Math.floor(tau * Fs), Math.max(0, lowCount - 1));
    out[k] = sineValue(f0, 1, n / Fs);
  }
  return out;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private active: { node: AudioScheduledSourceNode; gain: GainNode } | null = null;

  /** 懒加载 AudioContext（必须在用户手势中调用） */
  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = MASTER_GAIN;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  get isPlaying(): boolean {
    return this.active !== null;
  }

  /**
   * 播放指定类型的声音（会先停止当前声音）。
   * @param kind original=原始连续音；reconstructed=采样重建音
   * @param f0 真实频率 (Hz)
   * @param Fs 采样率 (Hz)
   */
  play(kind: AudioKind, f0: number, Fs: number): void {
    const ctx = this.ensureContext();
    this.stop();

    const gain = ctx.createGain();
    gain.connect(this.master!);
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + FADE);

    let source: AudioScheduledSourceNode;
    if (kind === 'original') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f0;
      source = osc;
    } else {
      // 重建 2 秒片段并循环播放，循环边界落在采样点上，配合淡入淡出避免咔哒声
      const duration = 2;
      const buffer = ctx.createBuffer(1, Math.floor(duration * ctx.sampleRate), ctx.sampleRate);
      const channel = buffer.getChannelData(0);
      channel.set(reconstructZOH(f0, Fs, ctx.sampleRate, duration));
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      source = src;
    }

    source.connect(gain);
    source.start();
    this.active = { node: source, gain };
  }

  /** 停止当前声音（带淡出） */
  stop(): void {
    if (!this.active || !this.ctx) {
      this.active = null;
      return;
    }
    const { node, gain } = this.active;
    const now = this.ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + FADE);
      node.stop(now + FADE + 0.02);
    } catch {
      /* 节点可能已停止 */
    }
    this.active = null;
  }

  /** 释放全部资源（组件卸载时调用） */
  dispose(): void {
    this.stop();
    if (this.ctx) void this.ctx.close();
    this.ctx = null;
    this.master = null;
    this.active = null;
  }
}
