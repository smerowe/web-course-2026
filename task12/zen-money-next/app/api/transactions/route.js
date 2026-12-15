import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const category_id = searchParams.get('category_id');
        const type = searchParams.get('type');
        const from = searchParams.get('from');
        const to = searchParams.get('to');

        let sql = `
            SELECT
                transactions.*,
                categories.name AS category_name,
                categories.type AS type
            FROM transactions
            JOIN categories
                ON transactions.category_id = categories.id
            WHERE 1 = 1
        `;

        const params = [];

        if (category_id !== null) {
            const id = Number(category_id);

            if (!Number.isInteger(id) || id <= 0) {
                return NextResponse.json(
                    { error: 'Invalid category_id' },
                    { status: 400 }
                );
            }

            sql += ' AND transactions.category_id = ?';
            params.push(id);
        }

        if (type !== null) {
            if (!['income', 'expense'].includes(type)) {
                return NextResponse.json(
                    { error: 'Type must be income or expense' },
                    { status: 400 }
                );
            }

            sql += ' AND categories.type = ?';
            params.push(type);
        }

        const isValidDate = (date) =>
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            !Number.isNaN(Date.parse(date)) &&
            new Date(date).toISOString().slice(0, 10) === date;

        if (from !== null) {
            if (!isValidDate(from)) {
                return NextResponse.json(
                    { error: 'Invalid from date. Use YYYY-MM-DD' },
                    { status: 400 }
                );
            }

            sql += ' AND transactions.date >= ?';
            params.push(from);
        }

        if (to !== null) {
            if (!isValidDate(to)) {
                return NextResponse.json(
                    { error: 'Invalid to date. Use YYYY-MM-DD' },
                    { status: 400 }
                );
            }

            sql += ' AND transactions.date <= ?';
            params.push(to);
        }

        if (from && to && from > to) {
            return NextResponse.json(
                { error: 'The start date cannot be later than the end date' },
                { status: 400 }
            );
        }

        sql += ' ORDER BY transactions.date DESC, transactions.id DESC';

        const transactions = db.prepare(sql).all(...params);

        return NextResponse.json(transactions);
    } catch (error) {
        console.error('Error getting transactions:', error);

        return NextResponse.json(
            { error: 'Failed to get transactions' },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const { amount, category_id, date, comment } =
            await request.json();

        if (typeof amount !== 'number' ||
            !Number.isFinite(amount) ||
            amount <= 0) {
            return NextResponse.json(
                { error: 'Amount must be a number greater than 0' },
                { status: 400 }
            );
        }

        if (!Number.isInteger(category_id) || category_id <= 0) {
            return NextResponse.json(
                { error: 'Invalid category_id' },
                { status: 400 }
            );
        }

        const category = db.prepare(
            'SELECT id FROM categories WHERE id = ?'
        ).get(category_id);

        if (!category) {
            return NextResponse.json(
                { error: 'Category does not exist' },
                { status: 400 }
            );
        }

        const isValidDate =
            typeof date === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            !Number.isNaN(Date.parse(date)) &&
            new Date(date).toISOString().slice(0, 10) === date;

        if (!isValidDate) {
            return NextResponse.json(
                { error: 'Invalid date. Use YYYY-MM-DD' },
                { status: 400 }
            );
        }

        if (comment !== undefined && typeof comment !== 'string') {
            return NextResponse.json(
                { error: 'Comment must be a string' },
                { status: 400 }
            );
        }

        const result = db.prepare(`
            INSERT INTO transactions
                (amount, category_id, date, comment)
            VALUES (?, ?, ?, ?)
        `).run(amount, category_id, date, comment || null);

        const transaction = db.prepare(
            'SELECT * FROM transactions WHERE id = ?'
        ).get(result.lastInsertRowid);

        return NextResponse.json(transaction, { status: 201 });
    } catch (error) {
        console.error('Error creating transaction:', error);

        return NextResponse.json(
            { error: 'Failed to create transaction' },
            { status: 500 }
        );
    }
}
