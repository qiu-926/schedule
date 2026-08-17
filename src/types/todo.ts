/**
 * Todo 数据模型定义
 *
 * 定义了 Todo 应用的核心数据类型：
 * - TodoPriority: 待办事项的优先级
 * - Subtask: 子任务
 * - Todo: 待办事项的数据结构
 * - TodoFilter: 列表筛选条件
 */

/** 待办事项的优先级 */
export type TodoPriority = 'low' | 'medium' | 'high';

/** 子任务 */
export interface Subtask {
  /** 唯一标识符 */
  id: string;
  /** 标题 */
  title: string;
  /** 是否已完成 */
  completed: boolean;
}

/** 待办事项数据模型 */
export interface Todo {
  /** 唯一标识符 */
  id: string;
  /** 标题 */
  title: string;
  /** 详细描述 */
  description: string;
  /** 分类 */
  category: string;
  /** 标签列表 */
  tags: string[];
  /** 优先级 */
  priority: TodoPriority;
  /** 截止日期（ISO 8601 字符串） */
  dueDate: string;
  /** 提醒时间（ISO 8601 字符串，可选） */
  remindAt?: string;
  /** 子任务列表 */
  subtasks: Subtask[];
  /** 是否已完成 */
  completed: boolean;
  /** 创建时间（ISO 8601 字符串） */
  createdAt: string;
  /** 完成时间（ISO 8601 字符串，可选） */
  completedAt?: string;
}

/** 列表筛选条件 */
export type TodoFilter = 'all' | 'active' | 'completed';

/** 创建 Todo 所需的输入数据（不含自动生成的字段） */
export type CreateTodoInput = Pick<
  Todo,
  'title' | 'description' | 'category' | 'tags' | 'priority' | 'dueDate' | 'remindAt' | 'subtasks'
>;

/** 更新 Todo 时可修改的字段 */
export type UpdateTodoInput = Partial<
  Pick<
    Todo,
    | 'title'
    | 'description'
    | 'category'
    | 'tags'
    | 'completed'
    | 'priority'
    | 'dueDate'
    | 'remindAt'
    | 'subtasks'
  >
>;

/** 优先级显示配置 */
export const PRIORITY_LABELS: Record<TodoPriority, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

/** 优先级排序权重（用于列表排序） */
export const PRIORITY_WEIGHT: Record<TodoPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};
