function Filters({ current, onChange }) {
    const filters = [
        { value: 'all', label: 'Все' },
        { value: 'active', label: 'Активные' },
        { value: 'completed', label: 'Завершённые' },
    ];

    return (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            {filters.map((f) => (
                <button
                    key={f.value}
                    onClick={() => onChange(f.value)}
                    style={{
                        fontWeight: current === f.value ? 'bold' : 'normal',
                        background: current === f.value ? '#007bff' : '#f0f0f0',
                        color: current === f.value ? '#fff' : '#000',
                        padding: '6px 12px',
                        border: '1px solid #ccc',
                        cursor: 'pointer',
                    }}
                >
                    {f.label}
                </button>
            ))}
        </div>
    );
}

export default Filters;