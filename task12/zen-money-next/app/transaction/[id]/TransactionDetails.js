
"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function TransactionPage() {
    const { id } = useParams();

    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadTransaction() {
            try {
                const response = await fetch(`/api/transactions/${id}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Не удалось загрузить операцию");
                }

                setTransaction(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        if (id) {
            loadTransaction();
        }
    }, [id]);

    if (loading) {
        return <main className="container">Загрузка...</main>;
    }

    if (error) {
        return (
            <main className="container">
                <h1>Ошибка</h1>
                <p>{error}</p>
                <Link href="/">Вернуться на главную</Link>
            </main>
        );
    }

    return (
        <main className="container">
            <h1>Подробности операции</h1>

            <div className="panel">
                <p><strong>ID:</strong> {transaction.id}</p>
                <p>
                    <strong>Сумма:</strong>{" "}
                    {transaction.amount}
                </p>
                <p>
                    <strong>Категория:</strong>{" "}
                    {transaction.category_name}
                </p>
                <p>
                    <strong>Тип:</strong>{" "}
                    {transaction.type === "income" ? "Доход" : "Расход"}
                </p>
                <p>
                    <strong>Дата:</strong> {transaction.date}
                </p>
                <p>
                    <strong>Комментарий:</strong>{" "}
                    {transaction.comment || "Нет комментария"}
                </p>
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                <Link href="/">Назад</Link>
                <Link href={`/add?id=${transaction.id}`}>
                    Редактировать
                </Link>
            </div>
        </main>
    );
}
