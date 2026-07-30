import { useSignalStore } from '../store/signalStore';
import SignalChart from './SignalChart';
import FormulaLabel from './FormulaLabel';
import { windowLabel } from '../utils/mathUtils';

export default function WindowedDTFTRow() {
  const winTime = useSignalStore((s) => s.winTime);
  const winDtftMag = useSignalStore((s) => s.winDtftMag);
  const winDtftPhase = useSignalStore((s) => s.winDtftPhase);
  const windowType = useSignalStore((s) => s.windowType);
  const nPoints = useSignalStore((s) => s.nPoints);
  const sampleRate = useSignalStore((s) => s.sampleRate);

  return (
    <section className="rounded-lg border border-amber-800 bg-amber-950/20 p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="rounded bg-amber-700 px-2 py-0.5 text-xs font-bold text-amber-100">③ 加窗DTFT</span>
        <FormulaLabel formula={String.raw`X_w(e^{j\omega}) = \sum_{n=-\infty}^{\infty} x[n]w[n] e^{-j\omega n} =  \sum_{n=0}^{N-1} x[n]w[n] e^{-j\omega n}`} />
        <span className="text-xs text-gray-500">
          {windowLabel(windowType)} · N={nPoints} · 周期 = {sampleRate} Hz
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <SignalChart data={winTime} renderMode="stem" title="时域 x[n]·w[n]" xLabel="t (s)" yLabel="幅值" width={340} height={200} />
        <SignalChart data={winDtftMag} renderMode="continuous" title="幅度谱（泄露）|X_w|" xLabel="f (Hz)" yLabel="幅度" width={340} height={200} />
        <SignalChart data={winDtftPhase} renderMode="continuous" title="相位谱 ∠X_w" xLabel="f (Hz)" yLabel="相位 (rad)" width={340} height={200} fixedYRange />
      </div>
    </section>
  );
}
