import { useSignalStore } from '../store/signalStore';
import SignalChart from './SignalChart';
import FormulaLabel from './FormulaLabel';

export default function DTFTRow() {
  const dtftTime = useSignalStore((s) => s.dtftTime);
  const dtftMag = useSignalStore((s) => s.dtftMag);
  const dtftPhase = useSignalStore((s) => s.dtftPhase);
  const sampleRate = useSignalStore((s) => s.sampleRate);
  const baseFrequency = useSignalStore((s) => s.baseFrequency);
  const signalMode = useSignalStore((s) => s.signalMode);

  return (
    <section className="rounded-lg border border-green-800 bg-green-950/20 p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="rounded bg-green-700 px-2 py-0.5 text-xs font-bold text-green-100">② DTFT</span>
        <FormulaLabel formula={String.raw`X(e^{j\omega}) = \sum_{n=-\infty}^{\infty} x[n] e^{-j\omega n}`} />
        <span className="text-xs text-gray-500">
          采样 F_s={sampleRate} Hz · 周期 = {sampleRate} Hz
          {signalMode === 'periodic' && sampleRate < 2 * baseFrequency && (
            <span className="ml-1 font-bold text-red-400">⚠ 混叠</span>
          )}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <SignalChart data={dtftTime} renderMode="stem" title="时域 x[n]" xLabel="t (s)" yLabel="幅值" width={340} height={200} />
        <SignalChart data={dtftMag} renderMode="continuous" title="幅度谱 |X(e^{jω})|（周期）" xLabel="f (Hz)" yLabel="幅度" width={340} height={200} />
        <SignalChart data={dtftPhase} renderMode="continuous" title="相位谱 ∠X(e^{jω})" xLabel="f (Hz)" yLabel="相位 (rad)" width={340} height={200} fixedYRange />
      </div>
    </section>
  );
}
