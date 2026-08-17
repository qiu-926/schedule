/**
 * LocalStorage 工具函数
 *
 * 提供一组类型安全、健壮的浏览器 LocalStorage 读写封装，
 * 统一处理序列化/反序列化、异常兜底和命名空间隔离。
 */

/** LocalStorage 存储键的统一命名空间前缀，避免与其他应用冲突 */
const STORAGE_PREFIX = 'todo-app:';

/** 生成带命名空间的完整存储键 */
export function storageKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`;
}

/**
 * 检查当前环境是否支持 LocalStorage。
 * 某些浏览器隐私模式或受限环境下可能不可用。
 */
export function isStorageAvailable(): boolean {
  try {
    const testKey = '__storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * 读取并解析存储的值。
 *
 * @param key - 存储键（会自动添加命名空间前缀）
 * @param fallback - 当键不存在或解析失败时返回的默认值
 * @returns 解析后的值，或 fallback
 */
export function loadFromStorage<T>(key: string, fallback: T): T {
  if (!isStorageAvailable()) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(storageKey(key));
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`[storage] 读取键 "${key}" 失败:`, error);
    return fallback;
  }
}

/**
 * 将值序列化后写入存储。
 *
 * @param key - 存储键（会自动添加命名空间前缀）
 * @param value - 要存储的值（会被 JSON 序列化）
 * @returns 是否写入成功
 */
export function saveToStorage<T>(key: string, value: T): boolean {
  if (!isStorageAvailable()) {
    console.warn('[storage] LocalStorage 不可用，数据未持久化');
    return false;
  }

  try {
    window.localStorage.setItem(storageKey(key), JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`[storage] 写入键 "${key}" 失败:`, error);
    return false;
  }
}

/**
 * 删除指定键的存储值。
 *
 * @param key - 存储键（会自动添加命名空间前缀）
 */
export function removeFromStorage(key: string): void {
  if (!isStorageAvailable()) {
    return;
  }

  try {
    window.localStorage.removeItem(storageKey(key));
  } catch (error) {
    console.error(`[storage] 删除键 "${key}" 失败:`, error);
  }
}

/**
 * 清空本应用命名空间下的所有存储数据。
 */
export function clearAppStorage(): void {
  if (!isStorageAvailable()) {
    return;
  }

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
  } catch (error) {
    console.error('[storage] 清空命名空间数据失败:', error);
  }
}
