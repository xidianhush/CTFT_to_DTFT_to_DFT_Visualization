import { useSignalStore } from '../store/signalStore';
import { SignalType, SignalMode, WindowType } from '../types';
import { windowLabel } from '../utils/mathUtils';

const signalLabels: Record<SignalType, string> = {
  sine: '正弦波', square: '方波', sawtooth: '锯齿波',
};
const windowTypes: WindowType[] = ['rect', 'hann', 'hamming', 'blackman'];

export default function GlobalControls() {
  const signalMode = useSignalStore((s) => s.signalMode);
  const setSignalMode = useSignalStore((s) => s.setSignalMode);
  const signalType = useSignalStore((s) => s.signalType);
  const setSignalType = useSignalStore((s) => s.setSignalType);
  const customExpression = useSignalStore((s) => s.customExpression);
  const setCustomExpression = useSignalStore((s) => s.setCustomExpression);
  const baseFrequency = useSignalStore((s) => s.baseFrequency);
  const setBaseFrequency = useSignalStore((s) => s.setBaseFrequency);
  const amplitude = useSignalStore((s) => s.amplitude);
  const setAmplitude = useSignalStore((s) => s.setAmplitude);
  const sampleRate = useSignalStore((s) => s.sampleRate);
  const setSampleRate = useSignalStore((s) => s.setSampleRate);
  const windowType = useSignalStore((s) => s.windowType);
  const setWindowType = useSignalStore((s) => s.setWindowType);
  const nPoints = useSignalStore((s) => s.nPoints);
  const setNPoints = useSignalStore((s) => s.setNPoints);

  const inputCls = 'rounded border border-gray-600 bg-gray-800 px-2 py-1 text-sm text-gray-200 focus:border-blue-500 focus:outline-none';
  const selectCls = 'rounded border border-gray-600 bg-gray-800 px-2 py-1 text-sm text-gray-200 focus:border-blue-500 focus:outline-none';

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-300">信号来源：</label>
          <select value={signalMode} onChange={(e) => setSignalMode(e.target.value as SignalMode)} className={selectCls}>
            <option value="periodic">周期信号</option>
            <option value="custom">自定义（非周期）</option>
          </select>
        </div>

        {signalMode === 'periodic' ? (
          <select value={signalType} onChange={(e) => setSignalType(e.target.value as SignalType)} className={selectCls}>
            {(Object.keys(signalLabels) as SignalType[]).map((t) => (
              <option key={t} value={t}>{signalLabels[t]}</option>
            ))}
          </select>
        ) : (
          <div className="flex flex-1 items-center gap-2">
            <label className="text-sm font-medium whitespace-nowrap text-gray-300">f(t) =</label>
            <input type="text" value={customExpression} onChange={(e) => setCustomExpression(e.target.value)}
              className={`flex-1 font-mono ${inputCls}`} placeholder="e^{-10t} \sin(2\pi \cdot 80t)" spellCheck={false} />
            <span className="text-xs text-gray-500 whitespace-nowrap">{'LaTeX: e^{...}, \\sin, \\cos, \\pi, \\sqrt, \\cdot, t'}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {signalMode === 'periodic' && (
          <>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-300">基频：{baseFrequency} Hz</label>
              <input type="range" min={10} max={200} step={10} value={baseFrequency}
                onChange={(e) => setBaseFrequency(Number(e.target.value))}
                className="h-1.5 w-28 cursor-pointer accent-blue-500" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-300">振幅：{amplitude.toFixed(1)}</label>
              <input type="range" min={0.1} max={3} step={0.1} value={amplitude}
                onChange={(e) => setAmplitude(Number(e.target.value))}
                className="h-1.5 w-28 cursor-pointer accent-blue-500" />
            </div>
          </>
        )}

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-300">F_s：</label>
          <input type="number" min={10} max={5000} step={10} value={sampleRate}
            onChange={(e) => setSampleRate(Math.max(10, Number(e.target.value) || 10))}
            className={`w-20 ${inputCls}`} />
          <span className="text-xs text-gray-500">Hz</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-300">窗：</label>
          <select value={windowType} onChange={(e) => setWindowType(e.target.value as WindowType)} className={selectCls}>
            {windowTypes.map((w) => (<option key={w} value={w}>{windowLabel(w)}</option>))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-300">N：</label>
          <input
            type="text" inputMode="numeric" pattern="[0-9]*"
            value={nPoints}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                setNPoints(1);
                return;
              }
              const n = parseInt(raw, 10);
              if (!isNaN(n) && n >= 1) setNPoints(n);
            }}
            className={`w-16 ${inputCls}`}
          />
          <span className="text-xs text-gray-500">点</span>
        </div>
      </div>
    </div>
  );
}
