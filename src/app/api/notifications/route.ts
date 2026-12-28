import { NextResponse } from "next/server";
import { z } from "zod";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import { isMissingTableError } from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const patchBodySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("mark_read"),
    id: z.string().uuid("Geçersiz bildirim kimliği."),
  }),
  z.object({
    action: z.literal("mark_all_read"),
  }),
]);

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Veritabanı bağlantısı yapılandırılmamış." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Bildirimleri görüntülemek için oturum açmanız gerekir." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { data, error } = await supabase
    .from("notifications")
    .select(
      "id, type, title, body, action_url, related_consultation_id, is_read, read_at, created_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    if (isMissingTableError(error)) {
      return NextResponse.json(
        { unreadCount: 0, notifications: [], schemaReady: false },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }
    logSafeSecurityEvent("api_notifications_get_failed", {
      code: error.code ?? "db_error",
    });
    return NextResponse.json(
      { error: "Bildirimler şu anda alınamadı." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  const notifications = data ?? [];
  const unreadCount = notifications.filter((item) => !item.is_read).length;

  return NextResponse.json(
    { unreadCount, notifications, schemaReady: true },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Veritabanı bağlantısı yapılandırılmamış." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Yetkisiz erişim." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Geçersiz istek gövdesi." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = patchBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Geçersiz bildirim işlemi." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const nowIso = new Date().toISOString();

  if (parsed.data.action === "mark_read") {
    const { data, error } = await supabase
      .from("notifications")
      .update({ is_read: true, read_at: nowIso })
      .eq("id", parsed.data.id)
      .eq("user_id", user.id)
      .select("id");

    if (error) {
      logSafeSecurityEvent("api_notifications_patch_failed", {
        code: error.code ?? "db_error",
      });
      return NextResponse.json(
        { error: "Bildirim güncellenemedi." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: "Bildirim bulunamadı veya bu işlem için yetkiniz yok." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      { ok: true },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: nowIso })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) {
    logSafeSecurityEvent("api_notifications_mark_all_failed", {
      code: error.code ?? "db_error",
    });
    return NextResponse.json(
      { error: "Bildirimler güncellenemedi." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
