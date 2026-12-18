"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const formatAmount = (value) =>
    `${Number(value || 0).toLocaleString("ru-RU", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ₽`;

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [filters, setFilters] = useState({
    type: "",
    category_id: "",
    from: "",
    to: "",
  });

  const [theme, setTheme] = useState("light");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState("expense");

  useEffect(() => {
    const savedTheme = localStorage.getItem("zen-money-theme") || "light";
    setTheme(savedTheme);
    document.body.classList.toggle("dark", savedTheme === "dark");

    const savedFilters = localStorage.getItem("zen-money-filters");

    if (savedFilters) {
      try {
        setFilters(JSON.parse(savedFilters));
      } catch {
        localStorage.removeItem("zen-money-filters");
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    localStorage.setItem("zen-money-filters", JSON.stringify(filters));
    loadTransactions();
  }, [filters]);

  async function loadCategories() {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось загрузить категории");
      }

      setCategories(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadTransactions() {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });

      const query = params.toString();
      const response = await fetch(
          `/api/transactions${query ? `?${query}` : ""}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось загрузить операции");
      }

      setTransactions(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const summary = useMemo(() => {
    const income = transactions
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const expense = transactions
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    return {
      income,
      expense,
      balance: income - expense,
    };
  }, [transactions]);

  function updateFilter(event) {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetFilters() {
    setFilters({
      type: "",
      category_id: "",
      from: "",
      to: "",
    });
  }

  function toggleTheme() {
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);
    localStorage.setItem("zen-money-theme", newTheme);
    document.body.classList.toggle("dark", newTheme === "dark");
  }

  async function deleteTransaction(id) {
    if (!window.confirm("Удалить эту операцию?")) return;

    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось удалить операцию");
      }

      setMessage("Операция удалена");
      loadTransactions();
    } catch (err) {
      setError(err.message);
    }
  }

  async function createCategory(event) {
    event.preventDefault();

    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: categoryName,
          type: categoryType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось создать категорию");
      }

      setCategoryName("");
      setCategoryType("expense");
      setModalOpen(false);
      setMessage("Категория успешно создана");

      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
      <main className="app">
        <header className="header">
          <div className="logo">
            <h1>Zen-Money</h1>
            <p>Личный финансовый учёт</p>
          </div>

          <button className="theme-button" onClick={toggleTheme}>
            {theme === "light" ? "Тёмная тема" : "Светлая тема"}
          </button>
        </header>

        <section className="summary">
          <div className="summary-card income-card">
            <span>Доходы</span>
            <strong>{formatAmount(summary.income)}</strong>
          </div>

          <div className="summary-card expense-card">
            <span>Расходы</span>
            <strong>{formatAmount(summary.expense)}</strong>
          </div>

          <div className="summary-card balance-card">
            <span>Баланс</span>
            <strong>{formatAmount(summary.balance)}</strong>
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <h2>Операции</h2>

            <div className="page-actions">
              <button
                  className="secondary-button"
                  onClick={() => setModalOpen(true)}
              >
                Добавить категорию
              </button>

              <Link href="/add" className="add-link">
                Добавить операцию
              </Link>
            </div>
          </div>

          <div className="filters">
            <label>
              Тип операции
              <select
                  name="type"
                  value={filters.type}
                  onChange={updateFilter}
              >
                <option value="">Все типы</option>
                <option value="income">Доходы</option>
                <option value="expense">Расходы</option>
              </select>
            </label>

            <label>
              Категория
              <select
                  name="category_id"
                  value={filters.category_id}
                  onChange={updateFilter}
              >
                <option value="">Все категории</option>

                {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                ))}
              </select>
            </label>

            <label>
              Дата от
              <input
                  type="date"
                  name="from"
                  value={filters.from}
                  onChange={updateFilter}
              />
            </label>

            <label>
              Дата до
              <input
                  type="date"
                  name="to"
                  value={filters.to}
                  onChange={updateFilter}
              />
            </label>

            <button
                type="button"
                className="secondary-button full-width"
                onClick={resetFilters}
            >
              Сбросить фильтры
            </button>
          </div>
        </section>

        <section className="panel">
          <h2>Список операций</h2>

          {loading ? (
              <div className="empty-state">Загрузка операций...</div>
          ) : transactions.length === 0 ? (
              <div className="empty-state">
                Операций пока нет
              </div>
          ) : (
              <div className="transactions-list">
                {transactions.map((transaction) => (
                    <article className="transaction" key={transaction.id}>
                      <div className="transaction-info">
                        <h3>
                          <Link
                              href={`/transaction/${transaction.id}`}
                              className="edit-link"
                          >
                            {transaction.category_name}
                          </Link>
                        </h3>

                        <p>
                          {transaction.date}
                          {transaction.comment
                              ? ` · ${transaction.comment}`
                              : ""}
                        </p>
                      </div>

                      <div className="transaction-actions">
                  <span
                      className={`transaction-amount ${
                          transaction.type === "income" ? "income" : "expense"
                      }`}
                  >
                    {transaction.type === "income" ? "+" : "−"}
                    {formatAmount(transaction.amount)}
                  </span>

                        <Link
                            href={`/add?id=${transaction.id}`}
                            className="edit-link"
                        >
                          Изменить
                        </Link>

                        <button
                            className="delete-button"
                            onClick={() => deleteTransaction(transaction.id)}
                        >
                          Удалить
                        </button>
                      </div>
                    </article>
                ))}
              </div>
          )}
        </section>

        {message && (
            <p className="message success">{message}</p>
        )}

        {error && (
            <p className="message error">{error}</p>
        )}

        {modalOpen && (
            <div className="modal">
              <div className="modal-content">
                <h2>Новая категория</h2>

                <form onSubmit={createCategory}>
                  <label>
                    Название категории
                    <input
                        type="text"
                        value={categoryName}
                        onChange={(event) => setCategoryName(event.target.value)}
                        placeholder="Например, Развлечения"
                        required
                    />
                  </label>

                  <label>
                    Тип категории
                    <select
                        value={categoryType}
                        onChange={(event) => setCategoryType(event.target.value)}
                    >
                      <option value="expense">Расход</option>
                      <option value="income">Доход</option>
                    </select>
                  </label>

                  <div className="modal-actions">
                    <button type="submit">Создать</button>

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setModalOpen(false)}
                    >
                      Отмена
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}
      </main>
  );
}