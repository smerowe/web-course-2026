
const API_URL = 'http://localhost:3001';

async function request(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || data.message || 'Ошибка сервера');
        }

        return data;
    } catch (error) {
        console.error('API error:', error);

        if (error instanceof TypeError) {
            throw new Error(
                'Не удалось подключиться к серверу. Проверьте, запущен ли backend.'
            );
        }

        throw error;
    }
}

export async function getCategories() {
    return await request('/categories');
}

export async function createCategory(category) {
    return await request('/categories', {
        method: 'POST',
        body: JSON.stringify(category)
    });
}

export async function getTransactions(filters = {}) {
    const params = new URLSearchParams();

    if (filters.category_id) {
        params.append('category_id', filters.category_id);
    }

    if (filters.type) {
        params.append('type', filters.type);
    }

    if (filters.from) {
        params.append('from', filters.from);
    }

    if (filters.to) {
        params.append('to', filters.to);
    }

    const query = params.toString();
    const endpoint = query
        ? `/transactions?${query}`
        : '/transactions';

    return await request(endpoint);
}

export async function createTransaction(transaction) {
    return await request('/transactions', {
        method: 'POST',
        body: JSON.stringify(transaction)
    });
}

export async function updateTransaction(id, transaction) {
    return await request(`/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(transaction)
    });
}

export async function deleteTransaction(id) {
    return await request(`/transactions/${id}`, {
        method: 'DELETE'
    });
}
