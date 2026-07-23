/** 信号类型 */
export type SignalType = 'sine' | 'square' | 'sawtooth';

/** 窗函数类型 */
export type WindowType = 'rect' | 'hann' | 'hamming' | 'blackman';

/** 渲染模式 */
export type RenderMode = 'continuous' | 'stem' | 'dft-overlay';

/** 二维坐标点 */
export interface Point2D {
  x: number;
  y: number;
}

/** 频谱点（幅度谱） */
export interface SpectrumPoint {
  freq: number; // Hz
  amp: number;  // 幅度
}

/** DFT 离散频谱点 */
export interface DFTPoint {
  index: number;  // k
  freq: number;   // Hz
  amp: number;    // 幅度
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
  /** DFT-overlay 模式下额外的 DTFT 包络数据 */
  overlayData?: Point2D[];
}
