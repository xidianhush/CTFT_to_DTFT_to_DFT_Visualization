import { useSignalStore } from '../store/signalStore';
import SignalChart from './SignalChart';
import FormulaLabel from './FormulaLabel';

export default function CTFTRow() {
  const ctftTime = useSignalStore((s) => s.ctftTime);
  const ctftMag = useSignalStore((s) => s.ctftMag);
  const ctftPhase = useSignalStore((s) => s.ctftPhase);

  return (
    <section className="rounded-lg border-2 border-blue-200 bg-blue-50/30 p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="rounded bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">① CTFT</span>
        <FormulaLabel formula="X(j\\Omega) = \\int_{-\\infty}^{\\infty} x(t) e^{-j\\Omega t} dt" />
        <span className="text-xs text-gray-400">连续 · 非周期</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <SignalChart data={ctftTime} renderMode="continuous" title="时域 x(t)" xLabel="t (s)" yLabel="幅值" width={340} height={200} />
        <SignalChart data={ctftMag} renderMode="continuous" title="幅度谱 |X(jΩ)|" xLabel="f (Hz)" yLabel="幅度" width={340} height={200} />
        <SignalChart data={ctftPhase} renderMode="continuous" title="相位谱 ∠X(jΩ)" xLabel="f (Hz)" yLabel="相位 (rad)" width={340} height={200} fixedYRange />
      </div>
    </section>
  );
}
