
import { NextResponse } from 'next/server';
import db from '@/lib/db';


export async function GET(request, { params }) {
    try {
        const { id: rawId } = await params;
        const id = Number(rawId);

        if (!Number.isInteger(id) || id <= 0) {
            return NextResponse.json(
                { error: 'Invalid transaction id' },
                { status: 400 }
            );
        }

        const transaction = db.prepare(`
            SELECT
                transactions.*,
                categories.name AS category_name,
                categories.type AS type
            FROM transactions
            JOIN categories
                ON transactions.category_id = categories.id
            WHERE transactions.id = ?
        `).get(id);

        if (!transaction) {
            return NextResponse.json(
                { error: 'Transaction not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(transaction);

    } catch (error) {
        console.error('Error getting transaction:', error);

        return NextResponse.json(
            { error: 'Failed to get transaction' },
            { status: 500 }
        );
    }
}


export async function PUT(request, { params }) {
    try {
        const { id: rawId } = await params;
        const id = Number(rawId);

        if (!Number.isInteger(id) || id <= 0) {
            return NextResponse.json(
                { error: 'Invalid transaction id' },
                { status: 400 }
            );
        }

        const existing = db.prepare(
            'SELECT * FROM transactions WHERE id = ?'
        ).get(id);

        if (!existing) {
            return NextResponse.json(
                { error: 'Transaction not found' },
                { status: 404 }
            );
        }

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

        const validDate =
            typeof date === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            !Number.isNaN(Date.parse(date)) &&
            new Date(date).toISOString().slice(0, 10) === date;

        if (!validDate) {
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

        return NextResponse.json(updated);
    } catch (error) {
        console.error('Error updating transaction:', error);

        return NextResponse.json(
            { error: 'Failed to update transaction' },
            { status: 500 }
        );
    }
}

// Удаление операции
export async function DELETE(request, { params }) {
    try {
        const { id: rawId } = await params;
        const id = Number(rawId);

        if (!Number.isInteger(id) || id <= 0) {
            return NextResponse.json(
                { error: 'Invalid transaction id' },
                { status: 400 }
            );
        }

        const result = db.prepare(
            'DELETE FROM transactions WHERE id = ?'
        ).run(id);

        if (result.changes === 0) {
            return NextResponse.json(
                { error: 'Transaction not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: 'Transaction deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting transaction:', error);

        return NextResponse.json(
            { error: 'Failed to delete transaction' },
            { status: 500 }
        );
    }
}
