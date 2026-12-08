function TodoItem({ id, text, completed, onToggle, onDelete }) {
    return (
        <li style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px',
            borderBottom: '1px solid #eee'
        }}>
            <input
                type="checkbox"
                checked={completed}
                onChange={() => onToggle(id)}
            />
            <span style={{
                textDecoration: completed ? 'line-through' : 'none',
                color: completed ? '#888' : '#000'
            }}>
        {text}
      </span>
            <button onClick={() => onDelete(id)} style={{ marginLeft: 'auto' }}>
                Удалить
            </button>
        </li>
    );
}

export default TodoItem;