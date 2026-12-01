
const express = require('express');
const router = express.Router();

const db = require('../db');

router.get('/', (req, res) => {
    try {
        const { category_id, type, from, to } = req.query;

        let sql = `
            SELECT
                transactions.*,
                categories.name AS category_name,
                categories.type AS category_type
            FROM transactions
            JOIN categories
                ON transactions.category_id = categories.id
            WHERE 1 = 1
        `;

        const params = [];

        if (category_id !== undefined) {
            const id = Number(category_id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    error: 'Invalid category_id'
                });
            }

            sql += ' AND transactions.category_id = ?';
            params.push(id);
        }

        if (type !== undefined) {
            if (!['income', 'expense'].includes(type)) {
                return res.status(400).json({
                    error: 'Type must be income or expense'
                });
            }

            sql += ' AND categories.type = ?';
            params.push(type);
        }

        if (from !== undefined) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(from) ||
                Number.isNaN(Date.parse(from)) ||
                new Date(from).toISOString().slice(0, 10) !== from) {
                return res.status(400).json({
                    error: 'Invalid from date. Use YYYY-MM-DD'
                });
            }

            sql += ' AND transactions.date >= ?';
            params.push(from);
        }

        if (to !== undefined) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(to) ||
                Number.isNaN(Date.parse(to)) ||
                new Date(to).toISOString().slice(0, 10) !== to) {
                return res.status(400).json({
                    error: 'Invalid to date. Use YYYY-MM-DD'
                });
            }

            sql += ' AND transactions.date <= ?';
            params.push(to);
        }

        if (from && to && from > to) {
            return res.status(400).json({
                error: 'The start date cannot be later than the end date'
            });
        }

        sql += ' ORDER BY transactions.date DESC, transactions.id DESC';

        const transactions = db.prepare(sql).all(...params);

        res.json(transactions);

    } catch (error) {
        console.error('Error getting transactions:', error);

        res.status(500).json({
            error: 'Failed to get transactions'
        });
    }
});


router.post('/', (req, res) => {
    try {
        const { amount, category_id, date, comment } = req.body;

        // Проверка суммы
        if (typeof amount !== 'number' ||
            !Number.isFinite(amount) ||
            amount <= 0) {
            return res.status(400).json({
                error: 'Amount must be a number greater than 0'
            });
        }

        // Проверка категории
        if (!Number.isInteger(category_id) || category_id <= 0) {
            return res.status(400).json({
                error: 'Invalid category_id'
            });
        }

        const category = db.prepare(
            'SELECT id FROM categories WHERE id = ?'
        ).get(category_id);

        if (!category) {
            return res.status(400).json({
                error: 'Category does not exist'
            });
        }

        // Проверка даты
        if (typeof date !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(Date.parse(date)) ||
            new Date(date).toISOString().slice(0, 10) !== date) {
            return res.status(400).json({
                error: 'Invalid date. Use YYYY-MM-DD'
            });
        }

        // Проверка комментария
        if (comment !== undefined && typeof comment !== 'string') {
            return res.status(400).json({
                error: 'Comment must be a string'
            });
        }

        const result = db.prepare(`
            INSERT INTO transactions
                (amount, category_id, date, comment)
            VALUES (?, ?, ?, ?)
        `).run(amount, category_id, date, comment || null);

        const transaction = db.prepare(`
            SELECT * FROM transactions WHERE id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json(transaction);

    } catch (error) {
        console.error('Error creating transaction:', error);

        res.status(500).json({
            error: 'Failed to create transaction'
        });
    }
});


router.put('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid transaction id'
            });
        }

        const existing = db.prepare(
            'SELECT * FROM transactions WHERE id = ?'
        ).get(id);

        if (!existing) {
            return res.status(404).json({
                error: 'Transaction not found'
            });
        }

        const { amount, category_id, date, comment } = req.body;

        if (typeof amount !== 'number' ||
            !Number.isFinite(amount) ||
            amount <= 0) {
            return res.status(400).json({
                error: 'Amount must be a number greater than 0'
            });
        }

        if (!Number.isInteger(category_id) || category_id <= 0) {
            return res.status(400).json({
                error: 'Invalid category_id'
            });
        }

        const category = db.prepare(
            'SELECT id FROM categories WHERE id = ?'
        ).get(category_id);

        if (!category) {
            return res.status(400).json({
                error: 'Category does not exist'
            });
        }

        if (typeof date !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(Date.parse(date)) ||
            new Date(date).toISOString().slice(0, 10) !== date) {
            return res.status(400).json({
                error: 'Invalid date. Use YYYY-MM-DD'
            });
        }

        if (comment !== undefined && typeof comment !== 'string') {
            return res.status(400).json({
                error: 'Comment must be a string'
            });
        }

        db.prepare(`
            UPDATE transactions
            SET amount = ?,
                category_id = ?,
                date = ?,
                comment = ?
            WHERE id = ?
        `).run(amount, category_id, date, comment || null, id);

        const updated = db.prepare(
            'SELECT * FROM transactions WHERE id = ?'
        ).get(id);

        res.json(updated);

    } catch (error) {
        console.error('Error updating transaction:', error);

        res.status(500).json({
            error: 'Failed to update transaction'
        });
    }
});


router.delete('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid transaction id'
            });
        }

        const result = db.prepare(
            'DELETE FROM transactions WHERE id = ?'
        ).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                error: 'Transaction not found'
            });
        }

        res.json({
            message: 'Transaction deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting transaction:', error);

        res.status(500).json({
            error: 'Failed to delete transaction'
        });
    }
});

module.exports = router;
