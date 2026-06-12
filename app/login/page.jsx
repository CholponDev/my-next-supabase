"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createClient } from "../../lib/supabase/client";
import styles from "./login.module.css";

const supabase = createClient();

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  function translateError(message) {
    if (message === "Invalid login credentials") {
      return "Неверная электронная почта или пароль";
    }

    if (message === "Email not confirmed") {
      return "Сначала подтвердите электронную почту";
    }

    return message;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      setLoading(true);

      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        });

      if (loginError) {
        setError(translateError(loginError.message));
        return;
      }

      if (!data.user) {
        setError("Не удалось получить данные пользователя");
        return;
      }

      router.push("/chats");
      router.refresh();
    } catch (requestError) {
      console.error("Ошибка входа:", requestError);
      setError("Не удалось выполнить вход. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={styles.section}>
      <div className={styles.card}>
        <div className={styles.heading}>
          <span>Mini Chat</span>

          <h1>Вход в аккаунт</h1>

          <p>Введите электронную почту и пароль</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span>Электронная почта</span>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="example@gmail.com"
              autoComplete="email"
              required
            />
          </label>

          <label className={styles.field}>
            <span>Пароль</span>

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Введите пароль"
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className={styles.error}>{error}</p>}

          <button
            className={styles.button}
            type="submit"
            disabled={loading}
          >
            {loading ? "Выполняется вход..." : "Войти"}
          </button>
        </form>

        <p className={styles.registerText}>
          Нет аккаунта? <Link href="/register">Зарегистрироваться</Link>
        </p>
      </div>
    </section>
  );
}