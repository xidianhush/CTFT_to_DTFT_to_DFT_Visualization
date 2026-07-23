import { useSignalStore } from '../store/signalStore';
import { WindowType } from '../types';
import { windowLabel } from '../utils/mathUtils';
import SignalChart from './SignalChart';
import FormulaLabel from './FormulaLabel';

export default function DFTBlock() {
  const windowType = useSignalStore((s) => s.windowType);
  const setWindowType = useSignalStore((s) => s.setWindowType);
  const windowedTimeData = useSignalStore((s) => s.windowedTimeData);
  const dftData = useSignalStore((s) => s.dftData);
  const dtftData = useSignalStore((s) => s.dtftData);
  const N = windowedTimeData.length;

  const windowTypes: WindowType[] = ['rect', 'hann', 'hamming', 'blackman'];

  return (
    <section className="rounded-lg border-2 border-purple-200 bg-purple-50/30 p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="rounded bg-purple-600 px-2 py-0.5 text-xs font-bold text-white">DFT</span>
        <FormulaLabel formula="X[k] = \\sum_{n=0}^{N-1} x[n] e^{-j\\frac{2\\pi}{N}kn}" />
      </div>

      {/* 窗函数选择 */}
      <div className="mb-3 flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700">窗函数：</label>
        <select
          value={windowType}
          onChange={(e) => setWindowType(e.target.value as WindowType)}
          className="rounded border border-gray-300 px-2 py-1 text-sm focus:border-purple-500 focus:outline-none"
        >
          {windowTypes.map((w) => (
            <option key={w} value={w}>
              {windowLabel(w)}
            </option>
          ))}
        </select>
        <span className="text-xs text-gray-500">（N = {N} 点）</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <p className="mb-1 text-sm font-medium text-gray-700">
            时域 · 加窗截断 x[n] · w[n]
          </p>
          <SignalChart
            data={windowedTimeData}
            renderMode="stem"
            xLabel="t (s)"
            yLabel="x[n]·w[n]"
            title="加窗后有限长信号"
          />
        </div>
        <div className="text-center">
          <p className="mb-1 text-sm font-medium text-gray-700">
            频域 · DFT 离散谱 + DTFT 包络
          </p>
          <SignalChart
            data={dftData}
            renderMode="dft-overlay"
            xLabel="f (Hz)"
            yLabel="|X[k]|"
            title="DFT 离散频谱（叠加 DTFT 包络）"
            overlayData={dtftData}
          />
        </div>
      </div>
    </section>
  );
}
