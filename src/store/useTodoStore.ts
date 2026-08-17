/**
 * Todo 全局状态管理（Zustand）
 *
 * 提供 Todo 列表的全局状态与操作，包括：
 * - 添加、删除、更新、切换完成状态
 * - 子任务切换
 * - 多条件筛选：状态 + 分类 + 优先级（可同时生效）
 * - 模糊搜索：在标题、描述、标签中匹配关键词
 * - CSV 导出
 * - 与 LocalStorage 的自动持久化
 */

import { create } from 'zustand';
import {
  Todo,
  Subtask,
  TodoFilter,
  TodoPriority,
  CreateTodoInput,
  UpdateTodoInput,
} from '../types/todo';
import { generateId, loadFromStorage, saveToStorage, toCsv, downloadCsv } from '../utils';

/** LocalStorage 中存储 Todo 列表的键 */
const STORAGE_KEY = 'todos';

/** 兼容旧数据：为缺失的字段补默认值 */
function normalizeTodo(todo: Todo): Todo {
  return {
    ...todo,
    tags: todo.tags ?? [],
    subtasks: todo.subtasks ?? [],
  };
}

/** 从 LocalStorage 读取初始数据 */
function loadInitialTodos(): Todo[] {
  const todos = loadFromStorage<Todo[]>(STORAGE_KEY, []);
  return todos.map(normalizeTodo);
}

/** 将 Todo 列表持久化到 LocalStorage */
function persistTodos(todos: Todo[]): void {
  saveToStorage(STORAGE_KEY, todos);
}

/** Todo Store 的状态与操作 */
interface TodoState {
  /** 所有待办事项 */
  todos: Todo[];
  /** 状态筛选条件 */
  filter: TodoFilter;
  /** 分类筛选条件（null 表示不按分类筛选） */
  categoryFilter: string | null;
  /** 优先级筛选条件（null 表示不按优先级筛选） */
  priorityFilter: TodoPriority | null;
  /** 搜索关键词（空字符串表示不搜索） */
  searchQuery: string;

  /** 添加待办事项 */
  addTodo: (input: CreateTodoInput) => void;
  /** 删除待办事项 */
  removeTodo: (id: string) => void;
  /** 更新待办事项 */
  updateTodo: (id: string, input: UpdateTodoInput) => void;
  /** 切换完成状态 */
  toggleTodo: (id: string) => void;
  /** 切换子任务完成状态 */
  toggleSubtask: (todoId: string, subtaskId: string) => void;
  /** 设置状态筛选条件 */
  setFilter: (filter: TodoFilter) => void;
  /** 设置分类筛选条件 */
  setCategoryFilter: (category: string | null) => void;
  /** 设置优先级筛选条件 */
  setPriorityFilter: (priority: TodoPriority | null) => void;
  /** 设置搜索关键词 */
  setSearchQuery: (query: string) => void;
  /** 清空已完成事项 */
  clearCompleted: () => void;
  /** 获取所有分类列表 */
  getCategories: () => string[];
  /** 导出所有待办为 CSV 文件 */
  exportCsv: () => void;
}

/** 计算创建 Todo 时的完整字段 */
function buildTodo(input: CreateTodoInput): Todo {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    title: input.title,
    description: input.description,
    category: input.category,
    tags: input.tags,
    priority: input.priority,
    dueDate: input.dueDate,
    remindAt: input.remindAt,
    subtasks: input.subtasks,
    completed: false,
    createdAt: now,
  };
}

