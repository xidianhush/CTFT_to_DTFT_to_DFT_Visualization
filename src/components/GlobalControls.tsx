import { useSignalStore } from '../store/signalStore';
import { SignalType, WindowType } from '../types';
import { windowLabel } from '../utils/mathUtils';

const signalLabels: Record<SignalType, string> = {
  sine: '正弦波',
  square: '方波',
  sawtooth: '锯齿波',
};

const windowTypes: WindowType[] = ['rect', 'hann', 'hamming', 'blackman'];

export default function GlobalControls() {
  const signalType = useSignalStore((s) => s.signalType);
  const setSignalType = useSignalStore((s) => s.setSignalType);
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

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-lg bg-white p-4 shadow-sm border border-gray-200">
      {/* 信号类型 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">信号：</label>
        <select
          value={signalType}
          onChange={(e) => setSignalType(e.target.value as SignalType)}
          className="rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
        >
          {(Object.keys(signalLabels) as SignalType[]).map((t) => (
            <option key={t} value={t}>{signalLabels[t]}</option>
          ))}
        </select>
      </div>

      {/* 基频 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">
          基频：{baseFrequency} Hz
        </label>
        <input
          type="range" min={10} max={200} step={10} value={baseFrequency}
          onChange={(e) => setBaseFrequency(Number(e.target.value))}
          className="h-1.5 w-28 cursor-pointer accent-blue-600"
        />
      </div>

      {/* 振幅 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">
          振幅：{amplitude.toFixed(1)}
        </label>
        <input
          type="range" min={0.1} max={3} step={0.1} value={amplitude}
          onChange={(e) => setAmplitude(Number(e.target.value))}
          className="h-1.5 w-28 cursor-pointer accent-blue-600"
        />
      </div>

      {/* 采样率 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">F_s：</label>
        <input
          type="number" min={10} max={5000} step={10} value={sampleRate}
          onChange={(e) => setSampleRate(Math.max(10, Number(e.target.value) || 10))}
          className="w-20 rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
        />
        <span className="text-xs text-gray-400">Hz</span>
      </div>

      {/* 窗函数 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">窗：</label>
        <select
          value={windowType}
          onChange={(e) => setWindowType(e.target.value as WindowType)}
          className="rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
        >
          {windowTypes.map((w) => (
            <option key={w} value={w}>{windowLabel(w)}</option>
          ))}
        </select>
      </div>

      {/* 采样点数 N */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">N：</label>
        <input
          type="number" min={2} max={256} step={2} value={nPoints}
          onChange={(e) => setNPoints(Math.max(2, Number(e.target.value) || 2))}
          className="w-16 rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
        />
        <span className="text-xs text-gray-400">点</span>
      </div>
    </div>
  );
}
