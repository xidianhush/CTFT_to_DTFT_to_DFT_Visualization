import { useEffect, useMemo, useRef, useState } from 'react';
import { buildAliasingData } from '../utils/aliasing';
import { AudioEngine, type AudioKind } from '../utils/audioEngine';
import AliasingChart from './AliasingChart';
import FormulaLabel from './FormulaLabel';

const DURATION = 0.12;
const CHART_W = 500;
const CHART_H = 230;

export default function AliasingLab() {
  const [f0, setF0] = useState(130);
  const [Fs, setFs] = useState(200);
  const [playing, setPlaying] = useState<AudioKind | null>(null);
  const engineRef = useRef<AudioEngine | null>(null);

  useEffect(() => {
    engineRef.current = new AudioEngine();
    return () => engineRef.current?.dispose();
  }, []);

  const data = useMemo(() => buildAliasingData(f0, Fs, 1, DURATION), [f0, Fs]);

  const handlePlay = (kind: AudioKind) => {
    engineRef.current?.play(kind, f0, Fs);
    setPlaying(kind);
  };
  const handleStop = () => {
    engineRef.current?.stop();
    setPlaying(null);
  };

  const inputCls = 'h-1.5 w-44 cursor-pointer accent-pink-500';

  return (
    <section className="rounded-lg border border-rose-800 bg-rose-950/20 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="rounded bg-rose-700 px-2 py-0.5 text-xs font-bold text-rose-100">★ 混叠专题 Aliasing</span>
        <FormulaLabel formula={String.raw`f' = \left|\,((f_0 + F_s/2)\bmod F_s) - F_s/2\,\right|`} />
        <span className="text-xs text-gray-400">奈奎斯特准则：f<sub>0</sub> ≤ F<sub>s</sub>/2 才不混叠</span>
      </div>

      {/* 控件 */}
      <div className="mb-4 flex flex-wrap items-center gap-6 rounded-md border border-gray-700 bg-gray-900/60 p-3">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-300">真实频率 f₀：<span className="font-bold text-blue-300">{f0} Hz</span></label>
          <input type="range" min={20} max={480} step={5} value={f0} onChange={(e) => setF0(Number(e.target.value))} className={inputCls} />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-300">采样率 Fs：<span className="font-bold text-amber-300">{Fs} Hz</span></label>
          <input type="range" min={80} max={400} step={10} value={Fs} onChange={(e) => setFs(Number(e.target.value))} className={inputCls} />
        </div>

        {/* 听信号 */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-300">听信号：</span>
          <button
            onClick={() => handlePlay('original')}
            className={`rounded px-3 py-1 text-xs font-medium ${playing === 'original' ? 'bg-blue-600 text-white' : 'bg-blue-900 text-blue-200 hover:bg-blue-700'}`}
          >
            听原始音（{f0}Hz）
          </button>
          <button
            onClick={() => handlePlay('reconstructed')}
            className={`rounded px-3 py-1 text-xs font-medium ${playing === 'reconstructed' ? 'bg-pink-600 text-white' : 'bg-pink-900 text-pink-200 hover:bg-pink-700'}`}
          >
            听采样重建音（{Math.round(data.aliasFreq)}Hz）
          </button>
          <button onClick={handleStop} className="rounded bg-gray-700 px-3 py-1 text-xs text-gray-200 hover:bg-gray-600">
            停止
          </button>
        </div>
      </div>

      {/* 图表 */}
      <div className="overflow-x-auto">
        <div className="grid min-w-max grid-cols-2 gap-3">
          <AliasingChart mode="time" data={data} f0={f0} width={CHART_W} height={CHART_H} />
          <AliasingChart mode="freq" data={data} f0={f0} width={CHART_W} height={CHART_H} />
        </div>
      </div>

      {/* 数值面板 */}
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
        <Metric label="采样率 Fs" value={`${Fs} Hz`} />
        <Metric label="奈奎斯特 Fs/2" value={`${data.nyquist} Hz`} />
        <Metric label="真实频率 f₀" value={`${f0} Hz`} accent="text-blue-300" />
        <Metric
          label="是否混叠"
          value={data.aliased ? '是（欠采样）' : '否'}
          accent={data.aliased ? 'text-red-400' : 'text-green-400'}
        />
        <Metric label="表观频率 f′（音高）" value={`${data.aliasFreq.toFixed(1)} Hz`} accent="text-pink-300" />
        <Metric label="带符号表观频率" value={`${data.signedAliasFreq.toFixed(1)} Hz`} />
        <Metric label="折叠频带" value={data.bandIndex === 0 ? '基带（无折叠）' : `第 ${data.bandIndex} 次折叠`} />
        <Metric
          label="结论"
          value={data.aliased ? `采样点等价于 ${data.aliasFreq.toFixed(0)}Hz 低频` : '采样可还原原信号'}
          accent={data.aliased ? 'text-red-400' : 'text-green-400'}
        />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-gray-400">
        左图中蓝色为真实连续正弦、琥珀色点为采样时刻取值，玫红色虚线是用「表观频率」重建的低频正弦——
        {data.aliased
          ? '它精确穿过每一个采样点，说明仅凭这些采样点，高频与该低频完全无法区分，这就是混叠。'
          : '当前满足奈奎斯特准则，采样点保留了原信号的全部信息。'}
        点击上方两个播放按钮，可直接用耳朵对比真实音高与采样后听到的音高。
      </p>
    </section>
  );
}

function Metric({ label, value, accent = 'text-gray-100' }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-md border border-gray-700 bg-gray-900/70 px-3 py-2">
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`mt-0.5 font-semibold ${accent}`}>{value}</div>
    </div>
  );
}
