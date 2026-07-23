import { useSignalStore } from '../store/signalStore';
import { SignalType } from '../types';

const signalLabels: Record<SignalType, string> = {
  sine: '正弦波',
  square: '方波',
  sawtooth: '锯齿波',
};

export default function GlobalControls() {
  const signalType = useSignalStore((s) => s.signalType);
  const setSignalType = useSignalStore((s) => s.setSignalType);
  const baseFrequency = useSignalStore((s) => s.baseFrequency);
  const setBaseFrequency = useSignalStore((s) => s.setBaseFrequency);
  const amplitude = useSignalStore((s) => s.amplitude);
  const setAmplitude = useSignalStore((s) => s.setAmplitude);

  return (
    <div className="flex flex-wrap items-center gap-6 rounded-lg bg-white p-4 shadow-sm border border-gray-200">
      {/* 信号类型 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">信号类型：</label>
        <select
          value={signalType}
          onChange={(e) => setSignalType(e.target.value as SignalType)}
          className="rounded border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
        >
          {(Object.keys(signalLabels) as SignalType[]).map((t) => (
            <option key={t} value={t}>
              {signalLabels[t]}
            </option>
          ))}
        </select>
      </div>

      {/* 基频 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">
          基频：{baseFrequency} Hz
        </label>
        <input
          type="range"
          min={10}
          max={200}
          step={10}
          value={baseFrequency}
          onChange={(e) => setBaseFrequency(Number(e.target.value))}
          className="h-1.5 w-32 cursor-pointer accent-blue-600"
        />
      </div>

      {/* 振幅 */}
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">
          振幅：{amplitude.toFixed(1)}
        </label>
        <input
          type="range"
          min={0.1}
          max={3}
          step={0.1}
          value={amplitude}
          onChange={(e) => setAmplitude(Number(e.target.value))}
          className="h-1.5 w-32 cursor-pointer accent-blue-600"
        />
      </div>
    </div>
  );
}
