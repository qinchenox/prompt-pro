// Chrome Storage 封装
const Store = {
  async get(key) {
    const result = await chrome.storage.local.get(key);
    return result[key];
  },

  async set(key, value) {
    await chrome.storage.local.set({ [key]: value });
  },

  async getMultiple(keys) {
    return await chrome.storage.local.get(keys);
  },

  // 每日配额管理
  async checkQuota() {
    const today = new Date().toDateString();
    const data = await this.getMultiple(['quotaDate', 'quotaUsed', 'quotaMax', 'proLicense']);

    if (data.proLicense) return { allowed: true, remaining: Infinity, max: Infinity };

    const max = data.quotaMax || 5;
    if (data.quotaDate !== today) {
      await this.set('quotaDate', today);
      await this.set('quotaUsed', 0);
      return { allowed: true, remaining: max, max };
    }

    const used = data.quotaUsed || 0;
    return { allowed: used < max, remaining: max - used, max };
  },

  async incrementQuota() {
    const today = new Date().toDateString();
    const data = await this.getMultiple(['quotaDate', 'quotaUsed', 'quotaMax']);

    const used = (data.quotaDate === today ? (data.quotaUsed || 0) : 0) + 1;
    await this.set('quotaDate', today);
    await this.set('quotaUsed', used);
    return used;
  },

  // Pro 许可证
  async verifyLicense(key) {
    // 本地离线验证 + 可选远程校验
    if (!key || key.length < 8) return false;
    // 简单校验：Pro 许可证格式 PO-XXXX-XXXX-XXXX
    if (/^PO-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key)) {
      await this.set('proLicense', key);
      return true;
    }
    return false;
  }
};
