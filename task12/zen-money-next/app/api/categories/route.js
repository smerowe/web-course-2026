import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
    try {
        const categories = db.prepare(
            'SELECT * FROM categories ORDER BY id'
        ).all();

        return NextResponse.json(categories);
    } catch (error) {
        console.error('Error getting categories:', error);

        return NextResponse.json(
            { error: 'Failed to get categories' },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const { name, type } = await request.json();

        if (!name || typeof name !== 'string' || !name.trim()) {
            return NextResponse.json(
                { error: 'Category name is required' },
                { status: 400 }
            );
        }

        if (!['income', 'expense'].includes(type)) {
            return NextResponse.json(
                { error: 'Type must be income or expense' },
                { status: 400 }
            );
        }

        const result = db.prepare(
            'INSERT INTO categories (name, type) VALUES (?, ?)'
        ).run(name.trim(), type);

        const category = db.prepare(
            'SELECT * FROM categories WHERE id = ?'
        ).get(result.lastInsertRowid);

        return NextResponse.json(category, { status: 201 });
    } catch (error) {
        console.error('Error creating category:', error);

        return NextResponse.json(
            { error: 'Failed to create category' },
            { status: 500 }
        );
    }
}
