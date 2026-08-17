/**
 * TodoItem 组件
 *
 * 展示单条待办事项，支持：
 * - 切换完成状态
 * - 切换子任务完成状态
 * - 删除
 * - 进入编辑模式
 * 展示标签、子任务、提醒时间、逾期标记。
 */

import { format, isPast, isToday } from 'date-fns';
import { Todo, PRIORITY_LABELS } from '../types/todo';
import { useTodoStore } from '../store/useTodoStore';

/** 优先级对应的样式类 */
const PRIORITY_STYLES: Record<Todo['priority'], string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-green-100 text-green-700',
};

interface TodoItemProps {
  todo: Todo;
  /** 点击编辑时触发，由父组件控制编辑状态 */
  onEdit: (todo: Todo) => void;
}

export function TodoItem({ todo, onEdit }: TodoItemProps) {
  const toggleTodo = useTodoStore((state) => state.toggleTodo);
  const toggleSubtask = useTodoStore((state) => state.toggleSubtask);
  const removeTodo = useTodoStore((state) => state.removeTodo);

  /** 格式化截止日期显示 */
  function formatDueDate(dueDate: string): string {
    const date = new Date(dueDate);
    if (isToday(date)) {
      return `今天 ${format(date, 'HH:mm')}`;
    }
    return format(date, 'yyyy-MM-dd');
  }

  /** 判断是否已逾期（未完成且截止日期已过） */
  function isOverdue(todo: Todo): boolean {
    if (todo.completed || !todo.dueDate) {
      return false;
    }
    return isPast(new Date(todo.dueDate));
  }

  /** 子任务完成进度 */
  const completedSubtasks = todo.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = todo.subtasks.length;

  return (
    <li
      className={`group flex items-start gap-3 rounded-lg border bg-white p-4 shadow-sm transition hover:shadow ${
        todo.completed ? 'border-gray-200 opacity-70' : 'border-gray-200'
      }`}
    >
      {/* 完成状态勾选框 */}
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id)}
        className="mt-1 h-5 w-5 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
      />

      {/* 内容区 */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`truncate text-base font-medium ${
              todo.completed
                ? 'text-gray-400 line-through'
                : 'text-gray-900'
            }`}
          >
            {todo.title}
          </span>
          <span
            className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[todo.priority]}`}
          >
            {PRIORITY_LABELS[todo.priority]}
          </span>
        </div>

        {todo.description && (
          <p className="mt-1 text-sm text-gray-600">{todo.description}</p>
        )}

        {/* 标签 */}
        {todo.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {todo.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* 元信息 */}
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500">
          {todo.category && (
            <span className="rounded bg-gray-100 px-2 py-0.5 text-gray-600">
              {todo.category}
            </span>
          )}
          {todo.dueDate && (
            <span
              className={
                isOverdue(todo) ? 'font-medium text-red-600' : 'text-gray-500'
              }
            >
              截止：{formatDueDate(todo.dueDate)}
              {isOverdue(todo) ? '（已逾期）' : ''}
            </span>
          )}
          {todo.remindAt && (
            <span className="text-gray-400">
              提醒：{format(new Date(todo.remindAt), 'MM-dd HH:mm')}
            </span>
          )}
        </div>

        {/* 子任务 */}
        {totalSubtasks > 0 && (
          <div className="mt-3 border-t border-gray-100 pt-2">
            <div className="mb-1.5 text-xs text-gray-400">
              子任务 {completedSubtasks}/{totalSubtasks}
            </div>
            <ul className="space-y-1">
              {todo.subtasks.map((subtask) => (
                <li key={subtask.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={subtask.completed}
                    onChange={() => toggleSubtask(todo.id, subtask.id)}
                    className="h-3.5 w-3.5 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span
                    className={`text-sm ${
                      subtask.completed
                        ? 'text-gray-400 line-through'
                        : 'text-gray-700'
                    }`}
                  >
                    {subtask.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 操作按钮 */}
      <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100">
        <button
          type="button"
          onClick={() => onEdit(todo)}
          className="rounded-md px-2 py-1 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          title="编辑"
        >
          编辑
        </button>
        <button
          type="button"
          onClick={() => removeTodo(todo.id)}
          className="rounded-md px-2 py-1 text-sm text-red-500 transition hover:bg-red-50 hover:text-red-700"
          title="删除"
        >
          删除
        </button>
      </div>
    </li>
  );
}
