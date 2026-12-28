"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const sessionIdSchema = z.string().uuid("Geçersiz sohbet oturumu kimliği.");

export interface DeleteSessionResult {
  readonly ok: boolean;
  readonly message: string;
}

/**
 * Deletes a chat session owned by the authenticated user.
 * Enforces both server-verified `getUser()` identity and PostgreSQL RLS.
 */
export async function deleteChatSessionAction(
  sessionId: string,
): Promise<DeleteSessionResult> {
  const parsed = sessionIdSchema.safeParse(sessionId);
  if (!parsed.success) {
    return { ok: false, message: "Geçersiz sohbet oturumu kimliği." };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: "Veritabanı yapılandırması tamamlanmamış.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      message: "Bu işlem için oturum açmanız gerekmektedir.",
    };
  }

  const { error } = await supabase
    .from("chat_sessions")
    .delete()
    .eq("id", parsed.data)
    .eq("user_id", user.id);

  if (error) {
    logSafeSecurityEvent("chat_session_delete_failed", {
      code: error.code ?? "db_error",
    });
    return {
      ok: false,
      message: "Sohbet oturumu silinemedi. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/chat");
  return { ok: true, message: "Sohbet oturumu kalıcı olarak silindi." };
}
