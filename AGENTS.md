# AGENTS.md

## 项目概述

**信号处理频谱演变可视化演示** — 一个单页 Web 应用，通过交互式图表展示从连续时间傅里叶变换（CTFT）到离散傅里叶变换（DFT）的频谱演变过程。重点演示采样、加窗截断和频域离散化对频谱的影响。

- 语言：TypeScript（UI 文本为中文）
- 运行时：浏览器（React SPA）
- 构建工具：Vite 6

## 构建与运行命令

```bash
# 安装依赖
npm install

# 开发模式（热更新）
npm run dev

# 生产构建（先 tsc 类型检查，再 vite build）
npm run build

# 预览生产构建
npm run preview
```

构建输出目录：`dist/`（已加入 `.gitignore`）。

## 技术栈

| 类别 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 框架 | React | ^18.3.1 | UI 组件 |
| 语言 | TypeScript | ~5.6.2 | 类型安全 |
| 构建 | Vite | ^6.0.0 | 开发服务器 & 打包 |
| 样式 | Tailwind CSS | ^4.0.0 | 原子化 CSS（通过 `@tailwindcss/vite` 插件） |
| 状态管理 | Zustand | ^4.5.5 | 全局信号参数与计算结果 |
| 图表渲染 | D3 | ^7.9.0 | Canvas 坐标轴/比例尺（不使用 SVG） |
| 数学公式 | KaTeX | ^0.16.11 | LaTeX 公式渲染 |
| 表达式求值 | math.js | ^13.2.3 | 自定义非周期信号的 LaTeX 表达式解析 |
| FFT 库 | fft-js | ^0.0.12 | 声明了类型存根，但当前代码使用自实现的直接 DFT 计算 |

## 项目结构

```
src/
├── main.tsx                    # 入口：挂载 React 根节点，导入 KaTeX CSS
├── App.tsx                     # 根组件：ErrorBoundary + 全局布局 + 4 行频谱面板
├── index.css                   # 全局样式（Tailwind import + body 基础样式）
├── vite-env.d.ts               # Vite 客户端类型声明
├── types/
│   ├── index.ts                # 核心类型：SignalMode, SignalType, WindowType,
│   │                           #   RenderMode, Point2D, SpectrumResult, SignalChartProps
│   └── fft-js.d.ts             # fft-js 库的 TypeScript 类型声明
├── store/
│   └── signalStore.ts          # Zustand store：所有信号参数 + computeAllSignals()
├── utils/
│   ├── mathUtils.ts            # 信号生成、采样、窗函数、LaTeX→math.js 转换、linspace
│   ├── fftUtils.ts             # CTFT / DTFT / DFT 的直接数值计算
│   └── canvasUtils.ts          # Canvas 高 DPI 初始化、坐标轴/网格、连续线/火柴棍图/DFT叠加层绘制
└── components/
    ├── GlobalControls.tsx       # 顶部参数控件（信号模式、类型/表达式、Fs、窗函数、N）
    ├── SignalChart.tsx          # 通用 Canvas 图表组件（支持 continuous / stem / dft-overlay 模式）
    ├── FormulaLabel.tsx         # KaTeX 公式渲染组件
    ├── CTFTRow.tsx              # 行 ①：CTFT — 连续时间信号的时域波形与频谱
    ├── DTFTRow.tsx              # 行 ②：DTFT — 采样后离散序列的周期性连续频谱
    ├── WindowedDTFTRow.tsx      # 行 ③：加窗 DTFT — 有限长截断带来的频谱泄露
    ├── DFTRow.tsx               # 行 ④：DFT — 频域采样（叠加 DTFT 包络对比）
    ├── CTFTBlock.tsx            # [废弃] 旧版 CTFT 面板（引用了 store 中不存在的字段）
    ├── DTFTBlock.tsx            # [废弃] 旧版 DTFT 面板（引用了 store 中不存在的字段）
    └── DFTBlock.tsx             # [废弃] 旧版 DFT 面板（引用了 store 中不存在的字段）
```

### 数据流

1. 用户在 `GlobalControls` 中调整参数（频率、采样率、窗函数、N 点等）。
2. 每个 setter 方法修改 Zustand store 后自动调用 `computeAllSignals()`。
3. `computeAllSignals()` 按顺序计算：
   - CTFT 信号（极高采样率近似连续）
   - 理想采样 → DTFT
   - 截取前 N 点 → 加窗 → 加窗后 DTFT
   - 加窗序列的 DFT（直接数值计算，非 FFT）
   - DFT 叠加背景（DTFT 包络的基带部分）
4. 各 Row 组件通过 Zustand selector 订阅对应的计算结果。
5. `SignalChart` 使用 Canvas 2D + D3 比例尺绘制图表（不使用 SVG）。

### 路径别名

`tsconfig.app.json` 中配置了 `@/*` → `./src/*`：
```json
"paths": { "@/*": ["./src/*"] }
```

## TypeScript 配置

- 根 `tsconfig.json` 使用项目引用，分别指向 `tsconfig.app.json`（应用代码）和 `tsconfig.node.json`（vite.config.ts）。
- 编译目标：`ES2020`（app）/ `ES2022`（node）。
- 严格模式开启，`noUnusedLocals` 和 `noUnusedParameters` 关闭。
- `noEmit: true` — TypeScript 仅做类型检查，实际构建由 Vite 完成。

## 代码风格

- 使用函数组件 + Hooks，无类组件。
- 默认导出（`export default`）用于组件。
- 命名导出（`export function`）用于工具函数。
- CSS 全部使用 Tailwind 原子类，`index.css` 仅含 `@import "tailwindcss"` 和 body 基础样式。
- UI 文本和注释使用中文。
- 暗色主题（`bg-gray-950` 基底），各模块用不同颜色标识：
  - CTFT: 蓝色系
  - DTFT: 绿色系
  - 加窗 DTFT: 琥珀色系
  - DFT: 紫色系

## 测试

当前项目**未配置任何测试框架**，无测试文件，无测试脚本。`package.json` 中没有 `test` 命令。

## 安全注意事项

- 自定义信号表达式通过 `math.js` 的 `parse().compile()` 求值，而非 `eval()`。math.js 提供沙箱化的数学表达式求值，安全性优于原生 eval。
- 表达式中的 LaTeX 命令（`\sin`, `\cos` 等）经过 `latexToMathJS()` 预处理转换后再交由 math.js。
- 项目中无服务端代码，无环境变量，无 API 调用。

## 已知问题

1. **废弃组件**：`CTFTBlock.tsx`、`DTFTBlock.tsx`、`DFTBlock.tsx` 引用了 `signalStore` 中不存在的字段（如 `timeDomainData`、`ctftData`、`sampledTimeData` 等），这些组件未被 `App.tsx` 引用，属于旧版本残留。可以安全删除。
2. **无测试覆盖**：核心计算逻辑（`mathUtils.ts`、`fftUtils.ts`）无单元测试。
3. **fft-js 依赖闲置**：虽然安装了 `fft-js` 并声明了类型存根，但 `fftUtils.ts` 中使用的是自实现的直接 DFT 计算（O(N²)），未使用 fft-js 的 Radix-2 FFT。
