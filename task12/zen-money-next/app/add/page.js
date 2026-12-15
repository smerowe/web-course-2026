"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";


export default function AddTransactionPage() {
    const router = useRouter();

    const [categories, setCategories] = useState([]);
    const [transactionId, setTransactionId] = useState(null);

    const [form, setForm] = useState({
        amount: "",
        type: "expense",
        category_id: "",
        date: "",
        comment: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function initializePage() {
            try {
                const categoryResponse = await fetch("/api/categories");
                const categoryData = await categoryResponse.json();

                if (!categoryResponse.ok) {
                    throw new Error(
                        categoryData.error || "Не удалось загрузить категории"
                    );
                }

                setCategories(categoryData);

                const today = new Date();
                const year = today.getFullYear();
                const month = String(today.getMonth() + 1).padStart(2, "0");
                const day = String(today.getDate()).padStart(2, "0");

                const todayString = `${year}-${month}-${day}`;

                setForm((previous) => ({
                    ...previous,
                    date: todayString,
                }));

                const params = new URLSearchParams(window.location.search);
                const id = params.get("id");

                if (id) {
                    setTransactionId(id);

                    const transactionResponse = await fetch("/api/transactions");
                    const transactionData = await transactionResponse.json();

                    if (!transactionResponse.ok) {
                        throw new Error(
                            transactionData.error || "Не удалось загрузить операции"
                        );
                    }

                    const transaction = transactionData.find(
                        (item) => String(item.id) === String(id)
                    );

                    if (!transaction) {
                        throw new Error("Операция не найдена");
                    }

                    setForm({
                        amount: String(transaction.amount),
                        type: transaction.type,
                        category_id: String(transaction.category_id),
                        date: transaction.date,
                        comment: transaction.comment || "",
                    });
                } else {
                    const firstCategory = categoryData.find(
                        (category) => category.type === "expense"
                    );

                    if (firstCategory) {
                        setForm((previous) => ({
                            ...previous,
                            category_id: String(firstCategory.id),
                        }));
                    }
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        initializePage();
    }, []);

    const availableCategories = categories.filter(
        (category) => category.type === form.type
    );

    function updateField(event) {
        const { name, value } = event.target;

        setForm((previous) => {
            const updated = {
                ...previous,
                [name]: value,
            };

            if (name === "type") {
                const firstCategory = categories.find(
                    (category) => category.type === value
                );

                updated.category_id = firstCategory
                    ? String(firstCategory.id)
                    : "";
            }

            return updated;
        });
    }

    async function submitForm(event) {
        event.preventDefault();
        setError("");

        const amount = Number(form.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            setError("Введите корректную сумму больше нуля");
            return;
        }

        if (!form.category_id) {
            setError("Выберите категорию");
            return;
        }

        setSaving(true);

        try {
            const payload = {
                amount,
                category_id: Number(form.category_id),
                date: form.date,
                comment: form.comment,
            };

            const response = await fetch(
                transactionId
                    ? `/api/transactions/${transactionId}`
                    : "/api/transactions",
                {
                    method: transactionId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Не удалось сохранить операцию");
            }

            router.push("/");
            router.refresh();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <main className="app">
                <div className="empty-state">Загрузка...</div>
            </main>
        );
    }

    return (
        <main className="app">
            <header className="header">
                <div className="logo">
                    <h1>Zen-Money</h1>
                    <p>Личный финансовый учёт</p>
                </div>

                <Link href="/" className="back-link">
                    На главную
                </Link>
            </header>

            <section className="panel">
                <h2>
                    {transactionId ? "Редактирование операции" : "Новая операция"}
                </h2>

                <form onSubmit={submitForm}>
                    <div className="form-grid">
                        <label>
                            Сумма
                            <input
                                type="number"
                                name="amount"
                                min="0.01"
                                step="0.01"
                                value={form.amount}
                                onChange={updateField}
                                placeholder="Введите сумму"
                                required
                            />
                        </label>

                        <label>
                            Тип операции
                            <select
                                name="type"
                                value={form.type}
                                onChange={updateField}
                            >
                                <option value="expense">Расход</option>
                                <option value="income">Доход</option>
                            </select>
                        </label>

                        <label>
                            Категория
                            <select
                                name="category_id"
                                value={form.category_id}
                                onChange={updateField}
                                required
                            >
                                <option value="">Выберите категорию</option>

                                {availableCategories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Дата
                            <input
                                type="date"
                                name="date"
                                value={form.date}
                                onChange={updateField}
                                required
                            />
                        </label>

                        <label className="full-width">
                            Комментарий
                            <input
                                type="text"
                                name="comment"
                                value={form.comment}
                                onChange={updateField}
                                placeholder="Необязательно"
                            />
                        </label>
                    </div>

                    {error && <p className="message error">{error}</p>}

                    <div className="form-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? "Сохранение..."
                                : transactionId
                                    ? "Сохранить изменения"
                                    : "Добавить операцию"}
                        </button>

                        <Link href="/" className="cancel-link">
                            Отмена
                        </Link>
                    </div>
                </form>
            </section>
        </main>
    );
}