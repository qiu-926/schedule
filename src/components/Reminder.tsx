/**
 * Reminder 组件
 *
 * 到期提醒功能：
 * - 定期检查是否有「未完成、设置了提醒时间、且提醒时间已到」的待办
 * - 弹出提醒通知，用户可关闭或标记为已读
 * 提醒使用浏览器通知（若授权）+ 页面内横幅两种方式。
 */

import { useEffect, useRef, useState } from 'react';
import { Todo } from '../types/todo';
import { useTodoStore } from '../store/useTodoStore';

/** 检查间隔（毫秒） */
const CHECK_INTERVAL = 30_000;

/** 已提醒过的待办 id 集合，避免重复提醒 */
const REMINDED_KEYS = 'todo-app:reminded';

/** 从 LocalStorage 读取已提醒的 id 列表 */
function loadRemindedIds(): string[] {
  try {
    const raw = localStorage.getItem(REMINDED_KEYS);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

/** 保存已提醒的 id 列表 */
function saveRemindedIds(ids: string[]): void {
  try {
    localStorage.setItem(REMINDED_KEYS, JSON.stringify(ids));
  } catch {
    // 忽略写入失败
  }
}

export function Reminder() {
  const todos = useTodoStore((state) => state.todos);
  const [activeReminder, setActiveReminder] = useState<Todo | null>(null);

  /** 已提醒 id 集合（用 ref 避免闭包过期） */
  const remindedRef = useRef<Set<string>>(new Set(loadRemindedIds()));

  useEffect(() => {
    function checkReminders() {
      const now = Date.now();
      const due = todos.filter((todo) => {
        if (todo.completed || !todo.remindAt) {
          return false;
        }
        if (remindedRef.current.has(todo.id)) {
          return false;
        }
        return new Date(todo.remindAt).getTime() <= now;
      });

      if (due.length > 0) {
        // 取最近的一条提醒
        const next = due.sort(
          (a, b) =>
            new Date(a.remindAt!).getTime() - new Date(b.remindAt!).getTime(),
        )[0];

        // 标记为已提醒
        remindedRef.current.add(next.id);
        saveRemindedIds(Array.from(remindedRef.current));

        setActiveReminder(next);

        // 尝试浏览器通知
        if (typeof Notification !== 'undefined') {
          if (Notification.permission === 'granted') {
            new Notification('待办提醒', {
              body: next.title,
            });
          }
        }
      }
    }

    // 请求通知权限（用户触发一次即可）
    if (
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission().catch(() => {
        // 忽略
      });
    }

    checkReminders();
    const timer = setInterval(checkReminders, CHECK_INTERVAL);

    return () => clearInterval(timer);
  }, [todos]);

  /** 关闭提醒 */
  function handleClose() {
    setActiveReminder(null);
  }

  if (!activeReminder) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">⏰</span>
          <h3 className="text-sm font-semibold text-amber-800">待办提醒</h3>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="text-amber-400 transition hover:text-amber-700"
          aria-label="关闭提醒"
        >
          ×
        </button>
      </div>
      <p className="mt-2 text-sm text-amber-900">{activeReminder.title}</p>
      {activeReminder.dueDate && (
        <p className="mt-1 text-xs text-amber-600">
          截止日期：{activeReminder.dueDate}
        </p>
      )}
      <button
        type="button"
        onClick={handleClose}
        className="mt-3 w-full rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-amber-600"
      >
        知道了
      </button>
    </div>
  );
}
