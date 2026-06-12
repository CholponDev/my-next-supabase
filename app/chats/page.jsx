import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "../../lib/supabase/server";
import LogoutButton from "./LogoutButton";
import styles from "./chats.module.css";

export default async function ChatsPage() {
  const supabase = await createClient();

  // Проверяем авторизацию
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const claims = claimsData?.claims;

  if (claimsError || !claims?.sub) {
    redirect("/login");
  }

  // sub — ID вошедшего пользователя
  const currentUserId = claims.sub;

  // Получаем всех пользователей, кроме текущего
  const { data: contacts, error: contactsError } = await supabase
    .from("profiles")
    .select("id, full_name")
    .neq("id", currentUserId)
    .order("full_name", { ascending: true });

  const currentName =
    claims.user_metadata?.full_name || "Пользователь";

  const currentEmail = claims.email || "Email не найден";
  const firstLetter = currentName.charAt(0).toUpperCase();

  return (
    <section className={styles.page}>
      <div className={styles.top}>
        <div>
          <span className={styles.badge}>
            Защищённая страница
          </span>

          <h1>Мои чаты</h1>

          <p>Выберите пользователя, чтобы открыть чат.</p>
        </div>

        <LogoutButton />
      </div>

      <div className={styles.profile}>
        <div className={styles.avatar}>{firstLetter}</div>

        <div className={styles.profileInfo}>
          <span>Вы вошли как</span>
          <h2>{currentName}</h2>
          <p>{currentEmail}</p>
        </div>
      </div>

      <div className={styles.contactsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <span>Пользователи</span>
            <h2>Контакты</h2>
          </div>

          <p>Найдено: {contacts?.length || 0}</p>
        </div>

        {contactsError && (
          <p className={styles.dataError}>
            Не удалось получить список пользователей.
          </p>
        )}

        {!contactsError && contacts?.length === 0 && (
          <div className={styles.empty}>
            <h3>Других пользователей пока нет</h3>

            <p>
              Зарегистрируйте второй аккаунт, чтобы он появился
              в списке контактов.
            </p>
          </div>
        )}

        {!contactsError && contacts?.length > 0 && (
          <div className={styles.contactsGrid}>
            {contacts.map((contact) => {
              const contactName =
                contact.full_name?.trim() || "Пользователь";

              const contactLetter = contactName
                .charAt(0)
                .toUpperCase();

              return (
                <article
                  className={styles.contactCard}
                  key={contact.id}
                >
                  <div className={styles.contactAvatar}>
                    {contactLetter}
                  </div>

                  <div className={styles.contactInfo}>
                    <span>Пользователь</span>
                    <h3>{contactName}</h3>
                  </div>

                  <Link
                    href={`/chats/${contact.id}`}
                    className={styles.openChat}
                  >
                    Открыть чат
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}