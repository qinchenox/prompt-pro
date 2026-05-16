// API 调用层 - Service Worker
const API = {
  endpoints: {
    openai: 'https://api.openai.com/v1/chat/completions',
    deepseek: 'https://api.deepseek.com/v1/chat/completions',
    siliconflow: 'https://api.siliconflow.cn/v1/chat/completions',
    gemini: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
    anthropic: 'https://api.anthropic.com/v1/messages',
    custom: ''
  },

  defaultModels: {
    openai: 'gpt-3.5-turbo',
    deepseek: 'deepseek-chat',
    siliconflow: 'Qwen/Qwen2.5-7B-Instruct',
    gemini: 'gemini-pro',
    anthropic: 'claude-3-haiku-20240307',
    custom: ''
  },

  async call(provider, messages, apiKey, customEndpoint, customModel) {
    if (provider === 'custom') {
      return this._callOpenAICompatible(customEndpoint, messages, apiKey, customModel);
    }

    switch (provider) {
      case 'openai':
      case 'deepseek':
      case 'siliconflow':
        return this._callOpenAICompatible(this.endpoints[provider], messages, apiKey, this.defaultModels[provider]);
      case 'gemini':
        return this._callGemini(messages, apiKey);
      case 'anthropic':
        return this._callAnthropic(messages, apiKey);
      default:
        throw new Error('Unsupported provider');
    }
  },

  async _callOpenAICompatible(endpoint, messages, apiKey, model) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 2048 })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `API error: ${res.status}`);
    }

    const data = await res.json();
    return data.choices[0].message.content;
  },

  async _callGemini(messages, apiKey) {
    const systemMsg = messages.find(m => m.role === 'system');
    const userMsg = messages.find(m => m.role === 'user');
    const prompt = systemMsg ? `${systemMsg.content}\n\n${userMsg.content}` : userMsg.content;

    const res = await fetch(`${this.endpoints.gemini}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
      })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Gemini error: ${res.status}`);
    }

    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  },

  async _callAnthropic(messages, apiKey) {
    const systemMsg = messages.find(m => m.role === 'system');
    const userMsgs = messages.filter(m => m.role === 'user');

    const res = await fetch(this.endpoints.anthropic, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: this.defaultModels.anthropic,
        system: systemMsg?.content || '',
        messages: userMsgs.map(m => ({ role: 'user', content: m.content })),
        max_tokens: 2048
      })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Claude error: ${res.status}`);
    }

    const data = await res.json();
    return data.content[0].text;
  }
};
