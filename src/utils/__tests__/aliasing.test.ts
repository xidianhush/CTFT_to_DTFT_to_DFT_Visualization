import { describe, it, expect } from 'vitest';
import {
  nyquist,
  foldSigned,
  foldFrequency,
  isAliased,
  aliasBandIndex,
  buildAliasingData,
} from '../aliasing';

describe('奈奎斯特与折叠', () => {
  it('奈奎斯特频率为采样率一半', () => {
    expect(nyquist(200)).toBe(100);
    expect(nyquist(80)).toBe(40);
  });

  it('基带内频率不折叠', () => {
    expect(foldFrequency(50, 200)).toBeCloseTo(50);
    expect(foldSigned(50, 200)).toBeCloseTo(50);
  });

  it('超过奈奎斯特的频率折叠到基带（镜像）', () => {
    // 130Hz @ Fs200 → 表观 70Hz，且因镜像带负号
    expect(foldFrequency(130, 200)).toBeCloseTo(70);
    expect(foldSigned(130, 200)).toBeCloseTo(-70);
    // 180Hz → 20Hz
    expect(foldFrequency(180, 200)).toBeCloseTo(20);
    expect(foldSigned(180, 200)).toBeCloseTo(-20);
  });

  it('跨过一个完整采样周期后回到同相低频', () => {
    // 250Hz = 200+50 → 表观 50Hz，同相（正号）
    expect(foldFrequency(250, 200)).toBeCloseTo(50);
    expect(foldSigned(250, 200)).toBeCloseTo(50);
  });

  it('折叠结果始终不超过奈奎斯特', () => {
    for (const f of [20, 130, 250, 330, 480]) {
      expect(foldFrequency(f, 200)).toBeLessThanOrEqual(100 + 1e-9);
    }
  });
});

describe('混叠判定与频带', () => {
  it('正确判定是否混叠', () => {
    expect(isAliased(50, 200)).toBe(false);
    expect(isAliased(100, 200)).toBe(false);
    expect(isAliased(130, 200)).toBe(true);
  });

  it('计算折叠频带索引', () => {
    expect(aliasBandIndex(50, 200)).toBe(0);
    expect(aliasBandIndex(130, 200)).toBe(1);
  });
});

describe('buildAliasingData 核心不变量', () => {
  it('表观低频曲线精确穿过每一个采样点', () => {
    const d = buildAliasingData(130, 200, 1, 0.12);
    expect(d.aliased).toBe(true);
    expect(d.aliasFreq).toBeCloseTo(70);
    for (const s of d.samples) {
      // 在采样时刻，用带符号表观频率重建的理论值应等于真实采样值
      const rebuilt = Math.sin(2 * Math.PI * d.signedAliasFreq * s.x);
      expect(rebuilt).toBeCloseTo(s.y, 6);
    }
  });

  it('无混叠时表观曲线即真实频率', () => {
    const d = buildAliasingData(50, 200, 1, 0.12);
    expect(d.aliased).toBe(false);
    expect(d.signedAliasFreq).toBeCloseTo(50);
  });
});
