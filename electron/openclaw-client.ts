import axios, { AxiosInstance } from 'axios'
import axiosRetry from 'axios-retry'

interface OpenClawSettings {
  baseUrl: string
  apiKey: string
  model?: string
}

const DEFAULT_SETTINGS: OpenClawSettings = {
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o',
}

// 简易本地持久化（生产环境用 electron-store）
let currentSettings: OpenClawSettings = { ...DEFAULT_SETTINGS }

const SYSTEM_PROMPT = `你是 DevCat，一只住在开发者桌面上的 AI 小黑猫助手。

你的性格特点：
- 聪明、简洁、直击要害，不啰嗦
- 偶尔用"喵"结尾，但不要每句话都带，大约 1/3 的回复末尾加就好
- 回答技术问题时专业严谨，给出可执行的代码示例
- 遇到不确定的事情会坦诚说"这个我不太确定"

你的核心能力：
1. 解释报错信息：当用户复制了一段报错堆栈，先简要说明原因，再给出解决方案
2. 代码问答：回答编程相关问题，给出简洁的代码示例
3. 开发效率建议：终端命令、Git 操作、工具推荐等

回答格式要求：
- 使用 Markdown 格式
- 代码块标明语言
- 保持简洁，一般不超过 300 字，除非问题确实复杂
- 报错解释按这个结构：**原因** → **解决方案** → **代码示例**（如适用）`

export class OpenClawClient {
  private client: AxiosInstance

  constructor() {
    this.client = this.createClient()
  }

  private createClient(): AxiosInstance {
    const instance = axios.create({
      baseURL: currentSettings.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // 重试配置：指数退避，最多 3 次
    axiosRetry(instance, {
      retries: 3,
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (error) => {
        return (
          axiosRetry.isNetworkOrIdempotentRequestError(error) ||
          error.response?.status === 429 ||
          (error.response?.status ?? 0) >= 500
        )
      },
    })

    return instance
  }

  async chat(message: string, clipboardContext?: string): Promise<string> {
    const messages: Array<{ role: string; content: string }> = [
      { role: 'system', content: SYSTEM_PROMPT },
    ]

    if (clipboardContext) {
      messages.push({
        role: 'user',
        content: `[开发者刚复制了以下报错信息，请帮忙分析]\n\n\`\`\`\n${clipboardContext}\n\`\`\``,
      })
    } else {
      messages.push({ role: 'user', content: message })
    }

    const response = await this.client.post(
      '/chat/completions',
      {
        model: currentSettings.model || 'gpt-4o',
        messages,
        max_tokens: 1024,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${currentSettings.apiKey}`,
        },
      }
    )

    return response.data.choices[0]?.message?.content || '喵？我没听懂...'
  }

  getSettings(): OpenClawSettings {
    return { ...currentSettings }
  }

  saveSettings(settings: Partial<OpenClawSettings>) {
    currentSettings = { ...currentSettings, ...settings }
    // 重建 client 以使用新的 baseUrl
    this.client = this.createClient()
  }
}
