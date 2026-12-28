import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  isMissingTableError,
  isRlsOrPermissionError,
} from "@/lib/supabase/dbErrors";

const mockGetUser = vi.fn();
const mockFrom = vi.fn();
const mockRevalidatePath = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

vi.mock("@/lib/supabase/env", () => ({
  isSupabaseConfigured: () => true,
}));

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  }),
}));

vi.mock("@/lib/security/safeLog", () => ({
  logSafeSecurityEvent: vi.fn(),
}));

import { POST as joinTokenPost } from "@/app/api/consultations/[id]/join-token/route";
import { PATCH as notificationsPatch } from "@/app/api/notifications/route";
import {
  cancelConsultationRequestAction,
  createConsultationRequestAction,
} from "@/lib/consultations/actions";
import { saveMedicationRemindersAction } from "@/lib/health/measurementsActions";
import {
  createMedicationAction,
  deleteMedicationAction,
  setMedicationActiveAction,
  toggleMedicationLogAction,
} from "@/lib/medications/actions";
import { markNotificationReadAction } from "@/lib/notifications/actions";

const USER_A_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const MED_ID = "11111111-1111-4111-8111-111111111111";
const CONSULT_ID = "22222222-2222-4222-8222-222222222222";
const NOTIF_ID = "33333333-3333-4333-8333-333333333333";

function makeChain(result: { data?: unknown; error?: unknown }) {
  const chain: Record<string, unknown> = {};
  const self = () => chain;
  chain.select = vi.fn(self);
  chain.insert = vi.fn(self);
  chain.update = vi.fn(self);
  chain.upsert = vi.fn(self);
  chain.delete = vi.fn(self);
  chain.eq = vi.fn(self);
  chain.single = vi.fn(async () => result);
  chain.maybeSingle = vi.fn(async () => result);
  chain.then = (
    onFulfilled: (val: unknown) => unknown,
    onRejected?: (err: unknown) => unknown,
  ) => Promise.resolve(result).then(onFulfilled, onRejected);
  return chain;
}

describe("Database Error Classification (RLS vs Missing Table)", () => {
  it("never misclassifies an RLS 42501 error mentioning table name as missing table", () => {
    const rlsError = {
      code: "42501",
      message: 'new row violates row-level security policy for table "medications"',
    };
    expect(isRlsOrPermissionError(rlsError)).toBe(true);
    expect(isMissingTableError(rlsError)).toBe(false);
  });

  it("identifies PGRST205 and 42P01 as missing table / stale schema cache", () => {
    expect(isMissingTableError({ code: "PGRST205", message: "Could not find the table" })).toBe(true);
    expect(isMissingTableError({ code: "42P01", message: "relation does not exist" })).toBe(true);
    expect(isRlsOrPermissionError({ code: "PGRST205", message: "Could not find the table" })).toBe(false);
  });
});

describe("Medications CRUD, Daily Logs & Reminders Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockResolvedValue({ data: { user: { id: USER_A_ID } } });
  });

  it("inserts a medication scoped strictly to the authenticated server user_id", async () => {
    const insertSpy = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockReturnValue({ insert: insertSpy });

    const fd = new FormData();
    fd.set("name", "Tansiyon İlacı");
    fd.set("iconType", "tablet");
    fd.set("purpose", "Rutin tansiyon takibi");
    fd.set("dosage", "5 mg günde 1 kez");
    fd.set("usageInstructions", "Sabah tok karnına");
    fd.append("scheduleSlots", "morning");
    fd.set("scheduleTimes", "08:30");
    fd.set("doctorConfirmed", "on");

    const res = await createMedicationAction({ status: "idle" }, fd);
    expect(res.status).toBe("success");
    expect(mockFrom).toHaveBeenCalledWith("medications");
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: USER_A_ID,
        name: "Tansiyon İlacı",
        dosage: "5 mg günde 1 kez",
      }),
    );
  });

  it("upserts daily medication log bound to authenticated user and detects RLS 42501 denial", async () => {
    const upsertSpy = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockReturnValue({ upsert: upsertSpy });

    const ok = await toggleMedicationLogAction({
      medicationId: MED_ID,
      logDate: "2026-12-28",
      timeSlot: "morning",
      status: "taken",
    });
    expect(ok.status).toBe("success");
    expect(upsertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: USER_A_ID,
        medication_id: MED_ID,
        log_date: "2026-12-28",
        time_slot: "morning",
        status: "taken",
      }),
      { onConflict: "user_id,medication_id,log_date,time_slot" },
    );

    // Cross-user medication_id rejected by Postgres RLS EXISTS policy -> 42501
    mockFrom.mockReturnValue({
      upsert: vi.fn().mockResolvedValue({
        error: {
          code: "42501",
          message: 'new row violates row-level security policy for table "medication_logs"',
        },
      }),
    });
    const denied = await toggleMedicationLogAction({
      medicationId: MED_ID,
      logDate: "2026-12-28",
      timeSlot: "morning",
      status: "taken",
    });
    expect(denied.status).toBe("error");
    expect(denied.message).toMatch(/yetkiniz bulunmuyor/i);
  });

  it("returns error when RLS filters out update/delete to 0 rows", async () => {
    mockFrom.mockReturnValue(makeChain({ data: [], error: null }));

    const upd = await setMedicationActiveAction(MED_ID, false);
    expect(upd.status).toBe("error");
    expect(upd.message).toMatch(/yetkiniz yok/i);

    const del = await deleteMedicationAction(MED_ID);
    expect(del.status).toBe("error");
    expect(del.message).toMatch(/yetkiniz yok/i);
  });

  it("upserts medication reminders for authenticated user and surfaces stale schema errors cleanly", async () => {
    const upsertSpy = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockReturnValue({ upsert: upsertSpy });

    const fd = new FormData();
    fd.set("morningTime", "08:00");
    fd.set("noonTime", "13:00");
    fd.set("eveningTime", "19:00");
    fd.set("nightTime", "22:30");
    fd.set("soundEnabled", "on");
    fd.set("highContrastAlerts", "on");

    const ok = await saveMedicationRemindersAction({ status: "idle" }, fd);
    expect(ok.status).toBe("success");
    expect(upsertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: USER_A_ID,
        morning_time: "08:00",
        sound_enabled: true,
      }),
      { onConflict: "user_id" },
    );

    mockFrom.mockReturnValue({
      upsert: vi.fn().mockResolvedValue({
        error: { code: "PGRST205", message: "Could not find the table" },
      }),
    });
    const stale = await saveMedicationRemindersAction({ status: "idle" }, fd);
    expect(stale.status).toBe("error");
    expect(stale.message).toMatch(/şema önbelleğini/i);
  });
});

