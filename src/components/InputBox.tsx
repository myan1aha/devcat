import { useState, useRef, useCallback } from 'react'
import { useCatStore } from '../store/catStore'

export function InputBox() {
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const addMessage = useCatStore((s) => s.addMessage)
  const setCatState = useCatStore((s) => s.setState)

  const handleSend = useCallback(async () => {
    const trimmed = text.trim()
    if (!trimmed) return

    // 添加用户消息
    addMessage('user', trimmed)
    setText('')
    setCatState('thinking')

    try {
      const result = await window.devcat.chat(trimmed)
      setCatState('talking')

      if (result.success && result.data) {
        addMessage('assistant', result.data)
      } else {
        addMessage('assistant', `喵呜...出了点问题：${result.error || '未知错误'}`)
      }
    } catch {
      addMessage('assistant', '网络好像断了喵...检查一下连接？')
    } finally {
      // 2秒后回到 idle
      setTimeout(() => setCatState('idle'), 2000)
    }
  }, [text, addMessage, setCatState])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
      if (e.key === 'Escape') {
        useCatStore.getState().closeChat()
      }
    },
    [handleSend]
  )

  return (
    <div className="input-box">
      <input
        ref={inputRef}
        type="text"
        placeholder="问我任何技术问题... (Esc 关闭)"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        autoFocus
      />
      <button
        className="btn btn-send"
        onClick={handleSend}
        disabled={!text.trim()}
      >
        ↑
      </button>
    </div>
  )
}
