import { NextResponse } from "next/server";
import {
  generateJoinToken,
  generateRoomCode,
  getWebRtcRuntimeConfig,
  hashJoinToken,
  ROOM_TOKEN_TTL_MS,
} from "@/lib/consultations/roomSecurity";
import { logSafeSecurityEvent } from "@/lib/security/safeLog";
import {
  isMissingTableError,
  isRlsOrPermissionError,
} from "@/lib/supabase/dbErrors";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { consultationIdSchema } from "@/lib/validations/consultation";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Veritabanı bağlantısı henüz yapılandırılmamış." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { id } = await context.params;
  const parsedId = consultationIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "Geçersiz görüşme kimliği." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Görüşme odasına erişmek için oturum açmanız gerekir." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { data: consultation, error: consultError } = await supabase
    .from("consultation_requests")
    .select("id, user_id, consultation_type, status")
    .eq("id", parsedId.data)
    .eq("user_id", user.id)
    .maybeSingle();

  if (consultError) {
    logSafeSecurityEvent("consultation_room_lookup_failed", {
      code: consultError.code ?? "db_error",
    });
    return NextResponse.json(
      { error: "Görüşme bilgisi doğrulanamadı." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!consultation) {
    logSafeSecurityEvent("consultation_room_unauthorized_or_missing", {
      outcome: "denied",
    });
    return NextResponse.json(
      { error: "Bu görüşme odasına erişim yetkiniz bulunmuyor." },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (
    consultation.consultation_type === "written" ||
    consultation.status === "cancelled" ||
    consultation.status === "completed"
  ) {
    return NextResponse.json(
      { error: "Bu görüşme kaydı canlı sesli/görüntülü oda için uygun değil." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const canJoinLive = consultation.status === "live";
  const roomStatus = canJoinLive ? "live" : "waiting";

  const { data: existingRoom, error: roomFetchError } = await supabase
    .from("consultation_rooms")
    .select("id, room_code")
    .eq("consultation_id", consultation.id)
    .eq("patient_user_id", user.id)
    .maybeSingle();

  const runtimeConfig = getWebRtcRuntimeConfig();

  if (roomFetchError) {
    if (isMissingTableError(roomFetchError)) {
      return NextResponse.json(
        {
          schemaReady: false,
          canJoinLive: false,
          roomStatus: "waiting",
          recordingEnabled: false,
          iceServers: runtimeConfig.iceServers,
          hasSignalingProvider: runtimeConfig.hasSignalingProvider,
          error:
            "consultation_rooms tablosu henüz uygulanmamış. Migration dosyasını uyguladıktan sonra oda token'ı üretilebilir.",
        },
        { status: 200, headers: { "Cache-Control": "no-store" } },
      );
    }

    logSafeSecurityEvent("consultation_room_fetch_failed", {
      code: roomFetchError.code ?? "db_error",
    });
    return NextResponse.json(
      { error: "Görüşme odası hazırlanamadı." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  const roomCode = existingRoom?.room_code ?? generateRoomCode();
  const joinToken = generateJoinToken();
  const joinTokenHash = hashJoinToken(joinToken);
  const expiresAt = new Date(Date.now() + ROOM_TOKEN_TTL_MS).toISOString();

  const { error: upsertError } = await supabase
    .from("consultation_rooms")
    .upsert(
      {
        consultation_id: consultation.id,
        patient_user_id: user.id,
        room_code: roomCode,
        join_token_hash: joinTokenHash,
        token_expires_at: expiresAt,
        room_status: roomStatus,
        recording_enabled: false,
      },
      { onConflict: "consultation_id" },
    );

  if (upsertError) {
    logSafeSecurityEvent("consultation_room_token_issue_failed", {
      code: upsertError.code ?? "db_error",
    });
    return NextResponse.json(
      {
        error: isRlsOrPermissionError(upsertError)
          ? "Bu görüşme odası için yetkiniz doğrulanamadı."
          : "Kısa süreli oda katılım bağlantısı oluşturulamadı.",
      },
      {
        status: isRlsOrPermissionError(upsertError) ? 403 : 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  return NextResponse.json(
    {
      schemaReady: true,
      roomCode,
      joinToken,
      expiresAt,
      roomStatus,
      canJoinLive,
      recordingEnabled: false,
      iceServers: runtimeConfig.iceServers,
      hasSignalingProvider: runtimeConfig.hasSignalingProvider,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
