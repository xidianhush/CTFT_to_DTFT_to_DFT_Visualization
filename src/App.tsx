import { useEffect, Component, type ReactNode } from 'react';
import { useSignalStore } from './store/signalStore';
import GlobalControls from './components/GlobalControls';
import CTFTBlock from './components/CTFTBlock';
import DTFTBlock from './components/DTFTBlock';
import DFTBlock from './components/DFTBlock';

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
            CTFT → DTFT → DFT：采样与加窗截断对频谱的影响
          </p>
        </header>

        <div className="mx-auto mb-6 max-w-6xl">
          <GlobalControls />
        </div>

        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <CTFTBlock />
          <DTFTBlock />
          <DFTBlock />
        </div>

        <footer className="mx-auto mt-6 max-w-6xl rounded-lg border border-gray-200 bg-white p-3 text-xs text-gray-500">
          <span className="font-medium text-gray-700">图例：</span>
          DFT 区块中，
          <span className="mx-1 inline-block h-3 w-6 rounded border border-dashed border-indigo-400 bg-indigo-200/50" />
          浅色虚线 = DTFT 连续包络，
          <span className="mx-1 inline-block h-0.5 w-6 rounded bg-blue-900" />
          深色实线 = DFT 离散采样点
        </footer>
      </div>
    </ErrorBoundary>
  );
}
