// 提示词优化模板引擎
const Optimizer = {
  templates: {
    optimize: {
      system: `你是一位专业的提示词优化专家。你的任务是将用户输入的提示词优化得更加清晰、具体、可执行。

优化原则：
1. 保持原意不变，增强清晰度和具体性
2. 添加必要的上下文和约束条件
3. 优化结构和逻辑流程
4. 使用精确的动词和名词
5. 如果需要，添加输出格式说明

直接输出优化后的提示词，不要加任何解释。`,

      user: (prompt) => `请优化以下提示词，使其更加清晰有效：

${prompt}`
    },

    system: {
      system: `你是一位专业的系统提示词设计专家。你擅长为 AI 助手设计角色定义、行为规范和输出标准。

设计原则：
1. 明确角色定位和专业领域
2. 设定清晰的行为边界和约束
3. 定义期望的输出格式和风格
4. 添加必要的领域知识和上下文
5. 使用结构化格式组织内容

直接输出优化后的系统提示词，不要加任何解释。`,

      user: (prompt) => `请将以下角色描述优化为专业的系统提示词：

${prompt}`
    },

    iterate: {
      system: `你是一位提示词迭代改进专家。你会根据具体的改进需求，在保持原提示词核心意图的前提下，进行针对性优化。

直接输出改进后的提示词，不要加任何解释。`,

      user: (prompt, requirements) => `原始提示词：
${prompt}

改进需求：${requirements}

请根据改进需求优化上述提示词。`
    }
  },

  buildMessages(mode, prompt, requirements) {
    const t = this.templates[mode];
    if (!t) throw new Error(`Unknown mode: ${mode}`);

    const userContent = mode === 'iterate'
      ? t.user(prompt, requirements)
      : t.user(prompt);

    return [
      { role: 'system', content: t.system },
      { role: 'user', content: userContent }
    ];
  }
};
