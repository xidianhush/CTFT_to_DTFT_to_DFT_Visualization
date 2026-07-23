import { useEffect, useRef, useMemo } from 'react';
import { SignalChartProps } from '../types';
import {
  setupHiDPICanvas,
  drawAxes,
  drawContinuousLine,
  drawStemPlot,
  drawDFTOverlay,
  clearCanvas,
} from '../utils/canvasUtils';

export default function SignalChart({
  data,
  renderMode,
  title = '',
  xLabel = '',
  yLabel = '',
  width = 520,
  height = 250,
  overlayData,
  fixedYRange,
}: SignalChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const xMin = useMemo(() => {
    if (data.length === 0) return -1;
    return Math.min(0, data[0].x);
  }, [data]);

  const xMax = useMemo(() => {
    if (data.length === 0) return 1;
    const candidates = [data[data.length - 1].x];
    if (overlayData && overlayData.length > 0) {
      candidates.push(overlayData[overlayData.length - 1].x);
    }
    return Math.max(...candidates);
  }, [data, overlayData]);

  const yMax = useMemo(() => {
    if (fixedYRange) return Math.PI;
    if (data.length === 0) return 1;
    let max = 0;
    for (const pt of data) max = Math.max(max, Math.abs(pt.y));
    if (overlayData) {
      for (const pt of overlayData) max = Math.max(max, Math.abs(pt.y));
    }
    return max * 1.15 || 1;
  }, [data, overlayData, fixedYRange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const ctx = setupHiDPICanvas(canvas, width, height);
      clearCanvas(ctx, canvas.width, canvas.height);

      if (data.length === 0) return;

      const { xScale, yScale } = drawAxes(ctx, width, height, {
        xMin,
        xMax,
        yMin: -yMax,
        yMax,
        xLabel,
        yLabel,
        title,
      });

      const margin = { top: 30, left: 55 };

      switch (renderMode) {
        case 'continuous':
          drawContinuousLine(ctx, data, xScale, yScale, '#2563eb', 1, margin);
          break;
        case 'stem':
          drawStemPlot(ctx, data, xScale, yScale, '#dc2626', margin);
          break;
        case 'dft-overlay':
          drawDFTOverlay(ctx, data, overlayData || [], xScale, yScale, margin);
          break;
      }
    } catch (e) {
      console.error('SignalChart render error:', e);
    }
  }, [data, renderMode, width, height, xMin, xMax, yMax, title, xLabel, yLabel, overlayData]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="rounded border border-gray-200 bg-white"
    />
  );
}
