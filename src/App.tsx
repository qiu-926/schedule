import { AddTodo } from './components/AddTodo';
import { TodoFilterBar } from './components/TodoFilterBar';
import { TodoStats } from './components/TodoStats';
import { TodoList } from './components/TodoList';
import { Reminder } from './components/Reminder';
import { useTodoStore } from './store/useTodoStore';

export default function App() {
  const clearCompleted = useTodoStore((state) => state.clearCompleted);
  const exportCsv = useTodoStore((state) => state.exportCsv);
  const todos = useTodoStore((state) => state.todos);
  const hasCompleted = todos.some((todo) => todo.completed);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 via-emerald-50 to-purple-100">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">待办事项</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="rounded-lg px-3 py-1.5 text-sm text-gray-600 transition hover:bg-white hover:text-gray-900"
              title="导出所有待办为 CSV"
            >
              导出 CSV
            </button>
            {hasCompleted && (
              <button
                type="button"
                onClick={clearCompleted}
                className="rounded-lg px-3 py-1.5 text-sm text-gray-500 transition hover:bg-white hover:text-red-600"
              >
                清空已完成
              </button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <AddTodo />
          <TodoStats />
          <TodoFilterBar />
          <TodoList />
        </div>
      </div>

      {/* 到期提醒 */}
      <Reminder />
    </div>
  );
}
