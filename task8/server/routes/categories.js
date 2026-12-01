
const express = require('express');
const router = express.Router();

const db = require('../db');

router.get('/', (req, res) => {
    try {
        const categories = db.prepare(
            'SELECT * FROM categories ORDER BY id'
        ).all();

        res.json(categories);

    } catch (error) {
        console.error('Error getting categories:', error);

        res.status(500).json({
            error: 'Failed to get categories'
        });
    }
});

router.post('/', (req, res) => {
    try {
        const { name, type } = req.body;

        // Проверка названия
        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                error: 'Category name is required'
            });
        }

        // Проверка типа
        if (!['income', 'expense'].includes(type)) {
            return res.status(400).json({
                error: 'Type must be income or expense'
            });
        }

        const result = db.prepare(
            'INSERT INTO categories (name, type) VALUES (?, ?)'
        ).run(name.trim(), type);

        const category = db.prepare(
            'SELECT * FROM categories WHERE id = ?'
        ).get(result.lastInsertRowid);

        res.status(201).json(category);

    } catch (error) {
        console.error('Error creating category:', error);

        res.status(500).json({
            error: 'Failed to create category'
        });
    }
});

module.exports = router;
