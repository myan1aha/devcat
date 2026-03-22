// 声明 preload 暴露的全局 API 类型
export interface DevCatAPI {
  setIgnoreMouse: (ignore: boolean) => void
  windowDrag: (deltaX: number, deltaY: number) => void
  chat: (message: string, clipboardContext?: string) => Promise<{ success: boolean; data?: string; error?: string }>
  getSettings: () => Promise<{ baseUrl: string; apiKey: string; model?: string }>
  saveSettings: (settings: any) => Promise<{ success: boolean }>
  onToggleChat: (callback: () => void) => void
  onClipboardError: (callback: (content: string) => void) => void
  onOpenSettings: (callback: () => void) => void
  onToggleMute: (callback: (muted: boolean) => void) => void
}

declare global {
  interface Window {
    devcat: DevCatAPI
  }
}
