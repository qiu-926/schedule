/**
 * TagInput 组件
 *
 * 可复用的标签输入组件，支持添加多个标签、删除标签。
 */

import { useState } from 'react';

interface TagInputProps {
  /** 当前标签列表 */
  tags: string[];
  /** 标签变化时回调 */
  onChange: (tags: string[]) => void;
}

export function TagInput({ tags, onChange }: TagInputProps) {
  const [input, setInput] = useState('');

  /** 添加标签 */
  function handleAdd() {
    const value = input.trim();
    if (value === '') {
      return;
    }
    // 去重
    if (tags.includes(value)) {
      setInput('');
      return;
    }
    onChange([...tags, value]);
    setInput('');
  }

  /** 按下回车添加标签 */
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAdd();
    }
  }

  /** 删除标签 */
  function handleRemove(tag: string) {
    onChange(tags.filter((t) => t !== tag));
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700"
          >
            {tag}
            <button
              type="button"
              onClick={() => handleRemove(tag)}
              className="text-purple-400 transition hover:text-purple-700"
              aria-label={`删除标签 ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleAdd}
        placeholder="输入标签后按回车（可选，可多个）"
        className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      />
    </div>
  );
}
