// Popup 逻辑
let currentMode = 'optimize';

document.addEventListener('DOMContentLoaded', async () => {
  const optimizeBtn = document.getElementById('optimizeBtn');
  const inputPrompt = document.getElementById('inputPrompt');
  const resultArea = document.getElementById('resultArea');
  const resultContent = document.getElementById('resultContent');
  const loadingArea = document.getElementById('loadingArea');
  const errorArea = document.getElementById('errorArea');
  const copyBtn = document.getElementById('copyBtn');
  const retryBtn = document.getElementById('retryBtn');
  const modelSelect = document.getElementById('modelSelect');
  const tabBtns = document.querySelectorAll('.tab');
  const iterateOptions = document.getElementById('iterateOptions');
  const iterateRequirements = document.getElementById('iterateRequirements');
  const upgradeLink = document.getElementById('upgradeLink');
  const optionsLink = document.getElementById('optionsLink');

  // 加载配额
  const quota = await Store.checkQuota();
  updateQuotaDisplay(quota);

  // Tab 切换
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;
      iterateOptions.classList.toggle('hidden', currentMode !== 'iterate');
    });
  });

  // 优化按钮
  optimizeBtn.addEventListener('click', async () => {
    const prompt = inputPrompt.value.trim();
    if (!prompt) return showError('请输入提示词');

    const quota = await Store.checkQuota();
    if (!quota.allowed) {
      return showError(`今日免费次数已用完（${quota.max}/天）。<a href="#" id="errorUpgrade">升级 Pro 无限使用</a>`);
    }

    const provider = modelSelect.value;
    const apiKey = await Store.get(`apiKey_${provider}`);
    let customEndpoint, customModel;

    if (provider === 'custom') {
      customEndpoint = await Store.get('customEndpoint');
      customModel = await Store.get('customModel');
      if (!customEndpoint) return showError('请在设置中配置自定义 API 地址');
    }

    if (provider !== 'custom' && !apiKey) {
      return showError(`请先在设置中配置 ${provider.toUpperCase()} API Key`);
    }

    showLoading();
    hideError();
    hideResult();

    try {
      const requirements = currentMode === 'iterate' ? (iterateRequirements.value.trim() || '更清晰、更专业') : '';
      const messages = Optimizer.buildMessages(currentMode, prompt, requirements);
      const result = await API.call(provider, messages, apiKey, customEndpoint, customModel);

      await Store.incrementQuota();
      const newQuota = await Store.checkQuota();
      updateQuotaDisplay(newQuota);

      resultContent.textContent = result;
      showResult();
    } catch (err) {
      showError(`优化失败：${err.message}`);
    } finally {
      hideLoading();
    }
  });

  // 快捷键 Ctrl+Enter 触发优化
  inputPrompt.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      optimizeBtn.click();
    }
  });

  // 复制
  copyBtn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(resultContent.textContent);
    copyBtn.textContent = '✅';
    setTimeout(() => copyBtn.textContent = '📋', 1500);
  });

  // 重试
  retryBtn.addEventListener('click', () => optimizeBtn.click());

  // 导航
  upgradeLink.addEventListener('click', () => showProUpgrade());
  optionsLink.addEventListener('click', () => chrome.runtime.openOptionsPage());
});

function updateQuotaDisplay(quota) {
  document.getElementById('quotaCount').textContent = quota.remaining === Infinity ? '∞' : quota.remaining;
  document.getElementById('quotaMax').textContent = quota.max === Infinity ? '∞' : quota.max;
}

function showResult() { document.getElementById('resultArea').classList.remove('hidden'); }
function hideResult() { document.getElementById('resultArea').classList.add('hidden'); }
function showLoading() { document.getElementById('loadingArea').classList.remove('hidden'); }
function hideLoading() { document.getElementById('loadingArea').classList.add('hidden'); }
function showError(msg) {
  const el = document.getElementById('errorArea');
  el.innerHTML = msg;
  el.classList.remove('hidden');
  // 劫持升级链接
  const upgradeLink = el.querySelector('#errorUpgrade');
  if (upgradeLink) upgradeLink.addEventListener('click', showProUpgrade);
}
function hideError() { document.getElementById('errorArea').classList.add('hidden'); }

function showProUpgrade() {
  const key = prompt('请输入 Pro 许可证密钥（格式：PO-XXXX-XXXX-XXXX）：');
  if (!key) return;
  Store.verifyLicense(key).then(valid => {
    if (valid) {
      alert('升级成功！现在可以无限使用。');
      Store.checkQuota().then(updateQuotaDisplay);
    } else {
      alert('无效的许可证密钥。');
    }
  });
}
