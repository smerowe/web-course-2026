function SortControls({ current, onChange }) {
    const options = [
        { value: 'default', label: 'Без сортировки' },
        { value: 'alpha-asc', label: 'По алфавиту (А→Я)' },
        { value: 'alpha-desc', label: 'По алфавиту (Я→А)' },
        { value: 'date-new', label: 'Сначала новые' },
        { value: 'date-old', label: 'Сначала старые' },
    ];

    return (
        <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label htmlFor="sort">Сортировка:</label>
            <select
                id="sort"
                value={current}
                onChange={(e) => onChange(e.target.value)}
                style={{ padding: '6px' }}
            >
                {options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
        </div>
    );
}

export default SortControls;