import { useSignalStore } from '../store/signalStore';
import SignalChart from './SignalChart';
import FormulaLabel from './FormulaLabel';

export default function DTFTBlock() {
  const sampleRate = useSignalStore((s) => s.sampleRate);
  const setSampleRate = useSignalStore((s) => s.setSampleRate);
  const sampledTimeData = useSignalStore((s) => s.sampledTimeData);
  const dtftData = useSignalStore((s) => s.dtftData);

  return (
    <section className="rounded-lg border-2 border-green-200 bg-green-50/30 p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="rounded bg-green-600 px-2 py-0.5 text-xs font-bold text-white">DTFT</span>
        <FormulaLabel formula="X(e^{j\\omega}) = \\sum_{n=-\\infty}^{\\infty} x[n] e^{-j\\omega n}" />
      </div>

      {/* 采样率输入 */}
      <div className="mb-3 flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700">采样率 (Hz)：</label>
        <input
          type="number"
          value={sampleRate}
          onChange={(e) => setSampleRate(Number(e.target.value) || 1)}
          min={1}
          max={10000}
          className="w-24 rounded border border-gray-300 px-2 py-1 text-sm focus:border-green-500 focus:outline-none"
        />
        <span className="text-xs text-gray-500">
          （奈奎斯特频率 = {sampleRate / 2} Hz）
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <p className="mb-1 text-sm font-medium text-gray-700">时域 · 采样序列 f(n)</p>
          <SignalChart
            data={sampledTimeData}
            renderMode="stem"
            xLabel="t (s)"
            yLabel="f(n)"
            title="采样后离散信号"
          />
        </div>
        <div className="text-center">
          <p className="mb-1 text-sm font-medium text-gray-700">{'频域 · 周期连续谱 |X(e^{jω})|'}</p>
          <SignalChart
            data={dtftData}
            renderMode="continuous"
            xLabel="f (Hz)"
            yLabel="|X(e^{jω})|"
            title="DTFT 周期连续谱"
          />
        </div>
      </div>
    </section>
  );
}
