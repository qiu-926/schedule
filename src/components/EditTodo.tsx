/**
 * EditTodo 组件
 *
 * 编辑待办事项的模态弹窗，支持修改标题、描述、分类、标签、优先级、截止日期、提醒时间、子任务。
 */

import { useState, type FormEvent } from 'react';
import { Todo, TodoPriority, PRIORITY_LABELS, Subtask } from '../types/todo';
import { useTodoStore } from '../store/useTodoStore';
import { TagInput } from './TagInput';
import { SubtaskInput } from './SubtaskInput';

interface EditTodoProps {
  todo: Todo;
  onClose: () => void;
}

/** 表单字段状态 */
interface FormState {
  title: string;
  description: string;
  category: string;
  tags: string[];
  priority: TodoPriority;
  dueDate: string;
  remindAt: string;
  subtasks: Subtask[];
}

/** 表单验证错误 */
interface FormErrors {
  title?: string;
}

/** 校验表单数据 */
function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};

  if (!form.title.trim()) {
    errors.title = '标题不能为空';
  } else if (form.title.trim().length > 100) {
    errors.title = '标题不能超过 100 个字符';
  }

  return errors;
}

/** 优先级选项 */
const PRIORITY_OPTIONS: TodoPriority[] = ['high', 'medium', 'low'];

export function EditTodo({ todo, onClose }: EditTodoProps) {
  const updateTodo = useTodoStore((state) => state.updateTodo);

  const [form, setForm] = useState<FormState>({
    title: todo.title,
    description: todo.description,
    category: todo.category,
    tags: todo.tags ?? [],
    priority: todo.priority,
    dueDate: todo.dueDate,
    remindAt: todo.remindAt ?? '',
    subtasks: todo.subtasks ?? [],
  });
  const [errors, setErrors] = useState<FormErrors>({});

  /** 更新单个字段 */
  function handleChange<K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'title' && errors.title) {
      setErrors((prev) => ({ ...prev, title: undefined }));
    }
  }

  /** 提交更新 */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    updateTodo(todo.id, {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      tags: form.tags,
      priority: form.priority,
      dueDate: form.dueDate,
      remindAt: form.remindAt || undefined,
      subtasks: form.subtasks,
    });

    onClose();
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          编辑待办事项
        </h2>

        <form onSubmit={handleSubmit}>
          {/* 标题 */}
          <div className="mb-4">
            <label htmlFor="edit-title" className={labelClass}>
              标题 <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-title"
              type="text"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className={`${inputClass} ${errors.title ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">{errors.title}</p>
            )}
          </div>

          {/* 描述 */}
          <div className="mb-4">
            <label htmlFor="edit-description" className={labelClass}>
              描述
            </label>
            <textarea
              id="edit-description"
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* 分类 */}
          <div className="mb-4">
            <label htmlFor="edit-category" className={labelClass}>
              分类
            </label>
            <input
              id="edit-category"
              type="text"
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className={inputClass}
            />
          </div>

          {/* 优先级 + 截止日期 */}
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-priority" className={labelClass}>
                优先级
              </label>
              <select
                id="edit-priority"
                value={form.priority}
                onChange={(e) =>
                  handleChange('priority', e.target.value as TodoPriority)
                }
                className={inputClass}
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {PRIORITY_LABELS[priority]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="edit-dueDate" className={labelClass}>
                截止日期
              </label>
              <input
                id="edit-dueDate"
                type="date"
                value={form.dueDate}
                onChange={(e) => handleChange('dueDate', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* 提醒时间 */}
          <div className="mb-4">
            <label htmlFor="edit-remindAt" className={labelClass}>
              提醒时间
            </label>
            <input
              id="edit-remindAt"
              type="datetime-local"
              value={form.remindAt}
              onChange={(e) => handleChange('remindAt', e.target.value)}
              className={inputClass}
            />
          </div>

          {/* 标签 */}
          <div className="mb-4">
            <label className={labelClass}>标签</label>
            <TagInput tags={form.tags} onChange={(tags) => handleChange('tags', tags)} />
          </div>

          {/* 子任务 */}
          <div className="mb-4">
            <label className={labelClass}>子任务</label>
            <SubtaskInput
              subtasks={form.subtasks}
              onChange={(subtasks) => handleChange('subtasks', subtasks)}
            />
          </div>

          {/* 按钮 */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
