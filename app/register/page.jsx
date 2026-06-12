"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createClient } from "../../lib/supabase/client";
import styles from "./register.module.css";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.name.trim()) {
      setError("Введите имя");
      return;
    }

    if (form.password.length < 8) {
      setError("Пароль должен содержать минимум 8 символов");
      return;
    }

    try {
      setLoading(true);

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.name.trim(),
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      setForm({
        name: "",
        email: "",
        password: "",
      });

      if (data.session) {
        setMessage("Регистрация прошла успешно");

        setTimeout(() => {
          router.push("/chats");
        }, 1200);
      } else {
        setMessage(
          "Аккаунт создан. Проверьте электронную почту и подтвердите регистрацию."
        );
      }
    } catch (requestError) {
      console.error(requestError);
      setError("Не удалось выполнить регистрацию");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={styles.section}>
      <div className={styles.card}>
        <div className={styles.heading}>
          <span>Mini Chat</span>
          <h1>Создание аккаунта</h1>
          <p>Зарегистрируйтесь, чтобы начать общение</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span>Ваше имя</span>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Например: Чолпон"
              autoComplete="name"
              required
            />
          </label>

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
              placeholder="Минимум 8 символов"
              autoComplete="new-password"
              required
            />
          </label>

          {error && <p className={styles.error}>{error}</p>}

          {message && <p className={styles.success}>{message}</p>}

          <button
            className={styles.button}
            type="submit"
            disabled={loading}
          >
            {loading ? "Регистрация..." : "Зарегистрироваться"}
          </button>
        </form>

        <p className={styles.loginText}>
          Уже есть аккаунт? <Link href="/login">Войти</Link>
        </p>
      </div>
    </section>
  );
}