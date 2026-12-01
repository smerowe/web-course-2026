
import {
    getCategories,
    createCategory,
    getTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
} from './api.js';

import {
    renderSummary,
    renderCategoryOptions,
    renderTransactions,
    showMessage,
    clearMessage,
    fillTransactionForm,
    resetTransactionForm,
    openCategoryModal,
    closeCategoryModal
} from './ui.js';

let categories = [];
let transactions = [];
let editingTransactionId = null;

function getElement(id) {
    return document.getElementById(id);
}

function getFilters() {
    return {
        type: getElement('filter-type').value,
        category_id: getElement('filter-category').value,
        from: getElement('filter-from').value,
        to: getElement('filter-to').value
    };
}

function saveFilters() {
    localStorage.setItem(
        'zen-money-filters',
        JSON.stringify(getFilters())
    );
}

function restoreFilters() {
    const saved = localStorage.getItem('zen-money-filters');

    if (!saved) return;

    try {
        const filters = JSON.parse(saved);

        getElement('filter-type').value = filters.type || '';
        getElement('filter-category').value = filters.category_id || '';
        getElement('filter-from').value = filters.from || '';
        getElement('filter-to').value = filters.to || '';
    } catch (error) {
        console.error('Не удалось восстановить фильтры:', error);
        localStorage.removeItem('zen-money-filters');
    }
}

async function loadCategories() {
    try {
        categories = await getCategories();
        renderCategoryOptions(categories);
    } catch (error) {
        showMessage('app-message', error.message, 'error');
    }
}

async function loadTransactions() {
    try {
        clearMessage('app-message');

        const filters = getFilters();

        transactions = await getTransactions(filters);

        renderTransactions(transactions);
        renderSummary(transactions);

        saveFilters();
    } catch (error) {
        showMessage('app-message', error.message, 'error');
    }
}

async function initializeApp() {
    restoreTheme();

    getElement('date').value =
        new Date().toLocaleDateString('en-CA');

    await loadCategories();

    restoreFilters();

    await loadTransactions();
}

async function handleTransactionSubmit(event) {
    event.preventDefault();

    clearMessage('form-message');

    const amount = Number(getElement('amount').value);
    const type = getElement('type').value;
    const categoryId = Number(getElement('category').value);
    const date = getElement('date').value;
    const comment = getElement('comment').value.trim();

    if (!Number.isFinite(amount) || amount <= 0) {
        showMessage(
            'form-message',
            'Введите корректную сумму',
            'error'
        );
        return;
    }

    if (!categoryId) {
        showMessage(
            'form-message',
            'Выберите категорию',
            'error'
        );
        return;
    }

    if (!date) {
        showMessage(
            'form-message',
            'Укажите дату операции',
            'error'
        );
        return;
    }

    const selectedCategory = categories.find(
        category => Number(category.id) === categoryId
    );

    if (!selectedCategory || selectedCategory.type !== type) {
        showMessage(
            'form-message',
            'Категория не соответствует типу операции',
            'error'
        );
        return;
    }

    const transaction = {
        amount,
        category_id: categoryId,
        date,
        comment
    };

    try {
        const submitButton = getElement('submit-button');
        submitButton.disabled = true;

        if (editingTransactionId !== null) {
            await updateTransaction(
                editingTransactionId,
                transaction
            );

            showMessage(
                'form-message',
                'Операция успешно обновлена',
                'success'
            );
        } else {
            await createTransaction(transaction);

            showMessage(
                'form-message',
                'Операция успешно добавлена',
                'success'
            );
        }

        editingTransactionId = null;
        resetTransactionForm();

        getElement('date').value =
            new Date().toLocaleDateString('en-CA');

        await loadTransactions();
    } catch (error) {
        showMessage('form-message', error.message, 'error');
    } finally {
        getElement('submit-button').disabled = false;
    }
}

