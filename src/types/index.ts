/** 信号生成模式 */
export type SignalMode = 'periodic' | 'custom';

/** 信号类型 */
export type SignalType = 'sine' | 'square' | 'sawtooth';

/** 窗函数类型 */
export type WindowType = 'rect' | 'hann' | 'hamming' | 'blackman';

/** 渲染模式 */
export type RenderMode = 'continuous' | 'stem' | 'dft-overlay';

/** 二维坐标点（时域/频域通用） */
export interface Point2D {
  x: number;
  y: number;
}

/** 频谱计算结果（幅值+相位） */
export interface SpectrumResult {
  /** 幅度谱点 */
  mag: Point2D[];
  /** 相位谱点 */
  phase: Point2D[];
}

/** SignalChart 组件 Props */
export interface SignalChartProps {
  data: Point2D[];
  renderMode: RenderMode;
  title?: string;
  xLabel?: string;
  yLabel?: string;
  width?: number;
  height?: number;
  overlayData?: Point2D[];
  /** 相位图模式下 Y 轴范围固定为 [-π, π] */
  fixedYRange?: boolean;
}
