import Link from "next/link";
import "./globals.css";
import styles from "./layout.module.css";

export const metadata = {
  title: "Mini Chat",
  description: "Чат на Next.js и Supabase",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <div className={styles.wrapper}>
          <header className={styles.header}>
            <div className={styles.headerContainer}>
              <Link href="/" className={styles.logo}>
                Mini Chat
              </Link>

              <nav className={styles.navigation}>
                <Link href="/">Главная</Link>
                <Link href="/login">Войти</Link>
                <Link href="/register">Регистрация</Link>
                <Link href="/chats">Чаты</Link>
              </nav>
            </div>
          </header>

          <main className={styles.main}>{children}</main>

          <footer className={styles.footer}>
            <p>Mini Chat — Next.js + Supabase</p>
          </footer>
        </div>
      </body>
    </html>
  );
}