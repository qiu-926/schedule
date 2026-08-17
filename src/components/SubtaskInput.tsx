/**
 * SubtaskInput 组件
 *
 * 可复用的子任务输入组件，支持添加、删除、切换完成状态。
 */

import { useState } from 'react';
import { Subtask } from '../types/todo';
import { createSubtask } from '../store/useTodoStore';

interface SubtaskInputProps {
  /** 当前子任务列表 */
  subtasks: Subtask[];
  /** 子任务变化时回调 */
  onChange: (subtasks: Subtask[]) => void;
}

export function SubtaskInput({ subtasks, onChange }: SubtaskInputProps) {
  const [input, setInput] = useState('');

  /** 添加子任务 */
  function handleAdd() {
    const value = input.trim();
    if (value === '') {
      return;
    }
    onChange([...subtasks, createSubtask(value)]);
    setInput('');
  }

  /** 按下回车添加子任务 */
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  }

  /** 删除子任务 */
  function handleRemove(id: string) {
    onChange(subtasks.filter((s) => s.id !== id));
  }

  /** 切换子任务完成状态 */
  function handleToggle(id: string) {
    onChange(
      subtasks.map((s) =>
        s.id === id ? { ...s, completed: !s.completed } : s,
      ),
    );
  }

  return (
    <div>
      {/* 子任务列表 */}
      {subtasks.length > 0 && (
        <ul className="mb-2 space-y-1.5">
          {subtasks.map((subtask) => (
            <li
              key={subtask.id}
              className="flex items-center gap-2 rounded-md bg-gray-50 px-2 py-1.5"
            >
              <input
                type="checkbox"
                checked={subtask.completed}
                onChange={() => handleToggle(subtask.id)}
                className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span
                className={`flex-1 text-sm ${
                  subtask.completed
                    ? 'text-gray-400 line-through'
                    : 'text-gray-800'
                }`}
              >
                {subtask.title}
              </span>
              <button
                type="button"
                onClick={() => handleRemove(subtask.id)}
                className="text-gray-400 transition hover:text-red-600"
                aria-label={`删除子任务 ${subtask.title}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleAdd}
        placeholder="输入子任务后按回车（可选）"
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      />
    </div>
  );
}
