import { create } from 'zustand'

export type CatState = 'idle' | 'alert' | 'thinking' | 'talking'

interface CatStore {
  // 猫的状态
  state: CatState
  setState: (state: CatState) => void

  // 对话面板
  isChatOpen: boolean
  toggleChat: () => void
  openChat: () => void
  closeChat: () => void

  // 对话历史
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
  addMessage: (role: 'user' | 'assistant', content: string) => void
  clearMessages: () => void

  // 剪贴板检测
  clipboardError: string | null
  setClipboardError: (error: string | null) => void

  // 设置面板
  isSettingsOpen: boolean
  toggleSettings: () => void

  // 静音
  isMuted: boolean
  setMuted: (muted: boolean) => void
}

export const useCatStore = create<CatStore>((set) => ({
  state: 'idle',
  setState: (state) => set({ state }),

  isChatOpen: false,
  toggleChat: () => set((s) => ({ isChatOpen: !s.isChatOpen, isSettingsOpen: false })),
  openChat: () => set({ isChatOpen: true, isSettingsOpen: false }),
  closeChat: () => set({ isChatOpen: false }),

  messages: [],
  addMessage: (role, content) =>
    set((s) => ({ messages: [...s.messages, { role, content }] })),
  clearMessages: () => set({ messages: [] }),

  clipboardError: null,
  setClipboardError: (error) => set({ clipboardError: error }),

  isSettingsOpen: false,
  toggleSettings: () => set((s) => ({ isSettingsOpen: !s.isSettingsOpen, isChatOpen: false })),

  isMuted: false,
  setMuted: (muted) => set({ isMuted: muted }),
}))
