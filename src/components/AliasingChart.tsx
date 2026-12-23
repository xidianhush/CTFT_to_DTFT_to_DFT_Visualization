import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { setupHiDPICanvas } from '../utils/canvasUtils';
import { Point2D } from '../types';
import type { AliasingData } from '../utils/aliasing';

interface AliasingChartProps {
  mode: 'time' | 'freq';
  data: AliasingData;
  /** 真实信号频率 (Hz) */
  f0: number;
  width: number;
  height: number;
}

const MARGIN = { top: 28, right: 18, bottom: 38, left: 52 };

export default function AliasingChart({ mode, data, f0, width, height }: AliasingChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = setupHiDPICanvas(canvas, width, height);
    const plotW = width - MARGIN.left - MARGIN.right;
    const plotH = height - MARGIN.top - MARGIN.bottom;

    // 背景
    ctx.fillStyle = '#111122';
    ctx.fillRect(MARGIN.left, MARGIN.top, plotW, plotH);

    if (mode === 'time') drawTime(ctx, data, plotW, plotH);
    else drawFreq(ctx, data, f0, plotW, plotH);
  }, [mode, data, f0, width, height]);

  return <canvas ref={canvasRef} style={{ width, height }} className="rounded border border-gray-700 bg-gray-900" />;
}

function drawLine(ctx: CanvasRenderingContext2D, pts: Point2D[], x: d3.ScaleLinear<number, number>, y: d3.ScaleLinear<number, number>, color: string, width: number, dash: number[] = []) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  pts.forEach((p, i) => {
    const px = MARGIN.left + x(p.x);
    const py = MARGIN.top + y(p.y);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.restore();
}

function drawTime(ctx: CanvasRenderingContext2D, data: AliasingData, plotW: number, plotH: number) {
  const tMax = data.continuous[data.continuous.length - 1].x;
  const x = d3.scaleLinear().domain([0, tMax]).range([0, plotW]);
  // 顶部预留图例空间，避免峰值曲线穿过图例文字
  const yMax = 1.5;
  const y = d3.scaleLinear().domain([-yMax, yMax]).range([plotH, 0]);

  // 网格
  drawGrid(ctx, x, y, plotW, plotH);

  // 真实连续信号（蓝色细线）
  drawLine(ctx, data.continuous, x, y, '#60a5fa', 1.6);
  // 表观低频曲线（品红虚线，醒目）
  drawLine(ctx, data.aliasCurve, x, y, '#f472b6', 2, [6, 4]);

  // 采样点（琥珀色实心圆点 + 短竖线）
  const baseline = MARGIN.top + y(0);
  ctx.save();
  ctx.strokeStyle = 'rgba(251,191,36,0.55)';
  ctx.fillStyle = '#fbbf24';
  ctx.lineWidth = 1.2;
  for (const p of data.samples) {
    const px = MARGIN.left + x(p.x);
    const py = MARGIN.top + y(p.y);
    ctx.beginPath();
    ctx.moveTo(px, baseline);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.restore();

  label(ctx, '时域：真实信号、采样点与「假低频」', width0(plotW), 14);
  drawTimeLegend(ctx, plotW);
}

function width0(plotW: number) {
  return MARGIN.left + plotW / 2;
}

function drawTimeLegend(ctx: CanvasRenderingContext2D, plotW: number) {
  const items: [string, string, number[]][] = [
    ['真实连续信号', '#60a5fa', []],
    ['采样重建的假低频', '#f472b6', [6, 4]],
    ['采样点', '#fbbf24', []],
  ];
  ctx.save();
  ctx.font = '10px sans-serif';
  let xPos = MARGIN.left + 6;
  for (const [text, color, dash] of items) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(xPos, MARGIN.top + 12);
    ctx.lineTo(xPos + 16, MARGIN.top + 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d1d5db';
    ctx.textAlign = 'left';
    ctx.fillText(text, xPos + 20, MARGIN.top + 15);
    xPos += 20 + ctx.measureText(text).width + 14;
  }
  ctx.restore();
}

function drawFreq(ctx: CanvasRenderingContext2D, data: AliasingData, f0: number, plotW: number, plotH: number) {
  const xMax = Math.max(f0, data.nyquist, data.aliasFreq) * 1.12;
  const x = d3.scaleLinear().domain([0, xMax]).range([0, plotW]);
  const y = d3.scaleLinear().domain([0, 1.2]).range([plotH, 0]);
  drawGrid(ctx, x, y, plotW, plotH);

  // 奈奎斯特线 Fs/2
  const nx = MARGIN.left + x(data.nyquist);
  ctx.save();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(nx, MARGIN.top);
  ctx.lineTo(nx, MARGIN.top + plotH);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#fca5a5';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('奈奎斯特 Fs/2', nx, MARGIN.top + 12);

  // 谱线 stem
  stem(ctx, f0, '#60a5fa', x, y, '真实 f0');
  stem(ctx, data.aliasFreq, '#f472b6', x, y, '折叠表观 f′');

  // 折叠指示：从 f0 水平指向表观频率（带箭头）
  if (data.aliased) {
    const yArrow = MARGIN.top + plotH * 0.28;
    const x1 = MARGIN.left + x(f0);
    const x2 = MARGIN.left + x(data.aliasFreq);
    ctx.save();
    ctx.strokeStyle = '#f59e0b';
    ctx.fillStyle = '#f59e0b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x1, yArrow);
    ctx.lineTo(x2, yArrow);
    ctx.stroke();
    arrowHead(ctx, x2, yArrow, -1);
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('折叠', (x1 + x2) / 2, yArrow - 5);
    ctx.restore();
  }

  label(ctx, '频域：超过奈奎斯特的谱线折叠到基带', width0(plotW), 14);
}

function stem(ctx: CanvasRenderingContext2D, f: number, color: string, x: d3.ScaleLinear<number, number>, y: d3.ScaleLinear<number, number>, text: string) {
  const px = MARGIN.left + x(f);
  const top = MARGIN.top + y(1);
  const base = MARGIN.top + y(0);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(px, base);
  ctx.lineTo(px, top);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, top, 3.4, 0, 2 * Math.PI);
  ctx.fill();
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, px, top - 6);
  ctx.restore();
}

function arrowHead(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - dir * 7, y - 4);
  ctx.lineTo(x - dir * 7, y + 4);
  ctx.closePath();
  ctx.fill();
}

function drawGrid(ctx: CanvasRenderingContext2D, x: d3.ScaleLinear<number, number>, y: d3.ScaleLinear<number, number>, plotW: number, plotH: number) {
  ctx.save();
  ctx.strokeStyle = '#1e1e3a';
  ctx.lineWidth = 0.5;
  for (const t of x.ticks(8)) {
    const px = MARGIN.left + x(t);
    ctx.beginPath();
    ctx.moveTo(px, MARGIN.top);
    ctx.lineTo(px, MARGIN.top + plotH);
    ctx.stroke();
  }
  for (const t of y.ticks(6)) {
    const py = MARGIN.top + y(t);
    ctx.beginPath();
    ctx.moveTo(MARGIN.left, py);
    ctx.lineTo(MARGIN.left + plotW, py);
    ctx.stroke();
  }
  // 坐标轴
  ctx.strokeStyle = '#4b5563';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(MARGIN.left, MARGIN.top);
  ctx.lineTo(MARGIN.left, MARGIN.top + plotH);
  ctx.lineTo(MARGIN.left + plotW, MARGIN.top + plotH);
  ctx.stroke();
  ctx.restore();
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  ctx.save();
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
  ctx.restore();
}
