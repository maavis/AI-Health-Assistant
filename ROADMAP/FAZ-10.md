# FAZ 10 — Test, Performans, Yayına Alma ve Bakım

**Durum:** Test, Güvenlik & CI Hazır (Vercel Canlı Yayını ve Duman Testi Bekliyor)
**Ön Koşullar / Bağımlılıklar:** [FAZ-1.md](./FAZ-1.md)–[FAZ-9.md](./FAZ-9.md) tamamlanmış olmalı
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-9.md](./FAZ-9.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Tüm uygulamanın fonksiyonel, güvenlik, performans ve erişilebilirlik testlerini tamamlamak; CI/CD otomasyonunu kurmak, uygulamayı Vercel üzerinde güvenli biçimde yayına almak ve sürdürülebilir hata izleme ile bakım süreçlerini oluşturmak.

## Kapsam

- Otomatik birim/bileşen testleri (Vitest & Testing Library) ve uçtan uca (E2E) kullanıcı yolculuğu testleri (Playwright).
- Kapsamlı güvenlik denetimi: `Content-Security-Policy` (CSP), `Strict-Transport-Security` (HSTS), `npm audit`, RLS tam gözden geçirmesi ve istemci derlemesinde gizli anahtar taraması.
- Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) ve WCAG 2.1 AA erişilebilirlik denetimi/iyileştirmeleri.
- GitHub Actions CI boru hattı (`lint`, `typecheck`, `test`, `build`).
- Vercel üretim ve ön-izleme (preview) ortamı kurulumu, `/api/health` sağlık kontrolü uç noktası, PHI maskeli hata izleme, yedekleme ve bakım/geri alma (rollback) prosedürü.

## Açıklamalı TODO Listesi

- [x] **10.1. Test altyapısı kurulumu:** `vitest@5.1.2`, `@vitejs/plugin-react@6.4.0`, `jsdom@31.3.0`, `@testing-library/react@16.3.3`, `@testing-library/jest-dom@8.0.0` ve `@playwright/test@1.66.1` kuruldu; `vitest.config.mts`, `playwright.config.ts`, `tests/setup.ts` ile `package.json` (`test`, `test:watch`, `test:e2e`) komutları eklendi ve [TECH_STACK.md](../TECH_STACK.md) güncellendi.
- [x] **10.2. Fonksiyonel birim ve entegrasyon testleri:** `tests/unit/` altında 6 test dosyasında **41 otomatik test** (doğrulama şemaları, open redirect & rate limit, Türkçe NLP temizleme, 8 acil belirti kategorisi motoru + `STROKE_SIGNS` Türkçe ifade iyileştirmesi, Haversine mesafe & katı `emergency=yes` doğrulaması, rapor taslak üreteci & guardrail korumaları, `EmergencyAlertCard` & `MedicalDisclaimerBanner` bileşen testleri) yazılıp %100 geçirildi.
- [x] **10.3. Uçtan uca (E2E) test paketi:** `tests/e2e/core-flows.spec.ts` altında masaüstü ve mobil (`375x812`) Chromium profillerinde **12 E2E testi** (ana sayfa güvenlik başlıkları/tek `<h1>`/sıfır yatay taşma, `/api/health`, yetkisiz rota/API `401`/yönlendirme koruması, `/register` erişilebilirlik/doğrulama, `/facilities` manuel ilçe araması + doğrulanmış acil servis etiketi, özel Türkçe `not-found.tsx` + `112` yönlendirmesi) üretim sunucusuna karşı %100 geçirildi.
- [x] **10.4. Güvenlik sıkılaştırma denetimi:** `next.config.ts` içine sıkı `Content-Security-Policy` (CSP), `Cross-Origin-Opener-Policy` ve üretimde `Strict-Transport-Security` (HSTS) eklendi; 3 SQL migration dosyasının tamamında RLS + `REVOKE ALL FROM anon` + CRUD politikaları doğrulandı; istemci JS paketinde (`25` chunk, `1024 KB` toplam) `0` gizli anahtar sızıntısı ve `npm audit --omit=dev` / `npm audit` üzerinde `0` güvenlik açığı teyit edildi.
- [x] **10.5. Performans ve erişilebilirlik iyileştirmesi:** `src/app/error.tsx`, `src/app/global-error.tsx` ve `src/app/not-found.tsx` sakin Türkçe ve sürekli görünür `112` yönlendirmesiyle eklendi; `src/app/layout.tsx` içine `metadataBase`, Open Graph/Twitter metadata ve klavye için "Ana içeriğe atla" bağlantısı eklendi; `src/app/globals.css` içine küresel `prefers-reduced-motion` kuralı eklendi; masaüstü ve `375px` mobilde yatay taşma olmadığı Playwright ile doğrulandı.
- [x] **10.6. CI/CD ve sağlık kontrolü:** Hassas bilgi sızdırmayan `GET`/`HEAD /api/health` uç noktası (`src/app/api/health/route.ts`, `src/proxy.ts` dışında bırakılarak düşük gecikmeli) ve `.github/workflows/ci.yml` (`lint`, `typecheck`, `test`, `npm audit --omit=dev`, `build`) eklendi.
- [ ] **10.7. Vercel yayına alma, izleme ve bakım planı:** [docs/DEPLOYMENT_AND_MAINTENANCE.md](../docs/DEPLOYMENT_AND_MAINTENANCE.md) yayına alma, PHI maskeli izleme, yedekleme, rollback ve bakım kılavuzu hazırlandı; kullanıcı onayıyla gerçek Vercel dağıtımı, canlı HTTPS duman testi, üretim Lighthouse ölçümü ve preview rollback provası bekleniyor.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` & **ESLint** `9.39.5` & **TypeScript** `6.0.3`
- **Vitest & Testing Library** (Faz 10'da kurulacak — birim/bileşen testleri)
- **Playwright** (Faz 10'da kurulacak — E2E testleri)
- **GitHub Actions** (Faz 10'da eklenecek — CI otomasyonu)
- **Vercel** (Faz 10'da yapılandırılacak — üretim barındırma ve dağıtım)
- **Lighthouse / Web Vitals** (Performans ve erişilebilirlik ölçümü)

## Güvenlik Gereksinimleri

- Üretim gizli anahtarları (`OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) yalnızca Vercel'in şifreli Environment Variables yöneticisinde saklanmalı, geliştirme ve üretim Supabase projeleri kesinlikle izole edilmelidir.
- Sıkı `Content-Security-Policy` (CSP) ve `Strict-Transport-Security` (HSTS) başlıkları canlı yanıtlarda doğrulanmalıdır.
- Hata izleme aracına gönderilen olaylarda sağlık verileri (PHI), e-posta, mesaj gövdesi ve konum koordinatları maskelenmeli/filtrelenmelidir.
- `/api/health` uç noktası sürüm detayı, iç altyapı adresi veya hata yığın izi ifşa etmemelidir.
- Kullanıcı onayı olmadan Vercel dağıtımı veya GitHub `push` işlemi yapılmamalıdır.

