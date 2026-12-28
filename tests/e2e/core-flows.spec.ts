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
    expect(headers["permissions-policy"]).toContain("camera=(self)");
    expect(headers["permissions-policy"]).toContain("microphone=(self)");
    expect(headers["permissions-policy"]).toContain("geolocation=(self)");
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["strict-transport-security"]).toContain("max-age=63072000");
    expect(headers["x-powered-by"]).toBeUndefined();

    // Brand identity: Şifayı Kaptım + slogan visible and no old brand name
    await expect(page).toHaveTitle(/Şifayı Kaptım/);
    await expect(page.getByText(/Sağlığın hep yanında\./i).first()).toBeVisible();
    const visibleBodyText = await page.evaluate(() => document.body.innerText);
    expect(visibleBodyText).not.toContain("AI Health Assistant");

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

    const notificationsApi = await request.get("/api/notifications");
    expect(notificationsApi.status()).toBe(401);

    const joinTokenApi = await request.post(
      "/api/consultations/11111111-1111-4111-8111-111111111111/join-token",
    );
    expect(joinTokenApi.status()).toBe(401);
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

  test("redesigned elder-friendly hub exposes 9 sections, text-size controls, and new service routes without horizontal overflow", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /bugün kendinizi nasıl hissediyorsunuz/i,
      }),
    ).toBeVisible();

    // Text size accessibility control toggles root attribute cleanly
    await page
      .getByRole("button", { name: "Büyük yazı boyutu", exact: true })
      .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-text-size",
      "large",
    );

    const overflowAfterLarge = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflowAfterLarge).toBe(false);

    // Health services page (Pharmacies, ASM, Doctors)
    await page.goto("/services");
    await expect(
      page.getByRole("heading", { level: 1, name: /Yakınımdaki Sağlık Hizmetleri/i }),
    ).toBeVisible();
    await expect(
      page.getByText(/tahmini nöbetçi eczane bilgisi gösterilmemektedir/i),
    ).toBeVisible();

    // Medications & Online Consultation pages render cleanly with safety guidance
    await page.goto("/medications");
    await expect(
      page.getByRole("heading", { level: 1, name: /İlaçlarım ve Reçetelerim/i }),
    ).toBeVisible();

    await page.goto("/consultations");
    await expect(
      page.getByRole("heading", { level: 1, name: /Online Doktor Görüşmesi/i }),
    ).toBeVisible();

    // Notifications center and pre-call camera/mic consent preview
    await page.goto("/notifications");
    await expect(
      page.getByRole("heading", { level: 1, name: /Bildirimler ve Hatırlatıcılar/i }),
    ).toBeVisible();

    await page.goto("/consultations/preview");
    await expect(
      page.getByText("Doktorunuzla görüntülü görüşmeye hazırlanıyorsunuz."),
    ).toBeVisible();
    await expect(
      page.getByText("Kameranızı açmak ister misiniz?"),
    ).toBeVisible();
    await page.getByRole("button", { name: "Kamera Olmadan Devam Et" }).click();
    await page.getByRole("button", { name: "Bekleme Odasına Geç" }).click();
    await expect(
      page.getByRole("button", { name: "Görüşmeye Katıl" }),
    ).toBeDisabled();

    // Health Status (Charts), Duty Pharmacies (Zero-Guess), and Delivery DEMO pages
    await page.goto("/health-status");
    await expect(
      page.getByRole("heading", { level: 1, name: /Sağlık Durumum/i }),
    ).toBeVisible();

    await page.goto("/duty-pharmacies");
    await expect(
      page.getByRole("heading", { level: 1, name: /Nöbetçi Eczaneler/i }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Bölgeyi Kontrol Et/i }).click();
    await expect(
      page.getByText(/tahmini eczane listesi veya doğrulanmamış nöbet/i),
    ).toBeVisible();

    await page.goto("/delivery");
    await expect(
      page.getByRole("heading", { level: 1, name: /Teslimat Takibi/i }),
    ).toBeVisible();
    await expect(page.getByText("DEMO SİMÜLASYON").first()).toBeVisible();
    await page.getByRole("button", { name: /Sonraki Demo Aşaması/i }).click();
    await expect(
      page.getByRole("heading", { name: /Kurye Görevlendirildi \(DEMO\)/i }),
    ).toBeVisible();

    const overflowOnDelivery = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflowOnDelivery).toBe(false);
  });

  test("preserves WCAG AA readable dark text on warm cream surfaces even when OS prefers dark color scheme", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });

    for (const route of [
      "/",
      "/login",
      "/register",
      "/reset-password",
      "/facilities",
      "/services",
      "/medications",
      "/health-status",
      "/consultations",
      "/consultations/preview",
      "/notifications",
      "/duty-pharmacies",
      "/delivery",
    ]) {
      await page.goto(route);

      const whiteOnLightViolations = await page.evaluate(() => {
        function parseRgb(str: string): [number, number, number, number] | null {
          const m = str.match(
            /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)/,
          );
          if (!m) return null;
          return [
            Number(m[1]),
            Number(m[2]),
            Number(m[3]),
            m[4] !== undefined ? Number(m[4]) : 1,
          ];
        }
        function luminance(r: number, g: number, b: number): number {
          const toLin = (c: number) => {
            const s = c / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
        }
        function effectiveBg(el: Element): [number, number, number] {
          let cur: Element | null = el;
          while (cur) {
            const bg = parseRgb(getComputedStyle(cur).backgroundColor);
            if (bg && bg[3] > 0.5) return [bg[0], bg[1], bg[2]];
            cur = cur.parentElement;
          }
          return [247, 243, 234]; // #F7F3EA body cream fallback
        }

        const bad: string[] = [];
        const nodes = document.querySelectorAll(
          "h1,h2,h3,h4,p,a,button,label,span,li,dt,dd",
        );
        for (const el of nodes) {
          const rect = el.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) continue;
          const style = getComputedStyle(el);
          if (style.visibility === "hidden" || style.opacity === "0") continue;
          const directText = Array.from(el.childNodes)
            .filter((n) => n.nodeType === Node.TEXT_NODE)
            .map((n) => n.textContent?.trim() ?? "")
            .join("");
          if (!directText) continue;

          const fg = parseRgb(style.color);
          if (!fg) continue;
          const bg = effectiveBg(el);
          const l1 = luminance(fg[0], fg[1], fg[2]);
          const l2 = luminance(bg[0], bg[1], bg[2]);
          const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          if (ratio < 4.0) {
            bad.push(
              `${el.tagName}("${directText.slice(0, 28)}") ratio=${ratio.toFixed(2)} fg=${style.color} bg=rgb(${bg.join(",")})`,
            );
          }
        }
        return bad;
      });

      expect(
        whiteOnLightViolations,
        `Low-contrast text found on ${route}: ${whiteOnLightViolations.join(" | ")}`,
      ).toEqual([]);
    }
  });
});
