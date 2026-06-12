import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { createClient } from "../../../lib/supabase/server";
import styles from "../chats.module.css";

export default async function ContactChatPage({ params }) {
  const { userId } = await params;

  const supabase = await createClient();

  // Проверяем вошедшего пользователя
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const claims = claimsData?.claims;

  if (claimsError || !claims?.sub) {
    redirect("/login");
  }

  const currentUserId = claims.sub;

  // Пользователь не должен открывать чат с самим собой
  if (userId === currentUserId) {
    redirect("/chats");
  }

  // Получаем выбранный профиль
  const { data: contact, error: contactError } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("id", userId)
    .single();

  if (contactError || !contact) {
    notFound();
  }

  const contactName =
    contact.full_name?.trim() || "Пользователь";

  const firstLetter = contactName.charAt(0).toUpperCase();

  return (
    <section className={styles.contactPage}>
      <Link href="/chats" className={styles.backLink}>
        ← Назад к контактам
      </Link>

      <div className={styles.chatHeader}>
        <div className={styles.contactAvatar}>
          {firstLetter}
        </div>

        <div>
          <span>Чат с пользователем</span>
          <h1>{contactName}</h1>
        </div>
      </div>

      <div className={styles.chatPlaceholder}>
        <h2>Сообщений пока нет</h2>

        <p>
          В следующем уроке здесь появятся настоящие сообщения.
        </p>

        <div className={styles.fakeForm}>
          <input
            type="text"
            placeholder="Введите сообщение..."
            disabled
          />

          <button type="button" disabled>
            Отправить
          </button>
        </div>
      </div>
    </section>
  );
}