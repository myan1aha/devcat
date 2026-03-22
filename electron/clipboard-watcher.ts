import { clipboard } from 'electron'

type ContentType = 'error_stack' | 'code_snippet' | 'other'
type ClipboardCallback = (type: ContentType, content: string) => void

// 报错堆栈匹配规则
const ERROR_PATTERNS = [
  /Error:\s*.+/,
  /Exception:\s*.+/,
  /Traceback \(most recent/,
  /at\s+.+\(.+:\d+:\d+\)/,           // JS/TS 堆栈
  /at\s+.+\s+\(.+:\d+:\d+\)/,        // Node.js 堆栈
  /File ".+", line \d+/,              // Python 堆栈
  /panic:\s*.+/,                       // Go panic
  /FAILED|BUILD FAILURE/i,             // 构建失败
  /TypeError|ReferenceError|SyntaxError|RangeError/,  // JS 错误类型
  /Cannot read propert/,              // 常见 JS 错误
  /is not defined/,
  /is not a function/,
  /Unexpected token/,
  /Module not found/,
  /Cannot find module/,
  /ENOENT|EACCES|ECONNREFUSED/,       // Node.js 系统错误
  /npm ERR!|yarn error/i,             // 包管理器错误
  /FATAL ERROR/i,
  /segmentation fault/i,
  /core dumped/i,
]

export class ClipboardWatcher {
  private lastText = ''
  private intervalId: ReturnType<typeof setInterval> | null = null
  private cooldownUntil = 0
  private callback: ClipboardCallback

  // 冷却时间（ms）：触发一次后 8 秒内不再触发
  private static COOLDOWN_MS = 8000
  // 轮询间隔（ms）
  private static POLL_INTERVAL = 500
  // 最小内容长度
  private static MIN_LENGTH = 10

  constructor(callback: ClipboardCallback) {
    this.callback = callback
    this.lastText = clipboard.readText() || ''
  }

  start() {
    this.intervalId = setInterval(() => {
      this.poll()
    }, ClipboardWatcher.POLL_INTERVAL)
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  private poll() {
    const current = clipboard.readText()

    // 跳过：内容未变 / 太短 / 正在冷却
    if (
      current === this.lastText ||
      current.length < ClipboardWatcher.MIN_LENGTH ||
      Date.now() < this.cooldownUntil
    ) {
      return
    }

    this.lastText = current
    const type = this.classify(current)

    if (type === 'error_stack') {
      this.cooldownUntil = Date.now() + ClipboardWatcher.COOLDOWN_MS
      this.callback(type, current)
    }
  }

  private classify(text: string): ContentType {
    // 检测报错堆栈
    const isError = ERROR_PATTERNS.some((pattern) => pattern.test(text))
    if (isError) return 'error_stack'

    return 'other'
  }
}
