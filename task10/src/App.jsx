import { useState } from 'react';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import Filters from './components/Filters';
import Stats from './components/Stats';

let nextId = 1;

function App() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('all');

  const addTodo = (text) => {
    setTodos((prev) => [
      ...prev,
      { id: nextId++, text, completed: false },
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

  const total = todos.length;
  const active = todos.filter((t) => !t.completed).length;
  const completed = todos.filter((t) => t.completed).length;

  return (
      <div style={{ maxWidth: '500px', margin: '40px auto', fontFamily: 'sans-serif' }}>
        <h1>Список задач</h1>
        <TodoForm onAdd={addTodo} />
        <Filters current={filter} onChange={setFilter} />
        <TodoList
            items={filteredTodos}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
        />
        <Stats total={total} active={active} completed={completed} />
      </div>
  );
}

export default App;