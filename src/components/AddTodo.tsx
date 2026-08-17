/**
 * AddTodo 组件
 *
 * 用于添加新的待办事项，包含表单输入与验证：
 * - 标题（必填）
 * - 描述（可选）
 * - 截止日期（可选）
 * - 提醒时间（可选）
 * - 优先级（默认「中」）
 * - 分类（可选）
 * - 标签（可选，多个）
 * - 子任务（可选，多个）
 */

import { useState, type FormEvent } from 'react';
import { TodoPriority, CreateTodoInput, PRIORITY_LABELS, Subtask } from '../types/todo';
import { useTodoStore } from '../store/useTodoStore';
import { TagInput } from './TagInput';
import { SubtaskInput } from './SubtaskInput';

/** 表单字段的初始值 */
const INITIAL_FORM: FormState = {
  title: '',
  description: '',
  dueDate: '',
  remindAt: '',
  priority: 'medium',
  category: '',
  tags: [],
  subtasks: [],
};

interface FormState {
  title: string;
  description: string;
  dueDate: string;
  remindAt: string;
  priority: TodoPriority;
  category: string;
  tags: string[];
  subtasks: Subtask[];
}

/** 表单验证错误信息 */
interface FormErrors {
  title?: string;
}

/** 校验表单数据，返回错误信息对象 */
function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};

  if (!form.title.trim()) {
    errors.title = '标题不能为空';
  } else if (form.title.trim().length > 100) {
    errors.title = '标题不能超过 100 个字符';
  }

  return errors;
}

/** 已支持选择的优先级列表 */
const PRIORITY_OPTIONS: TodoPriority[] = ['high', 'medium', 'low'];

export function AddTodo() {
  const addTodo = useTodoStore((state) => state.addTodo);

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  /** 更新单个表单字段 */
  function handleChange<K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
    // 修改时清除对应字段的错误提示
    if (field === 'title' && errors.title) {
      setErrors((prev) => ({ ...prev, title: undefined }));
    }
  }

  /** 提交表单 */
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const input: CreateTodoInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate,
      remindAt: form.remindAt || undefined,
      priority: form.priority,
      category: form.category.trim(),
      tags: form.tags,
      subtasks: form.subtasks,
    };

    addTodo(input);

    // 重置表单
    setForm(INITIAL_FORM);
    setErrors({});
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-gray-900">添加待办事项</h2>

      {/* 标题 */}
      <div className="mb-4">
        <label htmlFor="todo-title" className={labelClass}>
          标题 <span className="text-red-500">*</span>
        </label>
        <input
          id="todo-title"
          type="text"
          value={form.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="请输入待办事项标题"
          className={`${inputClass} ${errors.title ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-500">{errors.title}</p>
        )}
      </div>

      {/* 描述 */}
      <div className="mb-4">
        <label htmlFor="todo-description" className={labelClass}>
          描述
        </label>
        <textarea
          id="todo-description"
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="补充详细描述（可选）"
          rows={3}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* 截止日期 + 优先级 */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="todo-dueDate" className={labelClass}>
            截止日期
          </label>
          <input
            id="todo-dueDate"
            type="date"
            value={form.dueDate}
            onChange={(e) => handleChange('dueDate', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="todo-priority" className={labelClass}>
            优先级
          </label>
          <select
            id="todo-priority"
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
      </div>

      {/* 提醒时间 + 分类 */}
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="todo-remindAt" className={labelClass}>
            提醒时间
          </label>
          <input
            id="todo-remindAt"
            type="datetime-local"
            value={form.remindAt}
            onChange={(e) => handleChange('remindAt', e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="todo-category" className={labelClass}>
            分类
          </label>
          <input
            id="todo-category"
            type="text"
            value={form.category}
            onChange={(e) => handleChange('category', e.target.value)}
            placeholder="例如：工作、生活、学习（可选）"
            className={inputClass}
          />
        </div>
      </div>

      {/* 标签 */}
      <div className="mb-4">
        <label className={labelClass}>标签</label>
        <TagInput tags={form.tags} onChange={(tags) => handleChange('tags', tags)} />
      </div>

      {/* 子任务 */}
      <div className="mb-5">
        <label className={labelClass}>子任务</label>
        <SubtaskInput
          subtasks={form.subtasks}
          onChange={(subtasks) => handleChange('subtasks', subtasks)}
        />
      </div>

      {/* 提交按钮 */}
      <button
        type="submit"
        className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
      >
        添加
      </button>
    </form>
  );
}
