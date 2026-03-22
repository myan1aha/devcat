import { useCatStore } from '../../store/catStore'

interface AlertBubbleProps {
  content: string
  onDismiss: () => void
  onAnalyze: () => void
}

export function AlertBubble({ content, onDismiss, onAnalyze }: AlertBubbleProps) {
  // 截取前 80 个字符作为预览
  const preview = content.length > 80 ? content.substring(0, 80) + '...' : content

  return (
    <div className="bubble alert-bubble">
      <div className="bubble-header">
        <span className="bubble-icon">🔍</span>
        <span>检测到报错信息</span>
      </div>
      <div className="alert-preview">
        <code>{preview}</code>
      </div>
      <div className="alert-actions">
        <button className="btn btn-primary" onClick={onAnalyze}>
          帮我看看
        </button>
        <button className="btn btn-ghost" onClick={onDismiss}>
          不用了
        </button>
      </div>
    </div>
  )
}