function handleEditTransaction(id) {
    const transaction = transactions.find(
        item => Number(item.id) === Number(id)
    );

    if (!transaction) {
        showMessage(
            'app-message',
            'Операция не найдена',
            'error'
        );
        return;
    }

    editingTransactionId = transaction.id;

    getElement('type').value = transaction.type;

    fillTransactionForm(transaction);

    getElement('transaction-form').scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}

async function handleDeleteTransaction(id) {
    const confirmed = confirm(
        'Вы действительно хотите удалить эту операцию?'
    );

    if (!confirmed) return;

    try {
        await deleteTransaction(id);

        if (Number(editingTransactionId) === Number(id)) {
            editingTransactionId = null;
            resetTransactionForm();
        }

        showMessage(
            'app-message',
            'Операция успешно удалена',
            'success'
        );

        await loadTransactions();
    } catch (error) {
        showMessage('app-message', error.message, 'error');
    }
}

function handleTransactionListClick(event) {
    const button = event.target.closest('button[data-action]');

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === 'edit') {
        handleEditTransaction(id);
    }

    if (action === 'delete') {
        handleDeleteTransaction(id);
    }
}

async function handleCategorySubmit(event) {
    event.preventDefault();

    const name = getElement('category-name').value.trim();
    const type = getElement('category-type').value;

    if (!name) {
        showMessage(
            'app-message',
            'Введите название категории',
            'error'
        );
        return;
    }

    try {
        await createCategory({ name, type });

        await loadCategories();

        closeCategoryModal();

        showMessage(
            'app-message',
            'Категория успешно создана',
            'success'
        );
    } catch (error) {
        showMessage('app-message', error.message, 'error');
    }
}

async function handleFilterChange() {
    const from = getElement('filter-from').value;
    const to = getElement('filter-to').value;

    if (from && to && from > to) {
        showMessage(
            'app-message',
            'Начальная дата не может быть позже конечной',
            'error'
        );
        return;
    }

    await loadTransactions();
}

async function resetFilters() {
    getElement('filter-type').value = '';
    getElement('filter-category').value = '';
    getElement('filter-from').value = '';
    getElement('filter-to').value = '';

    localStorage.removeItem('zen-money-filters');

    await loadTransactions();
}

function restoreTheme() {
    const savedTheme = localStorage.getItem('zen-money-theme');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark');
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark');

    const theme = document.body.classList.contains('dark')
        ? 'dark'
        : 'light';

    localStorage.setItem('zen-money-theme', theme);
}

function registerEventListeners() {
    // Форма операций
    getElement('transaction-form').addEventListener(
        'submit',
        handleTransactionSubmit
    );

    getElement('type').addEventListener('change', () => {
        const selectedType = getElement('type').value;
        const categorySelect = getElement('category');

        const availableCategories = categories.filter(
            category => category.type === selectedType
        );

        renderCategoryOptions(categories);

        categorySelect.value = '';

        Array.from(categorySelect.options).forEach(option => {
            if (!option.value) return;

            const category = availableCategories.find(
                item => Number(item.id) === Number(option.value)
            );

            option.hidden = !category;
        });
    });

    getElement('transactions-list').addEventListener(
        'click',
        handleTransactionListClick
    );

    [
        'filter-type',
        'filter-category',
        'filter-from',
        'filter-to'
    ].forEach(id => {
        getElement(id).addEventListener(
            'change',
            handleFilterChange
        );
    });

    getElement('reset-filters').addEventListener(
        'click',
        resetFilters
    );

    getElement('add-category-button').addEventListener(
        'click',
        openCategoryModal
    );

    getElement('category-form').addEventListener(
        'submit',
        handleCategorySubmit
    );

    getElement('close-category-modal').addEventListener(
        'click',
        closeCategoryModal
    );

    getElement('category-modal').addEventListener('click', event => {
        if (event.target.id === 'category-modal') {
            closeCategoryModal();
        }
    });

    // Тема
    getElement('theme-toggle').addEventListener(
        'click',
        toggleTheme
    );
}

registerEventListeners();
initializeApp();