/** 生成子任务 */
export function createSubtask(title: string): Subtask {
  return {
    id: generateId(),
    title,
    completed: false,
  };
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: loadInitialTodos(),
  filter: 'all',
  categoryFilter: null,
  priorityFilter: null,
  searchQuery: '',

  addTodo: (input) => {
    const todo = buildTodo(input);
    set((state) => {
      const todos = [...state.todos, todo];
      persistTodos(todos);
      return { todos };
    });
  },

  removeTodo: (id) => {
    set((state) => {
      const todos = state.todos.filter((todo) => todo.id !== id);
      persistTodos(todos);
      return { todos };
    });
  },

  updateTodo: (id, input) => {
    set((state) => {
      const todos = state.todos.map((todo) =>
        todo.id === id ? { ...todo, ...input } : todo,
      );
      persistTodos(todos);
      return { todos };
    });
  },

  toggleTodo: (id) => {
    set((state) => {
      const todos = state.todos.map((todo) => {
        if (todo.id !== id) {
          return todo;
        }
        const completed = !todo.completed;
        return {
          ...todo,
          completed,
          completedAt: completed ? new Date().toISOString() : undefined,
        };
      });
      persistTodos(todos);
      return { todos };
    });
  },

  toggleSubtask: (todoId, subtaskId) => {
    set((state) => {
      const todos = state.todos.map((todo) => {
        if (todo.id !== todoId) {
          return todo;
        }
        const subtasks = todo.subtasks.map((subtask) =>
          subtask.id === subtaskId
            ? { ...subtask, completed: !subtask.completed }
            : subtask,
        );
        return { ...todo, subtasks };
      });
      persistTodos(todos);
      return { todos };
    });
  },

  setFilter: (filter) => set({ filter }),

  setCategoryFilter: (category) => set({ categoryFilter: category }),

  setPriorityFilter: (priority) => set({ priorityFilter: priority }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  clearCompleted: () => {
    set((state) => {
      const todos = state.todos.filter((todo) => !todo.completed);
      persistTodos(todos);
      return { todos };
    });
  },

  getCategories: () => {
    const { todos } = get();
    const categories = todos
      .map((todo) => todo.category)
      .filter((category): category is string => Boolean(category))
      .filter((category, index, arr) => arr.indexOf(category) === index);
    return categories.sort();
  },

  exportCsv: () => {
    const { todos } = get();

    const header = [
      '标题',
      '描述',
      '分类',
      '标签',
      '优先级',
      '截止日期',
      '提醒时间',
      '子任务',
      '状态',
      '创建时间',
      '完成时间',
    ];

    const priorityLabel: Record<TodoPriority, string> = {
      high: '高',
      medium: '中',
      low: '低',
    };

    const rows = todos.map((todo) => [
      todo.title,
      todo.description,
      todo.category,
      todo.tags.join('|'),
      priorityLabel[todo.priority],
      todo.dueDate,
      todo.remindAt ?? '',
      todo.subtasks.map((s) => `${s.title}(${s.completed ? '完成' : '未完成'})`).join('|'),
      todo.completed ? '已完成' : '未完成',
      todo.createdAt,
      todo.completedAt ?? '',
    ]);

    const csv = toCsv([header, ...rows]);
    downloadCsv(`todos-${new Date().toISOString().slice(0, 10)}`, csv);
  },
}));

/** 按优先级排序的辅助函数（高 -> 中 -> 低） */
export function sortTodosByPriority(todos: Todo[]): Todo[] {
  const weight: Record<TodoPriority, number> = { high: 3, medium: 2, low: 1 };
  return [...todos].sort((a, b) => weight[b.priority] - weight[a.priority]);
}

/**
 * 根据当前筛选条件与搜索关键词获取可见的 Todo 列表（selector）。
 *
 * 筛选逻辑：
 * - 状态筛选：all / active / completed
 * - 分类筛选：精确匹配 category
 * - 优先级筛选：精确匹配 priority
 * - 搜索：在标题、描述、标签中做大小写不敏感的模糊匹配
 * 以上条件可同时生效（AND 关系）。
 */
export function selectVisibleTodos(state: TodoState): Todo[] {
  const { todos, filter, categoryFilter, priorityFilter, searchQuery } = state;

  const keyword = searchQuery.trim().toLowerCase();

  const visible = todos.filter((todo) => {
    // 状态筛选
    if (filter === 'active' && todo.completed) {
      return false;
    }
    if (filter === 'completed' && !todo.completed) {
      return false;
    }

    // 分类筛选
    if (categoryFilter !== null && todo.category !== categoryFilter) {
      return false;
    }

    // 优先级筛选
    if (priorityFilter !== null && todo.priority !== priorityFilter) {
      return false;
    }

    // 模糊搜索：匹配标题、描述或标签
    if (keyword !== '') {
      const titleMatch = todo.title.toLowerCase().includes(keyword);
      const descriptionMatch = todo.description.toLowerCase().includes(keyword);
      const tagMatch = todo.tags.some((tag) =>
        tag.toLowerCase().includes(keyword),
      );
      if (!titleMatch && !descriptionMatch && !tagMatch) {
        return false;
      }
    }

    return true;
  });

  return sortTodosByPriority(visible);
}
