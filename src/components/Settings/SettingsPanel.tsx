import { useState, useEffect } from 'react'
import { useCatStore } from '../../store/catStore'

export function SettingsPanel() {
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1')
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState('gpt-4o')
  const [saved, setSaved] = useState(false)
  const toggleSettings = useCatStore((s) => s.toggleSettings)

  useEffect(() => {
    window.devcat?.getSettings().then((settings) => {
      if (settings.baseUrl) setBaseUrl(settings.baseUrl)
      if (settings.apiKey) setApiKey(settings.apiKey)
      if (settings.model) setModel(settings.model)
    })
  }, [])

  const handleSave = async () => {
    await window.devcat.saveSettings({ baseUrl, apiKey, model })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="bubble settings-panel">
      <div className="bubble-header">
        <span className="bubble-icon">⚙️</span>
        <span>设置</span>
        <button className="bubble-close" onClick={toggleSettings}>×</button>
      </div>

      <div className="settings-form">
        <label>
          <span>API Base URL</span>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://api.openai.com/v1"
          />
        </label>

        <label>
          <span>API Key</span>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
          />
        </label>

        <label>
          <span>Model</span>
          <select value={model} onChange={(e) => setModel(e.target.value)}>
            <option value="gpt-4o">gpt-4o</option>
            <option value="gpt-4o-mini">gpt-4o-mini</option>
            <option value="gpt-4-turbo">gpt-4-turbo</option>
            <option value="gpt-3.5-turbo">gpt-3.5-turbo</option>
          </select>
        </label>

        <div className="settings-hint">
          💡 如果你使用 OpenClaw 或其他兼容 API，修改 Base URL 即可
        </div>

        <button className="btn btn-primary btn-full" onClick={handleSave}>
          {saved ? '✓ 已保存' : '保存设置'}
        </button>
      </div>
    </div>
  )
}
