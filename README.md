# 提示词优化器 Pro

> Chrome 扩展 · AI 提示词一键优化 · 免费版每日 5 次 · Pro 版无限使用

## 功能

- ✅ 一键优化提示词（更清晰、更具体、更有效）
- ✅ 系统提示词设计模式（AI 角色定义优化）
- ✅ 迭代改进模式（基于反馈持续优化）
- ✅ 多模型支持：DeepSeek / OpenAI / Claude / Gemini / SiliconFlow
- ✅ 自定义 API 兼容（Ollama / vLLM / LM Studio 等）
- ✅ 快捷键 Ctrl+Enter 快速优化
- ✅ 离线许可证验证
- ✅ 密钥仅本地存储，不上传任何服务器

## 安装

### Chrome Web Store（推荐）
> 审核通过后在此处提供链接

### 手动安装
1. 下载 `prompt-pro.zip` 并解压
2. 打开 Chrome → `chrome://extensions`
3. 开启「开发者模式」
4. 点击「加载已解压的扩展程序」→ 选择解压目录

## 收费模式

| 版本 | 价格 | 说明 |
|------|------|------|
| 免费版 | ¥0 | 每日 5 次优化 |
| Pro 版 | ¥29（买断） | 无限次数 + 优先支持 |

## API 密钥配置

1. 右键扩展图标 → 选项
2. 填入对应模型的 API Key
3. 推荐 **DeepSeek**（¥1/百万 token，性价比最高）
4. 或 **SiliconFlow**（新用户有免费额度）

## 技术栈

- Manifest V3
- Service Worker（后台 API 调用）
- chrome.storage.local（本地密钥存储）
- 多提供商 API 适配层

## 自行开发

```bash
git clone https://github.com/qinchenox/prompt-pro.git
# Chrome → chrome://extensions → 加载已解压 → 选择目录
```

## 许可证

MIT · 自由使用与修改
