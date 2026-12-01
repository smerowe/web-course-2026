
function getElement(id) {
    return document.getElementById(id);
}

function formatAmount(amount) {
    return Number(amount).toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

export function renderSummary(transactions) {
    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {
        const amount = Number(transaction.amount);

        if (transaction.type === 'income') {
            income += amount;
        } else if (transaction.type === 'expense') {
            expense += amount;
        }
    });

    const balance = income - expense;

    getElement('total-income').textContent = formatAmount(income);
    getElement('total-expense').textContent = formatAmount(expense);
    getElement('balance').textContent = formatAmount(balance);
}

export function renderCategoryOptions(categories) {
    const categorySelect = getElement('category');
    const filterSelect = getElement('filter-category');

    const selectedCategory = categorySelect.value;
    const selectedFilter = filterSelect.value;

    categorySelect.replaceChildren();
    filterSelect.replaceChildren();

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Выберите категорию';
    categorySelect.append(defaultOption);

    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = 'Все категории';
    filterSelect.append(allOption);

    categories.forEach(category => {
        const option = document.createElement('option');

        option.value = category.id;
        option.textContent = `${category.name} (${category.type === 'income' ? 'доход' : 'расход'})`;

        categorySelect.append(option);

        const filterOption = option.cloneNode(true);
        filterSelect.append(filterOption);
    });

    categorySelect.value = selectedCategory;
    filterSelect.value = selectedFilter;
}


export function renderTransactions(transactions) {
    const container = getElement('transactions-list');

    container.replaceChildren();

    if (transactions.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-state';
        emptyMessage.textContent = 'Операции не найдены';
        container.append(emptyMessage);
        return;
    }

    transactions.forEach(transaction => {
        const item = document.createElement('div');
        item.className = 'transaction';

        // Информация об операции
        const info = document.createElement('div');
        info.className = 'transaction-info';

        const title = document.createElement('h3');
        title.textContent = transaction.category_name || 'Без категории';

        const details = document.createElement('p');
        details.textContent = [
            transaction.date,
            transaction.comment
        ].filter(Boolean).join(' · ');

        info.append(title, details);

        const actions = document.createElement('div');
        actions.className = 'transaction-actions';

        const amount = document.createElement('span');
        amount.className = `transaction-amount ${transaction.type}`;
        amount.textContent =
            `${transaction.type === 'income' ? '+' : '-'}${formatAmount(transaction.amount)}`;

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'edit-button secondary-button';
        editButton.textContent = 'Изменить';
        editButton.dataset.action = 'edit';
        editButton.dataset.id = transaction.id;

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'delete-button';
        deleteButton.textContent = 'Удалить';
        deleteButton.dataset.action = 'delete';
        deleteButton.dataset.id = transaction.id;

        actions.append(amount, editButton, deleteButton);
        item.append(info, actions);

        container.append(item);
    });
}


export function showMessage(elementId, message, type = 'success') {
    const element = getElement(elementId);

    element.textContent = message;
    element.className = `message ${type}`;
}

export function clearMessage(elementId) {
    const element = getElement(elementId);

    element.textContent = '';
    element.className = 'message';
}

export function fillTransactionForm(transaction) {
    getElement('amount').value = transaction.amount;
    getElement('type').value = transaction.type;
    getElement('category').value = transaction.category_id;
    getElement('date').value = transaction.date;
    getElement('comment').value = transaction.comment || '';

    getElement('submit-button').textContent = 'Сохранить изменения';
}

export function resetTransactionForm() {
    getElement('transaction-form').reset();

    getElement('submit-button').textContent = 'Добавить операцию';
}


export function openCategoryModal() {
    getElement('category-modal').classList.remove('hidden');
}

export function closeCategoryModal() {
    getElement('category-modal').classList.add('hidden');
    getElement('category-form').reset();
}
