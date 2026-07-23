import * as d3 from 'd3';
import { Point2D } from '../types';

/** 高 DPI Canvas 初始化 */
export function setupHiDPICanvas(
  canvas: HTMLCanvasElement,
  displayWidth: number,
  displayHeight: number,
): CanvasRenderingContext2D {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = displayWidth * dpr;
  canvas.height = displayHeight * dpr;
  canvas.style.width = `${displayWidth}px`;
  canvas.style.height = `${displayHeight}px`;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  return ctx;
}

export interface AxisConfig {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xLabel: string;
  yLabel: string;
  title: string;
}

/** 用 D3 比例尺 + Canvas 绘制坐标轴和网格 */
export function drawAxes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: AxisConfig,
): { xScale: d3.ScaleLinear<number, number>; yScale: d3.ScaleLinear<number, number> } {
  const margin = { top: 30, right: 20, bottom: 40, left: 55 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;

  const xScale = d3.scaleLinear().domain([config.xMin, config.xMax]).range([0, plotW]);
  const yScale = d3.scaleLinear().domain([config.yMin, config.yMax]).range([plotH, 0]);

  // 背景
  ctx.fillStyle = '#fafafa';
  ctx.fillRect(margin.left, margin.top, plotW, plotH);

  // 网格
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 0.5;
  const xTicks = xScale.ticks(8);
  const yTicks = yScale.ticks(6);

  for (const tick of xTicks) {
    const x = margin.left + xScale(tick);
    ctx.beginPath();
    ctx.moveTo(x, margin.top);
    ctx.lineTo(x, margin.top + plotH);
    ctx.stroke();
  }
  for (const tick of yTicks) {
    const y = margin.top + yScale(tick);
    ctx.beginPath();
    ctx.moveTo(margin.left, y);
    ctx.lineTo(margin.left + plotW, y);
    ctx.stroke();
  }

  // 坐标轴线
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(margin.left, margin.top);
  ctx.lineTo(margin.left, margin.top + plotH);
  ctx.lineTo(margin.left + plotW, margin.top + plotH);
  ctx.stroke();

  // 刻度标签
  ctx.fillStyle = '#4b5563';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const tick of xTicks) {
    const x = margin.left + xScale(tick);
    ctx.fillText(formatTick(tick), x, margin.top + plotH + 5);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const tick of yTicks) {
    const y = margin.top + yScale(tick);
    ctx.fillText(formatTick(tick), margin.left - 6, y);
  }

  // 轴标签
  ctx.fillStyle = '#1f2937';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(config.xLabel, margin.left + plotW / 2, height - 4);

  ctx.save();
  ctx.translate(12, margin.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(config.yLabel, 0, 0);
  ctx.restore();

  // 标题
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(config.title, margin.left + plotW / 2, 16);

  return { xScale, yScale };
}

function formatTick(v: number): string {
  if (Math.abs(v) < 0.01) return '0';
  if (Math.abs(v) < 1) return v.toFixed(2);
  if (Math.abs(v) < 100) return v.toFixed(1);
  return v.toFixed(0);
}

/** 绘制连续曲线 */
export function drawContinuousLine(
  ctx: CanvasRenderingContext2D,
  data: Point2D[],
  xScale: d3.ScaleLinear<number, number>,
  yScale: d3.ScaleLinear<number, number>,
  color: string = '#2563eb',
  alpha: number = 1,
  margin = { top: 30, left: 55 },
): void {
  if (data.length < 2) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();

  const firstX = margin.left + xScale(data[0].x);
  const firstY = margin.top + yScale(data[0].y);
  ctx.moveTo(firstX, firstY);

  for (let i = 1; i < data.length; i++) {
    const x = margin.left + xScale(data[i].x);
    const y = margin.top + yScale(data[i].y);
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** 绘制火柴棍图（离散序列） */
export function drawStemPlot(
  ctx: CanvasRenderingContext2D,
  data: Point2D[],
  xScale: d3.ScaleLinear<number, number>,
  yScale: d3.ScaleLinear<number, number>,
  color: string = '#dc2626',
  margin = { top: 30, left: 55 },
): void {
  if (data.length === 0) return;

  const baseline = margin.top + yScale(0);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.fillStyle = color;

  for (const pt of data) {
    const x = margin.left + xScale(pt.x);
    const y = margin.top + yScale(pt.y);

    // 竖线（茎）
    ctx.beginPath();
    ctx.moveTo(x, baseline);
    ctx.lineTo(x, y);
    ctx.stroke();

    // 圆点标记
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.restore();
}

/** 绘制 DFT 叠加层：DTFT 包络（浅色虚线）+ DFT 离散竖线（深色实线） */
export function drawDFTOverlay(
  ctx: CanvasRenderingContext2D,
  dftData: Point2D[],
  dtftEnvelope: Point2D[],
  xScale: d3.ScaleLinear<number, number>,
  yScale: d3.ScaleLinear<number, number>,
  margin = { top: 30, left: 55 },
): void {
  // 先画 DTFT 包络（半透明虚线）
  if (dtftEnvelope.length > 1) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();

    const fx = margin.left + xScale(dtftEnvelope[0].x);
    const fy = margin.top + yScale(dtftEnvelope[0].y);
    ctx.moveTo(fx, fy);

    for (let i = 1; i < dtftEnvelope.length; i++) {
      const x = margin.left + xScale(dtftEnvelope[i].x);
      const y = margin.top + yScale(dtftEnvelope[i].y);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 再画 DFT 离散竖线
  if (dftData.length === 0) return;

  const baseline = margin.top + yScale(0);

  ctx.save();
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = 2;
  ctx.fillStyle = '#1e3a5f';

  for (const pt of dftData) {
    const x = margin.left + xScale(pt.x);
    const y = margin.top + yScale(pt.y);

    ctx.beginPath();
    ctx.moveTo(x, baseline);
    ctx.lineTo(x, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.restore();
}

/** 清空画布 */
export function clearCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.restore();
}

/** 重导出 d3 供外部使用 */
export { d3 };
