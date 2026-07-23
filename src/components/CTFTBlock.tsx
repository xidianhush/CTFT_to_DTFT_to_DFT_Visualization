import { useSignalStore } from '../store/signalStore';
import SignalChart from './SignalChart';
import FormulaLabel from './FormulaLabel';

export default function CTFTBlock() {
  const timeDomainData = useSignalStore((s) => s.timeDomainData);
  const ctftData = useSignalStore((s) => s.ctftData);

  const ctftFreqData = ctftData.map((d) => ({ x: d.freq, y: d.amp }));

  return (
    <section className="rounded-lg border-2 border-blue-200 bg-blue-50/30 p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="rounded bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">CTFT</span>
        <FormulaLabel formula="X(j\\Omega) = \\int_{-\\infty}^{\\infty} x(t) e^{-j\\Omega t} dt" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <p className="mb-1 text-sm font-medium text-gray-700">时域 · 连续波形 f(t)</p>
          <SignalChart
            data={timeDomainData}
            renderMode="continuous"
            xLabel="t (s)"
            yLabel="f(t)"
            title="连续时间信号"
          />
        </div>
        <div className="text-center">
          <p className="mb-1 text-sm font-medium text-gray-700">频域 · 幅度谱 |F(jΩ)|</p>
          <SignalChart
            data={ctftFreqData}
            renderMode="continuous"
            xLabel="f (Hz)"
            yLabel="|F(jΩ)|"
            title="CTFT 连续频谱"
          />
        </div>
      </div>
    </section>
  );
}
