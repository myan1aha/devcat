# DevCat 🐱

一只住在你桌面上的 AI 开发者助手小黑猫。

## 核心功能

- **桌面常驻**：透明小黑猫始终在桌面陪伴你
- **剪贴板感知**：复制报错堆栈时，猫会主动提示帮你分析
- **快捷键对话**：`Ctrl+Shift+Space` 唤醒，直接文字对话
- **AI 驱动**：接入 OpenAI 兼容 API（包括 OpenClaw）

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API

启动后右键托盘图标 → 设置，填入你的：
- API Base URL（默认 OpenAI，可改为 OpenClaw 地址）
- API Key
- Model

### 3. 开发模式运行

```bash
npm run dev
```

### 4. 打包

```bash
npm run build
```

## 使用方式

| 操作 | 说明 |
|------|------|
| `Ctrl+Shift+Space` / `Cmd+Shift+Space` | 唤醒对话框 |
| 复制报错信息 | 猫自动检测并提示分析 |
| 点击猫 | 打开/关闭对话 |
| 拖拽猫 | 调整位置 |
| 右键托盘图标 | 设置 / 静音 / 退出 |
| `Esc` | 关闭对话 |

## 项目结构

```
devcat/
├── electron/               # Electron 主进程
│   ├── main.ts             # 主进程入口
│   ├── preload.ts          # 预加载脚本
│   ├── clipboard-watcher.ts # 剪贴板监听
│   └── openclaw-client.ts  # OpenClaw API 通信
├── src/                    # React 渲染进程
│   ├── App.tsx             # 主组件
│   ├── components/
│   │   ├── Cat/CatCanvas.tsx      # 小黑猫 SVG 动画
│   │   ├── Bubble/ChatBubble.tsx  # 对话气泡
│   │   ├── Bubble/AlertBubble.tsx # 报错提醒气泡
│   │   ├── InputBox.tsx           # 输入框
│   │   └── Settings/SettingsPanel.tsx # 设置面板
│   ├── store/catStore.ts   # Zustand 状态管理
│   └── styles/global.css   # 全局样式
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 技术栈

- **Electron 28** + **React 18** + **TypeScript 5**
- **Vite** 构建
- **Zustand** 状态管理
- **Axios** + 重试 HTTP 通信
- **SVG + CSS Animation** 猫动画
- **Marked** Markdown 渲染

## 后续计划

- [ ] 语音输入（Whisper.cpp 本地 ASR）
- [ ] 语音输出（Edge TTS）
- [ ] 终端输出监听
- [ ] Git 状态感知
- [ ] 番茄钟/专注模式
- [ ] Lottie 动画升级
- [ ] 插件系统

## License

MIT
