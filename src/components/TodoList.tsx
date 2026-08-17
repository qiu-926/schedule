/**
 * TodoList 组件
 *
 * 展示经过筛选与搜索后的待办事项列表，
 * 并管理当前正在编辑的事项。
 */

import { useState } from 'react';
import { useTodoStore, selectVisibleTodos } from '../store/useTodoStore';
import { Todo } from '../types/todo';
import { TodoItem } from './TodoItem';
import { EditTodo } from './EditTodo';

export function TodoList() {
  const todos = useTodoStore(selectVisibleTodos);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  if (todos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-400">
        暂无待办事项
      </div>
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} onEdit={setEditingTodo} />
        ))}
      </ul>

      {/* 编辑弹窗 */}
      {editingTodo && (
        <EditTodo todo={editingTodo} onClose={() => setEditingTodo(null)} />
      )}
    </>
  );
}
