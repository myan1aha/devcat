import { contextBridge, ipcRenderer } from 'electron'

// 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('devcat', {
  // 鼠标穿透控制
  setIgnoreMouse: (ignore: boolean) => ipcRenderer.send('set-ignore-mouse', ignore),

  // 窗口拖拽
  windowDrag: (deltaX: number, deltaY: number) =>
    ipcRenderer.send('window-drag', { deltaX, deltaY }),

  // 对话
  chat: (message: string, clipboardContext?: string) =>
    ipcRenderer.invoke('chat', message, clipboardContext),

  // 设置
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings: any) => ipcRenderer.invoke('save-settings', settings),

  // 监听主进程事件
  onToggleChat: (callback: () => void) =>
    ipcRenderer.on('toggle-chat', () => callback()),

  onClipboardError: (callback: (content: string) => void) =>
    ipcRenderer.on('clipboard-error', (_event, content) => callback(content)),

  onOpenSettings: (callback: () => void) =>
    ipcRenderer.on('open-settings', () => callback()),

  onToggleMute: (callback: (muted: boolean) => void) =>
    ipcRenderer.on('toggle-mute', (_event, muted) => callback(muted)),
})
