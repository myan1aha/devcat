import { useRef, useCallback, useEffect, useState } from 'react'
import { useCatStore, CatState } from '../../store/catStore'

// CSS 动画驱动的小黑猫
// MVP 阶段用 CSS + SVG，后期可替换为 Lottie/Spine

export function CatCanvas() {
  const catState = useCatStore((s) => s.state)
  const toggleChat = useCatStore((s) => s.toggleChat)
  const isDragging = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })
  const [eyeFrame, setEyeFrame] = useState(0)

  // 待机时随机眨眼
  useEffect(() => {
    if (catState !== 'idle') return
    const interval = setInterval(() => {
      setEyeFrame(1) // 闭眼
      setTimeout(() => setEyeFrame(0), 150) // 睁开
    }, 3000 + Math.random() * 4000) // 3-7秒随机眨眼
    return () => clearInterval(interval)
  }, [catState])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true
    lastPos.current = { x: e.screenX, y: e.screenY }
    window.devcat?.setIgnoreMouse(false)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return
    const deltaX = e.screenX - lastPos.current.x
    const deltaY = e.screenY - lastPos.current.y
    lastPos.current = { x: e.screenX, y: e.screenY }
    window.devcat?.windowDrag(deltaX, deltaY)
  }, [])

  const handleMouseUp = useCallback(() => {
    isDragging.current = false
  }, [])

  const handleMouseEnter = useCallback(() => {
    window.devcat?.setIgnoreMouse(false)
  }, [])

  const handleMouseLeave = useCallback(() => {
    if (!isDragging.current) {
      window.devcat?.setIgnoreMouse(true)
    }
  }, [])

  const handleClick = useCallback(() => {
    if (!isDragging.current) {
      toggleChat()
    }
  }, [toggleChat])

  return (
    <div
      className="cat-container"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={handleClick}
    >
      <svg
        width="120"
        height="120"
        viewBox="0 0 120 120"
        className={`cat-svg cat-state-${catState}`}
      >
        {/* === 尾巴 === */}
        <path
          className="cat-tail"
          d="M 85 95 Q 105 85 100 65 Q 98 55 105 50"
          fill="none"
          stroke="#1a1a2e"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* === 身体 === */}
        <ellipse cx="60" cy="88" rx="30" ry="22" fill="#1a1a2e" />

        {/* === 头部 === */}
        <circle cx="60" cy="55" r="28" fill="#1a1a2e" />

        {/* === 耳朵 === */}
        <polygon
          className="cat-ear-left"
          points="38,38 28,15 48,30"
          fill="#1a1a2e"
        />
        <polygon
          className="cat-ear-right"
          points="82,38 92,15 72,30"
          fill="#1a1a2e"
        />
        {/* 耳朵内部 */}
        <polygon points="38,35 32,20 46,32" fill="#e91e63" opacity="0.6" />
        <polygon points="82,35 88,20 74,32" fill="#e91e63" opacity="0.6" />

        {/* === 眼睛 === */}
        {catState === 'thinking' ? (
          // 思考：眯眼 + 向上看
          <>
            <ellipse cx="48" cy="50" rx="6" ry="3" fill="#4caf50" />
            <ellipse cx="72" cy="50" rx="6" ry="3" fill="#4caf50" />
          </>
        ) : eyeFrame === 1 ? (
          // 眨眼
          <>
            <line x1="42" y1="52" x2="54" y2="52" stroke="#4caf50" strokeWidth="2" strokeLinecap="round" />
            <line x1="66" y1="52" x2="78" y2="52" stroke="#4caf50" strokeWidth="2" strokeLinecap="round" />
          </>
        ) : (
          // 正常大眼
          <>
            <ellipse cx="48" cy="52" rx="7" ry="8" fill="#4caf50" />
            <ellipse cx="72" cy="52" rx="7" ry="8" fill="#4caf50" />
            {/* 瞳孔 */}
            <ellipse cx="48" cy="52" rx="4" ry="5" fill="#1b5e20" />
            <ellipse cx="72" cy="52" rx="4" ry="5" fill="#1b5e20" />
            {/* 高光 */}
            <circle cx="50" cy="49" r="2" fill="white" opacity="0.8" />
            <circle cx="74" cy="49" r="2" fill="white" opacity="0.8" />
          </>
        )}

        {/* === 鼻子 === */}
        <ellipse cx="60" cy="62" rx="3" ry="2" fill="#e91e63" />

        {/* === 嘴巴 === */}
        {catState === 'talking' ? (
          // 说话：嘴巴张开
          <ellipse className="cat-mouth-open" cx="60" cy="67" rx="4" ry="3" fill="#c62828" />
        ) : (
          // 默认：微笑线条
          <>
            <path d="M 55 66 Q 57 70 60 66" fill="none" stroke="#555" strokeWidth="1" />
            <path d="M 60 66 Q 63 70 65 66" fill="none" stroke="#555" strokeWidth="1" />
          </>
        )}

        {/* === 胡须 === */}
        <line x1="20" y1="58" x2="40" y2="60" stroke="#666" strokeWidth="1" />
        <line x1="18" y1="63" x2="40" y2="63" stroke="#666" strokeWidth="1" />
        <line x1="80" y1="60" x2="100" y2="58" stroke="#666" strokeWidth="1" />
        <line x1="80" y1="63" x2="102" y2="63" stroke="#666" strokeWidth="1" />

        {/* === 前爪 === */}
        <ellipse cx="45" cy="105" rx="10" ry="5" fill="#1a1a2e" />
        <ellipse cx="75" cy="105" rx="10" ry="5" fill="#1a1a2e" />

        {/* === 思考中的省略号 === */}
        {catState === 'thinking' && (
          <g className="thinking-dots">
            <circle cx="48" cy="25" r="3" fill="#ffeb3b" opacity="0.8" />
            <circle cx="60" cy="22" r="3" fill="#ffeb3b" opacity="0.8" />
            <circle cx="72" cy="25" r="3" fill="#ffeb3b" opacity="0.8" />
          </g>
        )}

        {/* === Alert 感叹号 === */}
        {catState === 'alert' && (
          <g className="alert-mark">
            <text x="95" y="35" fontSize="24" fill="#ff5722" fontWeight="bold">!</text>
          </g>
        )}
      </svg>
    </div>
  )
}
