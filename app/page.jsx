import Link from "next/link";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <section className={styles.hero}>
      <span className={styles.label}>Next.js + Supabase</span>

      <h1>Добро пожаловать в Mini Chat</h1>

      <p>
        Здесь мы создадим настоящее приложение с регистрацией, профилями,
        чатами и сообщениями.
      </p>

      <div className={styles.actions}>
        <Link href="/register" className={styles.primaryButton}>
          Начать регистрацию
        </Link>

        <Link href="/login" className={styles.secondaryButton}>
          Войти
        </Link>
      </div>
    </section>
  );
}