import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { createClient } from "../../../lib/supabase/server";
import styles from "../chats.module.css";

import MessageForm from "./MessageForm";

import MessagesList from "./MessagesList";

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

  const { data: messages, error } =
        await supabase
        
        .from ("messages")

        .select ("*")

        .or(
          `and(sender_id.eq.${currentUserId},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${currentUserId})`
        )

        .order ("created_at",{
          ascending: true,
        })
        console.log("messages:", messages);
console.log("error:", error);
        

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

          

        <MessagesList
  currentUserId={currentUserId}
  receiverId={userId}
/>

       <MessageForm
         currentUserId={currentUserId}
         receiverId={userId}
       />
      </div>


      
    </section>
  );
}