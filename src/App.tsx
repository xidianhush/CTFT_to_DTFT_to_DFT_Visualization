import { useEffect, Component, type ReactNode } from 'react';
import { useSignalStore } from './store/signalStore';
import GlobalControls from './components/GlobalControls';
import CTFTRow from './components/CTFTRow';
import DTFTRow from './components/DTFTRow';
import WindowedDTFTRow from './components/WindowedDTFTRow';
import DFTRow from './components/DFTRow';
import AliasingLab from './components/AliasingLab';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-gray-950 p-8">
          <div className="rounded-lg border border-red-800 bg-red-950 p-6 text-center">
            <h2 className="mb-2 text-lg font-bold text-red-400">渲染错误</h2>
            <pre className="text-sm text-red-300">{this.state.error.message}</pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const computeAllSignals = useSignalStore((s) => s.computeAllSignals);
  useEffect(() => { computeAllSignals(); }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-950 px-4 py-6 text-gray-200">
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-100">
            信号处理频谱演变可视化演示
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            CTFT → DTFT → 加窗DTFT → DFT：采样、加窗截断与频域离散化对频谱的影响
          </p>
        </header>

        <div className="mx-auto mb-6 max-w-7xl">
          <GlobalControls />
        </div>

        <div className="mx-auto mb-4 flex max-w-7xl items-center justify-center gap-2 text-xs text-gray-500">
          <span>连续信号</span><span className="text-lg">→</span>
          <span>采样</span><span className="text-lg">→</span>
          <span>加窗截断</span><span className="text-lg">→</span>
          <span>频域离散化</span>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col gap-4">
          <CTFTRow />
          <DTFTRow />
          <WindowedDTFTRow />
          <DFTRow />
          <AliasingLab />
        </div>

        <footer className="mx-auto mt-6 max-w-7xl rounded-lg border border-gray-800 bg-gray-900 p-3 text-xs text-gray-500">
          <span className="font-medium text-gray-400">图例：</span>
          DFT 行中，
          <span className="mx-1 inline-block h-3 w-6 rounded border border-dashed border-indigo-500 bg-indigo-500/20" />
          浅色虚线 = DTFT 包络，
          <span className="mx-1 inline-block h-0.5 w-6 rounded bg-amber-500" />
          深色实线 = DFT 离散采样点
        </footer>
      </div>
    </ErrorBoundary>
  );
}
