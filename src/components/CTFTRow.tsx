import { useSignalStore } from '../store/signalStore';
import SignalChart from './SignalChart';
import FormulaLabel from './FormulaLabel';

export default function CTFTRow() {
  const ctftTime = useSignalStore((s) => s.ctftTime);
  const ctftMag = useSignalStore((s) => s.ctftMag);
  const ctftPhase = useSignalStore((s) => s.ctftPhase);
  const signalMode = useSignalStore((s) => s.signalMode);
  const customExpression = useSignalStore((s) => s.customExpression);

  return (
    <section className="rounded-lg border border-blue-800 bg-blue-950/20 p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="rounded bg-blue-700 px-2 py-0.5 text-xs font-bold text-blue-100">① CTFT</span>
        <FormulaLabel formula={String.raw`X(j\Omega) = \int_{-\infty}^{\infty} x(t) e^{-j\Omega t} dt`} />
        {signalMode === 'custom' ? (
          <FormulaLabel formula={customExpression} />
        ) : (
          <span className="text-xs text-gray-500">连续时间</span>
        )}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <SignalChart data={ctftTime} renderMode="continuous" title="时域 x(t)" xLabel="t (s)" yLabel="幅值" width={340} height={200} />
        <SignalChart data={ctftMag} renderMode="continuous" title="幅度谱 |X(jΩ)|" xLabel="f (Hz)" yLabel="幅度" width={340} height={200} />
        <SignalChart data={ctftPhase} renderMode="continuous" title="相位谱 ∠X(jΩ)" xLabel="f (Hz)" yLabel="相位 (rad)" width={340} height={200} fixedYRange />
      </div>
    </section>
  );
}