describe("Notifications, Consultations & Secure Room Token Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockResolvedValue({ data: { user: { id: USER_A_ID } } });
  });

  it("creates consultation request + honest PHI-free in_app notification without faking live call", async () => {
    const consultChain = makeChain({ data: { id: CONSULT_ID }, error: null });
    const notifInsert = vi.fn().mockResolvedValue({ error: null });

    mockFrom.mockImplementation((table: string) => {
      if (table === "consultation_requests") return consultChain;
      if (table === "notifications") return { insert: notifInsert };
      return makeChain({ data: null, error: null });
    });

    const fd = new FormData();
    fd.set("consultationType", "video");
    fd.set("preferredTimeWindow", "Hafta içi 10:00-12:00");
    fd.set("subject", "Rutin tahlil değerlendirmesi");
    fd.set("complaintSummary", "Son kan tahlili sonuçlarımı doktoruma danışmak istiyorum.");
    fd.set("integrationAcknowledged", "on");

    const res = await createConsultationRequestAction({ status: "idle" }, fd);
    expect(res.status).toBe("success");
    expect(res.createdId).toBe(CONSULT_ID);
    expect(notifInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: USER_A_ID,
        type: "in_app",
        action_url: `/consultations/${CONSULT_ID}/room`,
        related_consultation_id: CONSULT_ID,
      }),
    );
    // Ensure complaint text (PHI) is NEVER embedded into notification body
    const notifPayload = notifInsert.mock.calls[0]?.[0] as { body: string };
    expect(notifPayload.body).not.toContain("kan tahlili");
  });

  it("detects 0-row RLS rejection on markNotificationReadAction, PATCH /api/notifications, and cancelConsultationRequestAction", async () => {
    mockFrom.mockReturnValue(makeChain({ data: [], error: null }));

    const markRes = await markNotificationReadAction(NOTIF_ID);
    expect(markRes.status).toBe("error");

    const cancelRes = await cancelConsultationRequestAction(CONSULT_ID);
    expect(cancelRes.status).toBe("error");

    const patchRes = await notificationsPatch(
      new Request("http://localhost/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_read", id: NOTIF_ID }),
      }),
    );
    expect(patchRes.status).toBe(404);
  });

  it("issues short-lived hashed join token ONLY for owned active consultation with recordingEnabled=false", async () => {
    const roomUpsert = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockImplementation((table: string) => {
      if (table === "consultation_requests") {
        return makeChain({
          data: {
            id: CONSULT_ID,
            user_id: USER_A_ID,
            consultation_type: "video",
            status: "live",
          },
          error: null,
        });
      }
      if (table === "consultation_rooms") {
        return {
          select: vi.fn(() => makeChain({ data: null, error: null })),
          upsert: roomUpsert,
        };
      }
      return makeChain({ data: null, error: null });
    });

    const response = await joinTokenPost(
      new Request(`http://localhost/api/consultations/${CONSULT_ID}/join-token`, {
        method: "POST",
      }),
      { params: Promise.resolve({ id: CONSULT_ID }) },
    );
    expect(response.status).toBe(200);
    const json = (await response.json()) as {
      roomCode: string;
      joinToken: string;
      canJoinLive: boolean;
      recordingEnabled: boolean;
    };
    expect(json.canJoinLive).toBe(true);
    expect(json.recordingEnabled).toBe(false);
    expect(json.roomCode.length).toBeGreaterThanOrEqual(32);

    // Stored DB row MUST contain SHA-256 hash, NEVER plaintext joinToken, and recording_enabled: false
    const storedRow = roomUpsert.mock.calls[0]?.[0] as {
      patient_user_id: string;
      join_token_hash: string;
      recording_enabled: boolean;
    };
    expect(storedRow.patient_user_id).toBe(USER_A_ID);
    expect(storedRow.join_token_hash).not.toBe(json.joinToken);
    expect(storedRow.join_token_hash.length).toBe(64);
    expect(storedRow.recording_enabled).toBe(false);
  });
});
