"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "../../lib/supabase/client";
import styles from "./chats.module.css";

export default function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");

    const { error: logoutError } = await supabase.auth.signOut({
      scope: "local",
    });

    if (logoutError) {
      setError("Не удалось выйти из аккаунта");
      setLoading(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  return (
    <div className={styles.logoutBlock}>
      <button
        type="button"
        className={styles.logoutButton}
        onClick={handleLogout}
        disabled={loading}
      >
        {loading ? "Выход..." : "Выйти"}
      </button>

      {error && <p className={styles.logoutError}>{error}</p>}
    </div>
  );
}