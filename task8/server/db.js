const Database = require('better-sqlite3');
const path = require('path');

// Подключение к базе данных
const db = new Database(path.join(__dirname, 'database.db'));

// Включаем поддержку внешних ключей
db.pragma('foreign_keys = ON');

// Создаём таблицы
db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        category_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        comment TEXT,
        FOREIGN KEY (category_id) REFERENCES categories(id)
    );
`);

// Добавляем стартовые категории,
// если таблица categories пустая
const count = db.prepare(
    'SELECT COUNT(*) AS count FROM categories'
).get();

if (count.count === 0) {
    const insert = db.prepare(
        'INSERT INTO categories (name, type) VALUES (?, ?)'
    );

    const insertDefaults = db.transaction(() => {
        insert.run('Еда', 'expense');
        insert.run('Транспорт', 'expense');
        insert.run('Зарплата', 'income');
    });

    insertDefaults();
}

console.log('Database initialized successfully');

module.exports = db;
