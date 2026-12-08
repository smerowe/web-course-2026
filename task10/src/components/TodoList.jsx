import TodoItem from './TodoItem';

function TodoList({ items, onToggle, onDelete }) {
    if (items.length === 0) {
        return <p style={{ color: '#888' }}>Задач нет</p>;
    }

    return (
        <ul style={{ listStyle: 'none', padding: 0 }}>
            {items.map((item) => (
                <TodoItem
                    key={item.id}
                    id={item.id}
                    text={item.text}
                    completed={item.completed}
                    onToggle={onToggle}
                    onDelete={onDelete}
                />
            ))}
        </ul>
    );
}

export default TodoList;