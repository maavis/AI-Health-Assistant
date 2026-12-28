import { expect, test } from "@playwright/test";

test.describe("Core Public, Security, A11y & Facilities Flows", () => {
  test("home page renders cleanly with security headers, single h1, skip link, and zero horizontal overflow", async ({
    page,
  }) => {
    const response = await page.goto("/");
    expect(response).not.toBeNull();
    expect(response?.status()).toBe(200);

    const headers = response?.headers() ?? {};
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("microphone=(self)");
    expect(headers["permissions-policy"]).toContain("geolocation=(self)");
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["strict-transport-security"]).toContain("max-age=63072000");
    expect(headers["x-powered-by"]).toBeUndefined();

    // WCAG 2.1 AA: single <h1> and skip-to-content link
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('a[href="#main-content"]')).toHaveCount(1);
    await expect(page.locator("main#main-content")).toHaveCount(1);

    // Zero horizontal overflow (critical on 375px mobile viewport)
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test("health endpoint returns 200 OK without leaking internal metadata", async ({
    request,
  }) => {
    const res = await request.get("/api/health");
    expect(res.status()).toBe(200);
    expect(res.headers()["cache-control"]).toContain("no-store");

    const body = (await res.json()) as Record<string, unknown>;
    expect(body.status).toBe("ok");
    expect(typeof body.timestamp).toBe("string");
    expect(Object.keys(body).sort()).toEqual(["status", "timestamp"]);
  });

  test("protected pages redirect unauthenticated users to /login and protected APIs return 401", async ({
    page,
    request,
  }) => {
    for (const protectedPath of [
      "/profile",
      "/dashboard",
      "/chat",
      "/reports/new",
    ]) {
      await page.goto(protectedPath);
      await expect(page).toHaveURL(/\/login\?/);
      expect(page.url()).toContain("reason=session_required");
    }

    const chatApi = await request.post("/api/assistant/chat", {
      data: { message: "Merhaba" },
    });
    expect(chatApi.status()).toBe(401);

    const draftApi = await request.post("/api/reports/draft", {
      data: { conversationId: "11111111-1111-4111-8111-111111111111" },
    });
    expect(draftApi.status()).toBe(401);
  });

  test("register page has accessible labels and validates empty submission", async ({
    page,
  }) => {
    await page.goto("/register");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.getByLabel(/Ad Soyad/i)).toBeVisible();
    await expect(page.getByLabel(/E-posta adresi/i)).toBeVisible();

    await page.getByRole("button", { name: /Hesap Oluştur/i }).click();
    await expect(
      page.getByText(/Lütfen formdaki eksiklikleri düzeltin/i),
    ).toBeVisible();
  });

  test("facilities page supports manual province/district search, emergency 112 notice, and strict ER labels", async ({
    page,
  }) => {
    await page.route("**/api/facilities/nearby", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          center: { lat: 40.9909, lng: 29.0293 },
          radiusMeters: 5000,
          category: "emergency",
          fetchedAt: "2026-12-28T09:00:00.000Z",
          source: "OpenStreetMap / Overpass API",
          attribution: "© OpenStreetMap katkıda bulunanları (ODbL)",
          emergencyVerificationNote:
            "Acil servis etiketi yalnızca OpenStreetMap kaynağında açıkça emergency=yes olarak doğrulanan kurumlar için gösterilir.",
          facilities: [
            {
              id: "osm-node-1",
              name: "Kadıköy Doğrulanmış Acil Hastanesi",
              type: "emergency",
              typeLabel: "Acil Servis (Doğrulandı)",
              hasVerifiedEmergency: true,
              coords: { lat: 40.992, lng: 29.031 },
              distanceMeters: 210,
              distanceLabel: "210 m",
              address: "Kadıköy, İstanbul",
              phone: null,
              openingHours: "24/7",
              directionsUrl: "https://www.openstreetmap.org/",
            },
          ],
        }),
      });
    });

    await page.goto("/facilities?category=emergency");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('a[href="tel:112"]').first()).toBeVisible();

    await page.getByRole("button", { name: /İlçe Çevresinde Ara/i }).click();
    const facilitiesList = page.getByRole("list", {
      name: /Yakındaki sağlık kuruluşları/i,
    });
    await expect(
      facilitiesList.getByText("Kadıköy Doğrulanmış Acil Hastanesi"),
    ).toBeVisible();
    await expect(
      facilitiesList.getByText("Acil Servis (Doğrulandı)"),
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test("unknown route renders custom Turkish 404 page with 112 emergency guidance", async ({
    page,
  }) => {
    const response = await page.goto("/olmayan-test-rotasi-faz10");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: /Aradığınız sayfa bulunamadı/i }),
    ).toBeVisible();
    await expect(page.locator('a[href="tel:112"]').first()).toBeVisible();
  });
});
