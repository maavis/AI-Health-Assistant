# Yayına Alma, İzleme ve Bakım Kılavuzu (Faz 10)

Bu belge **AI Health Assistant** uygulamasının **Vercel** üzerinde güvenli biçimde yayına alınması, canlı izlenmesi, yedeklenmesi, geri alınması (rollback) ve periyodik bakımı için standart operasyon prosedürlerini tanımlar.

---

## 1. Ortam İzolasyonu ve Vercel Ortam Değişkenleri

Üretim ve geliştirme ortamları **kesinlikle ayrı Supabase projeleri** kullanmalıdır.

| Değişken | Kapsam | Vercel Ortamı | Not |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | İstemci & Sunucu | Production, Preview | `AI Health Assistant` |
| `NEXT_PUBLIC_APP_URL` | İstemci & Sunucu | Production, Preview | Üretim HTTPS alan adı (`https://...`); `CSP upgrade-insecure-requests` ve Auth callback URL'leri için kullanılır |
| `NEXT_PUBLIC_SUPABASE_URL` | İstemci & Sunucu | Production, Preview | Üretim Supabase proje URL'si (geliştirme projesinden ayrı) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | İstemci & Sunucu | Production, Preview | Üretim Supabase publishable / anon anahtarı |
| `OPENAI_API_KEY` | **Yalnızca Sunucu** | Production, Preview | Şifreli saklanır; **asla** `NEXT_PUBLIC_` öneki almaz |
| `OPENAI_MODEL` | **Yalnızca Sunucu** | Production, Preview | Varsayılan: `gpt-4o-mini` |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yalnızca Sunucu** | Yalnızca gerekirse | Normal akışlarda gerekli değildir; gerekirse yalnızca sunucuda ve şifreli tutulur |

### Supabase Üretim Ön Kontrolleri
1. Tüm SQL migration dosyalarını (`supabase/migrations/` altındaki Faz 3, Faz 4 ve Faz 9 dosyaları) üretim Supabase projesinde sırayla uygulayın.
2. Tüm 5 tabloda (`profiles`, `health_profiles`, `chat_sessions`, `chat_messages`, `health_reports`) RLS'nin etkin olduğunu ve `anon` rolünün tablo erişiminin kapalı olduğunu doğrulayın.
3. **Authentication → URL Configuration** bölümünde:
   - `Site URL`: Üretim `https://...` alan adı
   - `Redirect URLs`: `https://<alan-adiniz>/auth/callback`
4. Üretimde e-posta doğrulaması (`Confirm email`) açık kullanılacaksa saatlik 2 e-posta sınırına takılmamak için Supabase **Custom SMTP** yapılandırın.

---

## 2. Vercel Yayına Alma Prosedürü

1. GitHub deposunu (`maavis/AI-Health-Assistant`) Vercel projesine bağlayın (Framework Preset: **Next.js**).
2. Yukarıdaki ortam değişkenlerini **Project Settings → Environment Variables** üzerinden tanımlayın.
3. `main` dışındaki dallar otomatik olarak **Preview Deployment** üretir; tüm değişiklikler önce CI geçidinden (`.github/workflows/ci.yml`) geçer.
4. `main` dalına birleştirilen ve tüm kontrollerden geçen sürümler **Production** ortamına dağıtılır.

---

## 3. Sağlık Kontrolü (`/api/health`) ve PHI Maskeli İzleme

- **Uptime Kontrolü:** `GET /api/health` veya `HEAD /api/health` uç noktası `HTTP 200` ve yalnızca `{ "status": "ok", "timestamp": "..." }` döner (`Cache-Control: no-store`). Sürüm bilgisi, iç altyapı adresi veya hata yığın izi ifşa etmez.
- **PHI Maskeli Hata İzleme Kuralı:**
  - Sunucu tarafında tüm güvenlik/hata olayları `src/lib/security/safeLog.ts` (`logSafeSecurityEvent`) ile yapılandırılmış olay kodlarıyla kaydedilir.
  - Sağlık profili, semptom metni, ilaç listesi, sohbet içeriği, kullanıcı e-postası, ham `error.message` ve GPS koordinatları loglara veya dış hata izleme servislerine **asla** gönderilmez.
  - İstemci hata sınırları (`src/app/error.tsx`, `src/app/global-error.tsx`) yalnızca `error.digest` bilgisini işler ve kesinti anında bile **Türkiye `112` Acil Çağrı Merkezi** yönlendirmesini görünür tutar.

---

## 4. Veritabanı Yedekleme ve Geri Yükleme

- **Otomatik Yedekleme:** Supabase Dashboard → **Database → Backups** üzerinden günlük yedekleme durumunu kontrol edin (üretim ölçeğinde Point-in-Time Recovery — PITR önerilir).
- **Şema Sürümleme:** Tüm veritabanı değişiklikleri yalnızca `supabase/migrations/` altındaki zaman damgalı SQL dosyalarıyla yönetilir; üretimde manuel şema düzenlemesi yapılmaz.
- **Geri Yükleme Testi:** Yedekten dönüş provası her zaman önce izole bir test/staging projesinde doğrulanır.

---

## 5. Anında Geri Alma (Rollback) Prosedürü

Üretim dağıtımında kritik bir regresyon tespit edilirse:

1. **Vercel Dashboard → Deployments** sekmesini açın.
2. Son bilinen sağlıklı üretim dağıtımının sağ menüsünden **Instant Rollback** seçeneğini çalıştırın.
3. `/api/health` ve ana sayfa HTTP güvenlik başlıklarını doğrulayın.
4. Veritabanı migration geri alma gerekiyorsa yalnızca geriye dönük uyumlu (additive) yeni bir düzeltme migration'ı yazın; veri kaybına yol açacak `DROP TABLE` işlemi yapmayın.

---

## 6. Periyodik Bakım Kontrol Listesi

| Sıklık | Kontrol | Komut / Yöntem |
| --- | --- | --- |
| Her PR / Push | Lint, Typecheck, Birim Testleri, Audit, Build | `.github/workflows/ci.yml` |
| Haftalık | Bağımlılık güvenlik taraması | `npm audit --omit=dev` ve `npm audit` |
| Aylık | Paket güncellemeleri ve Playwright E2E regresyonu | `npm outdated`, `npm test`, `npm run test:e2e` |
| Her sürüm öncesi | İstemci paketi gizli anahtar taraması + 8 acil kategori testi | `npm test` + `.next/static/chunks` kontrolü |

---

## 7. Canlı Duman (Smoke) Testi Kontrol Listesi (Vercel Yayını Sonrası)

Üretim URL'si (`https://<domain>`) açıldıktan sonra sırayla doğrulayın:

- [ ] `GET https://<domain>/api/health` → `200 OK` ve yalnızca `{ status: "ok", timestamp }`
- [ ] Ana sayfa HTTP yanıt başlıklarında `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy` doğrulandı (`X-Powered-By` yok)
- [ ] Kayıt / giriş / çıkış ve 2 farklı kullanıcı ile RLS izolasyonu doğrulandı
- [ ] Yazılı ve sesli giriş ile 8 acil belirti kontrolü ve `112` yönlendirmesi doğrulandı
- [ ] `/facilities` harita + liste + acil servis doğrulama filtresi doğrulandı
- [ ] `/dashboard`, `/reports/new`, `/reports/[id]` ve yazdırma/PDF önizlemesi doğrulandı
- [ ] Preview ortamında Vercel rollback provası doğrulandı
