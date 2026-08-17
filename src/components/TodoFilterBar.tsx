/**
 * TodoFilterBar 组件
 *
 * 提供筛选与搜索控件：
 * - 状态筛选（全部 / 进行中 / 已完成）
 * - 分类筛选（动态从现有数据提取）
 * - 优先级筛选（高 / 中 / 低）
 * - 关键词模糊搜索
 * 各条件可同时生效。
 */

import { useMemo } from 'react';
import { TodoFilter, TodoPriority, PRIORITY_LABELS } from '../types/todo';
import { useTodoStore } from '../store/useTodoStore';

/** 状态筛选选项 */
const FILTER_OPTIONS: { value: TodoFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '进行中' },
  { value: 'completed', label: '已完成' },
];

/** 优先级筛选选项 */
const PRIORITY_OPTIONS: { value: TodoPriority; label: string }[] = [
  { value: 'high', label: PRIORITY_LABELS.high },
  { value: 'medium', label: PRIORITY_LABELS.medium },
  { value: 'low', label: PRIORITY_LABELS.low },
];

export function TodoFilterBar() {
  const todos = useTodoStore((state) => state.todos);
  const filter = useTodoStore((state) => state.filter);
  const categoryFilter = useTodoStore((state) => state.categoryFilter);
  const priorityFilter = useTodoStore((state) => state.priorityFilter);
  const searchQuery = useTodoStore((state) => state.searchQuery);

  const setFilter = useTodoStore((state) => state.setFilter);
  const setCategoryFilter = useTodoStore((state) => state.setCategoryFilter);
  const setPriorityFilter = useTodoStore((state) => state.setPriorityFilter);
  const setSearchQuery = useTodoStore((state) => state.setSearchQuery);

  /** 从现有数据中提取去重的分类列表 */
  const categories = useMemo(() => {
    const set = new Set<string>();
    todos.forEach((todo) => {
      if (todo.category) {
        set.add(todo.category);
      }
    });
    return Array.from(set).sort();
  }, [todos]);

  const selectClass =
    'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30';

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      {/* 搜索框 */}
      <div className="mb-3">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索标题或描述..."
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>

      {/* 筛选控件 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* 状态筛选 */}
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">
            状态
          </label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as TodoFilter)}
            className={`${selectClass} w-full`}
          >
            {FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* 分类筛选 */}
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">
            分类
          </label>
          <select
            value={categoryFilter ?? ''}
            onChange={(e) =>
              setCategoryFilter(e.target.value === '' ? null : e.target.value)
            }
            className={`${selectClass} w-full`}
          >
            <option value="">全部分类</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* 优先级筛选 */}
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">
            优先级
          </label>
          <select
            value={priorityFilter ?? ''}
            onChange={(e) =>
              setPriorityFilter(
                e.target.value === '' ? null : (e.target.value as TodoPriority),
              )
            }
            className={`${selectClass} w-full`}
          >
            <option value="">全部优先级</option>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
