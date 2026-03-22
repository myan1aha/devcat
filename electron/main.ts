import { app, BrowserWindow, globalShortcut, ipcMain, Tray, Menu, nativeImage, clipboard, screen } from 'electron'
import path from 'path'
import { ClipboardWatcher } from './clipboard-watcher'
import { OpenClawClient } from './openclaw-client'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let clipboardWatcher: ClipboardWatcher | null = null

const WINDOW_WIDTH = 320
const WINDOW_HEIGHT = 400

function createWindow() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize

  mainWindow = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x: screenWidth - WINDOW_WIDTH - 20,
    y: screenHeight - WINDOW_HEIGHT - 20,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // 开发环境加载 vite dev server，生产环境加载打包文件
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // 鼠标穿透 — 默认开启，渲染进程通过 IPC 控制
  mainWindow.setIgnoreMouseEvents(true, { forward: true })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createTray() {
  // 使用默认图标，实际项目替换为小黑猫 icon
  const iconPath = path.join(__dirname, '../assets/tray-icon.png')
  let trayIcon: nativeImage
  try {
    trayIcon = nativeImage.createFromPath(iconPath).resize({ width: 18, height: 18 })
  } catch {
    // fallback: 创建一个空白小图标
    trayIcon = nativeImage.createEmpty()
  }

  tray = new Tray(trayIcon)
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '🐱 显示 DevCat',
      click: () => mainWindow?.show(),
    },
    { type: 'separator' },
    {
      label: '⚙️ 设置',
      click: () => mainWindow?.webContents.send('open-settings'),
    },
    {
      label: '🔇 静音模式',
      type: 'checkbox',
      checked: false,
      click: (menuItem) => {
        mainWindow?.webContents.send('toggle-mute', menuItem.checked)
      },
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.quit()
      },
    },
  ])

  tray.setToolTip('DevCat - Your Developer Companion')
  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => mainWindow?.show())
}

function registerShortcuts() {
  // 全局快捷键唤醒对话
  globalShortcut.register('CommandOrControl+Shift+Space', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
      mainWindow.webContents.send('toggle-chat')
    }
  })
}

function setupIPC() {
  const openclawClient = new OpenClawClient()

  // 鼠标穿透控制：渲染进程通知主进程
  ipcMain.on('set-ignore-mouse', (_event, ignore: boolean) => {
    mainWindow?.setIgnoreMouseEvents(ignore, { forward: true })
  })

  // 窗口拖拽
  ipcMain.on('window-drag', (_event, { deltaX, deltaY }: { deltaX: number; deltaY: number }) => {
    if (mainWindow) {
      const [x, y] = mainWindow.getPosition()
      mainWindow.setPosition(x + deltaX, y + deltaY)
    }
  })

  // 发送对话到 OpenClaw
  ipcMain.handle('chat', async (_event, message: string, clipboardContext?: string) => {
    try {
      const response = await openclawClient.chat(message, clipboardContext)
      return { success: true, data: response }
    } catch (error: any) {
      return { success: false, error: error.message || 'Unknown error' }
    }
  })

  // 获取/保存设置
  ipcMain.handle('get-settings', async () => {
    return openclawClient.getSettings()
  })

  ipcMain.handle('save-settings', async (_event, settings: any) => {
    openclawClient.saveSettings(settings)
    return { success: true }
  })
}

function startClipboardWatcher() {
  clipboardWatcher = new ClipboardWatcher((type, content) => {
    if (mainWindow && type === 'error_stack') {
      mainWindow.webContents.send('clipboard-error', content)
    }
  })
  clipboardWatcher.start()
}

// ===== App Lifecycle =====

app.whenReady().then(() => {
  createWindow()
  createTray()
  registerShortcuts()
  setupIPC()
  startClipboardWatcher()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow()
  }
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
  clipboardWatcher?.stop()
})
