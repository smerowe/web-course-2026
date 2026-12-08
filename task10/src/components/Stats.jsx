function Stats({ total, active, completed }) {
    return (
        <div style={{
            marginTop: '20px',
            padding: '10px',
            background: '#f9f9f9',
            borderRadius: '4px'
        }}>
            <p>Всего: <strong>{total}</strong></p>
            <p>Активных: <strong>{active}</strong></p>
            <p>Завершённых: <strong>{completed}</strong></p>
        </div>
    );
}

export default Stats;