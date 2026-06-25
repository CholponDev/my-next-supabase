"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function MessageForm({
  currentUserId,
  receiverId,
}) {
  const supabase = createClient();

  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  async function sendMessage(e) {
  e.preventDefault();

  if (!message.trim() && !file) return;

  setLoading(true);

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Пользователь не авторизован");
      return;
    }

    let fileUrl = null;

    if (file) {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 8)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("chat-files")
        .upload(fileName, file);

      if (uploadError) {
        console.error(uploadError);
        alert(uploadError.message);
        return;
      }

      const { data } = supabase.storage
        .from("chat-files")
        .getPublicUrl(fileName);

      fileUrl = data.publicUrl;
    }

    const { error } = await supabase.from("messages").insert({
      sender_id: user.id,
      receiver_id: receiverId,
      text: message || "",
      file_url: fileUrl,
    });

    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }

    setMessage("");
    setFile(null);
  } catch (err) {
    console.error(err);
    alert("Ошибка отправки");
  } finally {
    setLoading(false);
  }
}

  return (
    <form onSubmit={sendMessage}>
      <input
        type="text"
        placeholder="Введите сообщение..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button type="submit" disabled={loading}>
        {loading ? "Отправка..." : "Отправить"}
      </button>
    </form>
  );
}