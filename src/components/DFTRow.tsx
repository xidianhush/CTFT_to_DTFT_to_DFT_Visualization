import { useSignalStore } from '../store/signalStore';
import SignalChart from './SignalChart';
import FormulaLabel from './FormulaLabel';

export default function DFTRow() {
  const winTime = useSignalStore((s) => s.winTime);
  const dftMag = useSignalStore((s) => s.dftMag);
  const dftPhase = useSignalStore((s) => s.dftPhase);
  const dftOverlayMag = useSignalStore((s) => s.dftOverlayMag);
  const dftOverlayPhase = useSignalStore((s) => s.dftOverlayPhase);
  const nPoints = useSignalStore((s) => s.nPoints);

  return (
    <section className="rounded-lg border border-purple-800 bg-purple-950/20 p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="rounded bg-purple-700 px-2 py-0.5 text-xs font-bold text-purple-100">④ DFT</span>
        <FormulaLabel formula={String.raw`X[k] =  X_{\omega}(e ^ {j \omega}) | _ {\omega = 2 \pi k / N} = \sum_ {n = 0} ^ {N - 1} x [ n ] \omega [ n ] e ^ {- j 2 \pi k n / N}, \quad 0 \leq k \leq N - 1.`} />
        <span className="text-xs text-gray-500">频域采样 · N={nPoints}</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <SignalChart data={winTime} renderMode="stem" title="时域 x[n]·w[n]" xLabel="t (s)" yLabel="幅值" width={340} height={200} />
        <SignalChart
          data={dftMag}
          renderMode="dft-overlay"
          overlayData={dftOverlayMag}
          title="DFT 幅度谱（叠加 DTFT 包络）"
          xLabel="f (Hz)"
          yLabel="|X[k]|"
          width={340}
          height={200}
        />
        <SignalChart
          data={dftPhase}
          renderMode="dft-overlay"
          overlayData={dftOverlayPhase}
          title="DFT 相位谱（叠加 DTFT 包络）"
          xLabel="f (Hz)"
          yLabel="相位 (rad)"
          width={340}
          height={200}
          fixedYRange
        />
      </div>
    </section>
  );
}