## Performans Gereksinimleri

- Hedef üretim Core Web Vitals eşikleri: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`.
- Statik sayfalar CDN üzerinden önbelleklenmeli, dinamik API yanıt süreleri ve soğuk başlangıç gecikmeleri izlenmelidir.
- İstemci paketinde gereksiz büyük bağımlılık veya sunucu kodu sızıntısı bulunmamalıdır.

## UX Gereksinimleri

- Tüm küresel hata sınırları (`error.tsx`, `global-error.tsx`), bulunamadı sayfaları (`not-found.tsx`) ve yükleme ekranları (`loading.tsx`) sakin, tutarlı Türkçe mesajlarla çalışmalıdır.
- Bakım veya kesinti durumunda bile acil sağlık durumlarında `112` yönlendirme bilgisi görünür kalmalıdır.

## Front-End Tasarım Gereksinimleri

- Tüm sayfalarda WCAG 2.1 AA kontrast (`>= 4.5:1`), tek `<h1>` kuralı, odak yönetimi ve `prefers-reduced-motion` uyumu doğrulanmalıdır.
- Üretim ortamında favicon, Open Graph metadata ve mobil ikonlar tüm ana tarayıcılarda test edilmelidir.

## Test Senaryoları

1. **Otomatik Birim ve Entegrasyon Testleri:** Tüm test paketi (8 acil kategori motoru ve Türkçe NLP dahil) %100 geçmelidir.
2. **E2E Regresyon Testleri:** Ana kullanıcı yolculukları masaüstü ve mobil profillerde hatasız tamamlanmalıdır.
3. **CI Geçit Testi:** Hatalı tip, lint veya kırık test içeren bir değişiklik CI tarafından engellenmelidir.
4. **Canlı Duman (Smoke) ve Güvenlik Başlığı Testi:** Vercel üretim URL'sinde ana sayfa, giriş, sohbet, acil yönlendirme, kuruluş arama, raporlama, `/api/health` ve HTTP güvenlik başlıkları doğrulanmalıdır.
5. **Geri Alma (Rollback) Provası:** Vercel önceki dağıtıma anında dönüş prosedürü ön-izleme ortamında doğrulanmalıdır.

## Başarı Kriterleri

- Tüm otomatik testler, güvenlik denetimleri, Core Web Vitals ve WCAG 2.1 AA hedefleri doğrulanmıştır.
- Uygulama Vercel üzerinde kararlı, izlenebilir ve güvenli biçimde yayındadır.
- Bakım, yedekleme ve geri alma süreçleri yazılı ve tekrarlanabilir durumdadır.

## Tamamlanma Koşulları

- Faz 10 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- Test, Lighthouse, güvenlik ve canlı duman testi sonuçlarının kaydedilmesi.
- [TECH_STACK.md](../TECH_STACK.md) son sürüm güncellemesi, `v1.0.0` sürüm notu ve `npm run lint`, `npm run typecheck`, `npm run build` onayı.

## Doğrulama Kaydı (2026-12-28)

- `npm run lint` → **PASS** (`0` hata, `0` uyarı)
- `npm run typecheck` → **PASS** (`0` hata)
- `npm test` (Vitest) → **PASS** (`6/6` dosya, `41/41` test; ek olarak `STROKE_SIGNS` Türkçe ifade eksikliği tespit edilip giderildi)
- `npm run build` → **PASS** (`19` rota, `13/13` statik sayfa)
- `npm run test:e2e` (Playwright) → **PASS** (`12/12` test — masaüstü + `375px` mobil Chromium)
- `npm audit --omit=dev` ve `npm audit` → **PASS** (`0` güvenlik açığı)
- İstemci JS paketi gizli anahtar taraması (`.next/static/chunks`, `25` dosya / `1024 KB`) → **PASS** (`0` sızıntı)
- SQL migration RLS statik denetimi (3 migration) → **PASS** (tüm tablolarda `ENABLE RLS`, `REVOKE anon`, ayrı CRUD politikaları)
- **Bekleyen canlı adımlar (`10.7`):** Kullanıcı onayıyla Vercel ortam değişkenleri + canlı dağıtım, canlı HTTPS duman testi, üretim Lighthouse ölçümü ve rollback provası.
