import { useState, useEffect } from 'react';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import Filters from './components/Filters';
import Stats from './components/Stats';
import SortControls from './components/SortControls';

function loadTodos() {
  const saved = localStorage.getItem('todos');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  }
  return [];
}

function getNextId(todos) {
  if (todos.length === 0) return 1;
  return Math.max(...todos.map((t) => t.id)) + 1;
}

function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('default');

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text) => {
    setTodos((prev) => [
      ...prev,
      { id: getNextId(prev), text, completed: false },
    ]);
  };

  const toggleTodo = (id) => {
    setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (sort === 'alpha-asc') return a.text.localeCompare(b.text, 'ru');
    if (sort === 'alpha-desc') return b.text.localeCompare(a.text, 'ru');
    if (sort === 'date-new') return b.id - a.id;
    if (sort === 'date-old') return a.id - b.id;
    return 0;
  });

  const total = todos.length;
  const active = todos.filter((t) => !t.completed).length;
  const completed = todos.filter((t) => t.completed).length;

  return (
      <div style={{ maxWidth: '500px', margin: '40px auto', fontFamily: 'sans-serif' }}>
        <h1>Список задач</h1>
        <TodoForm onAdd={addTodo} />
        <Filters current={filter} onChange={setFilter} />
        <SortControls current={sort} onChange={setSort} />
        <TodoList
            items={sortedTodos}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
        />
        <Stats total={total} active={active} completed={completed} />
      </div>
  );
}

export default App;