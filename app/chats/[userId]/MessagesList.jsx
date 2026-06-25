"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function MessagesList({
  currentUserId,
  receiverId,
}) {
    console.log("MESSAGES LIST RENDERED");


  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);

  const supabase = createClient();

  // Загрузка сообщений
  useEffect(() => {
    async function loadMessages() {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .or(
          `and(sender_id.eq.${currentUserId},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${currentUserId})`
        )
        .order("created_at", { ascending: true });

      if (error) {
        console.error("LOAD ERROR:", error);
        return;
      }

      setMessages(data || []);
    }

    loadMessages();
  }, [currentUserId, receiverId]);

  // Realtime
  useEffect(() => {
    console.log("START REALTIME");

    const channel = supabase
      .channel(`chat-${currentUserId}-${receiverId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          console.log("REALTIME EVENT:", payload);

          if (payload.eventType !== "INSERT") return;

          const newMessage = payload.new;

          const isRelevant =
            (newMessage.sender_id === currentUserId &&
              newMessage.receiver_id === receiverId) ||
            (newMessage.sender_id === receiverId &&
              newMessage.receiver_id === currentUserId);

          if (!isRelevant) return;

          setMessages((prev) => {
            const exists = prev.some(
              (msg) => msg.id === newMessage.id
            );

            if (exists) return prev;

            return [...prev, newMessage];
          });
        }
      )
      .subscribe((status) => {
        console.log("CHANNEL STATUS:", status);
      });

    return () => {
      console.log("REMOVE CHANNEL");

      supabase.removeChannel(channel);
    };
  }, [currentUserId, receiverId]);

  // Автоскролл
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);


  if (messages.length === 0) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "40px",
        color: "#888",
      }}
    >
      Начните общение 👋
    </div>
  );
}


  return (
    <div>
      {messages.map((message) => {
        const isMine =
          message.sender_id === currentUserId;

        return (
          <div
            key={message.id}
            style={{
              textAlign: isMine ? "right" : "left",
              margin: "8px",
              padding: "10px",
              background: isMine ? "#2563eb" : "#e5e7eb",
              color: isMine ? "white" : "black",
              borderRadius: "10px",
              maxWidth: "60%",
              marginLeft: isMine ? "auto" : "0",
            }}
          >
            {message.text}
            {message.image_url && (

  <div>
    <img
      src={message.image_url}
      alt="image"
      style={{
        maxWidth: "250px",
        borderRadius: "10px",
        marginTop: "8px",
      }}
    />
  </div>
)}

{message.file_url && (

  <div style={{ marginTop: "8px" }}>
    <a
      href={message.file_url}
      target="_blank"
      rel="noreferrer"
    >
      📎 Скачать файл
    </a>
  </div>
)}

          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
}