import { useState } from 'react';

function TodoForm({ onAdd }) {
    const [text, setText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = text.trim();
        if (trimmed) {
            onAdd(trimmed);
            setText('');
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Новая задача..."
                style={{ flex: 1, padding: '8px' }}
            />
            <button type="submit">Добавить</button>
        </form>
    );
}

export default TodoForm;