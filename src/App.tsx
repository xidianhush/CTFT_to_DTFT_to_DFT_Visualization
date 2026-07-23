import { useEffect, Component, type ReactNode } from 'react';
import { useSignalStore } from './store/signalStore';
import GlobalControls from './components/GlobalControls';
import CTFTRow from './components/CTFTRow';
import DTFTRow from './components/DTFTRow';
import WindowedDTFTRow from './components/WindowedDTFTRow';
import DFTRow from './components/DFTRow';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-8">
          <div className="rounded-lg border border-red-300 bg-red-50 p-6 text-center">
            <h2 className="mb-2 text-lg font-bold text-red-700">渲染错误</h2>
            <pre className="text-sm text-red-600">{this.state.error.message}</pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const computeAllSignals = useSignalStore((s) => s.computeAllSignals);

  useEffect(() => {
    computeAllSignals();
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 px-4 py-6">
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-800">
            信号处理频谱演变可视化演示
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            CTFT → DTFT → 加窗DTFT → DFT：采样、加窗截断与频域离散化对频谱的影响
          </p>
        </header>

        <div className="mx-auto mb-6 max-w-7xl">
          <GlobalControls />
        </div>

        {/* 流程示意 */}
        <div className="mx-auto mb-4 flex max-w-7xl items-center justify-center gap-2 text-xs text-gray-400">
          <span>连续信号</span>
          <span className="text-lg">→</span>
          <span>采样</span>
          <span className="text-lg">→</span>
          <span>加窗截断</span>
          <span className="text-lg">→</span>
          <span>频域离散化</span>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col gap-4">
          <CTFTRow />
          <DTFTRow />
          <WindowedDTFTRow />
          <DFTRow />
        </div>

        <footer className="mx-auto mt-6 max-w-7xl rounded-lg border border-gray-200 bg-white p-3 text-xs text-gray-500">
          <span className="font-medium text-gray-700">图例：</span>
          DFT 行中，
          <span className="mx-1 inline-block h-3 w-6 rounded border border-dashed border-indigo-400 bg-indigo-200/50" />
          浅色虚线 = 补零 DTFT 连续包络，
          <span className="mx-1 inline-block h-0.5 w-6 rounded bg-blue-900" />
          深色实线 = DFT 离散采样点
        </footer>
      </div>
    </ErrorBoundary>
  );
}
