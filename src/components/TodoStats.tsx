/**
 * TodoStats 组件
 *
 * 展示待办事项的统计信息：
 * - 总数
 * - 待办数量
 * - 已完成数量
 * - 完成率（进度条 + 百分比）
 */

import { useTodoStore } from '../store/useTodoStore';

export function TodoStats() {
  const todos = useTodoStore((state) => state.todos);

  const total = todos.length;
  const completedCount = todos.filter((todo) => todo.completed).length;
  const activeCount = total - completedCount;
  const completionRate = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-gray-900">统计</h2>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-lg bg-gray-50 p-3">
          <div className="text-2xl font-bold text-gray-900">{total}</div>
          <div className="mt-1 text-xs text-gray-500">总数</div>
        </div>
        <div className="rounded-lg bg-blue-50 p-3">
          <div className="text-2xl font-bold text-blue-600">{activeCount}</div>
          <div className="mt-1 text-xs text-gray-500">待办</div>
        </div>
        <div className="rounded-lg bg-green-50 p-3">
          <div className="text-2xl font-bold text-green-600">{completedCount}</div>
          <div className="mt-1 text-xs text-gray-500">已完成</div>
        </div>
      </div>

      {/* 完成率进度条 */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-xs text-gray-600">
          <span>完成率</span>
          <span className="font-medium">{completionRate}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-green-500 transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>
    </div>
  );
}
