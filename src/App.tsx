import { useEffect } from 'react'
import { CatCanvas } from './components/Cat/CatCanvas'
import { ChatBubble } from './components/Bubble/ChatBubble'
import { AlertBubble } from './components/Bubble/AlertBubble'
import { InputBox } from './components/InputBox'
import { SettingsPanel } from './components/Settings/SettingsPanel'
import { useCatStore } from './store/catStore'

export default function App() {
  const {
    isChatOpen,
    openChat,
    toggleChat,
    clipboardError,
    setClipboardError,
    toggleSettings,
    isSettingsOpen,
    setMuted,
  } = useCatStore()

  // 注册主进程事件监听
  useEffect(() => {
    if (!window.devcat) return

    window.devcat.onToggleChat(() => {
      toggleChat()
    })

    window.devcat.onClipboardError((content: string) => {
      setClipboardError(content)
    })

    window.devcat.onOpenSettings(() => {
      toggleSettings()
    })

    window.devcat.onToggleMute((muted: boolean) => {
      setMuted(muted)
    })
  }, [])

  return (
    <div className="app-container">
      {/* 对话气泡区域 */}
      <div className="bubble-area">
        {clipboardError && !isChatOpen && (
          <AlertBubble
            content={clipboardError}
            onDismiss={() => setClipboardError(null)}
            onAnalyze={() => {
              openChat()
              // 自动发送分析请求
              const store = useCatStore.getState()
              store.addMessage('user', '帮我分析这个报错')
              handleClipboardAnalyze(clipboardError)
              setClipboardError(null)
            }}
          />
        )}

        {isChatOpen && <ChatBubble />}

        {isSettingsOpen && <SettingsPanel />}
      </div>

      {/* 输入框 */}
      {isChatOpen && <InputBox />}

      {/* 小黑猫 */}
      <CatCanvas />
    </div>
  )
}

async function handleClipboardAnalyze(errorContent: string) {
  const store = useCatStore.getState()
  store.setState('thinking')

  try {
    const result = await window.devcat.chat('', errorContent)
    store.setState('talking')

    if (result.success && result.data) {
      store.addMessage('assistant', result.data)
    } else {
      store.addMessage('assistant', `喵呜...出了点问题：${result.error || '未知错误'}`)
    }
  } catch {
    store.addMessage('assistant', '网络好像断了喵...检查一下连接？')
  } finally {
    setTimeout(() => store.setState('idle'), 2000)
  }
}
