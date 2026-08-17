/**
 * 生成唯一标识符的工具函数
 */

/**
 * 生成一个唯一的 ID。
 * 优先使用浏览器原生 crypto.randomUUID，兼容环境则回退到时间戳 + 随机数。
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  // 回退方案：时间戳 + 随机数
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
