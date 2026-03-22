import { useEffect, useRef } from 'react'
import { useCatStore } from '../../store/catStore'
import { marked } from 'marked'

export function ChatBubble() {
  const messages = useCatStore((s) => s.messages)
  const catState = useCatStore((s) => s.state)
  const scrollRef = useRef<HTMLDivElement>(null)

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  return (
    <div className="bubble chat-bubble">
      <div className="bubble-header">
        <span className="bubble-icon">💬</span>
        <span>DevCat</span>
        <button
          className="bubble-close"
          onClick={() => useCatStore.getState().closeChat()}
        >
          ×
        </button>
      </div>

      <div className="chat-messages" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="chat-welcome">
            <p>喵~ 有什么我能帮你的吗？</p>
            <p className="chat-hint">试试问我技术问题，或者复制一段报错信息</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`chat-message chat-message-${msg.role}`}>
            {msg.role === 'assistant' ? (
              <div
                className="message-content markdown-body"
                dangerouslySetInnerHTML={{
                  __html: marked.parse(msg.content, { async: false }) as string,
                }}
              />
            ) : (
              <div className="message-content">{msg.content}</div>
            )}
          </div>
        ))}

        {catState === 'thinking' && (
          <div className="chat-message chat-message-assistant">
            <div className="message-content thinking-indicator">
              <span className="dot">.</span>
              <span className="dot">.</span>
              <span className="dot">.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
