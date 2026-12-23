import { describe, it, expect } from 'vitest';
import { reconstructZOH } from '../audioEngine';

describe('零阶保持重建', () => {
  it('输出长度匹配目标采样率与时长', () => {
    const out = reconstructZOH(130, 200, 8000, 1);
    expect(out.length).toBe(8000);
  });

  it('同一采样区间内取值恒定（采样保持）', () => {
    const target = 8000;
    const Fs = 200;
    const out = reconstructZOH(130, Fs, target, 1);
    // 每个低 Fs 区间含 target/Fs = 40 个高采样点，应全部相等
    const n0 = Math.sin(2 * Math.PI * 130 * 0); // 第 0 个采样点
    expect(out[0]).toBeCloseTo(n0);
    expect(out[39]).toBeCloseTo(out[0]);
    // 进入下一区间后可能变化
    const n1 = Math.sin(2 * Math.PI * 130 * (1 / Fs));
    expect(out[40]).toBeCloseTo(n1);
  });

  it('样本值落在 [-1,1]', () => {
    const out = reconstructZOH(130, 200, 8000, 1);
    for (const v of out) {
      expect(Math.abs(v)).toBeLessThanOrEqual(1 + 1e-9);
    }
  });
});
