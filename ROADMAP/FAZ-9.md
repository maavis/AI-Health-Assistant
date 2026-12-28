# FAZ 9 — Sağlık Raporlama, Geçmiş ve Kullanıcı Paneli

**Durum:** Kod & SQL Hazır (Canlı Supabase göçü ve çift-kullanıcı RLS testi bekleniyor)
**Ön Koşullar / Bağımlılıklar:** [FAZ-3.md](./FAZ-3.md), [FAZ-5.md](./FAZ-5.md) ve [FAZ-7.md](./FAZ-7.md) tamamlanmış olmalı
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-8.md](./FAZ-8.md) · Sonraki: [FAZ-10.md](./FAZ-10.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Kullanıcının görüşme geçmişini düzenli biçimde saklamak; hekim görüşmesine hazırlık niteliğinde yapılandırılmış şikâyet raporları üretmek ve kullanıcının geçmiş raporlarını, görüşmelerini ve sağlık özetini yönetebileceği kullanıcı panelini (`/dashboard`) geliştirmek.

## Kapsam

- Yapılandırılmış şikâyet raporları (`health_reports`) veritabanı tablosu ve kullanıcı bazlı RLS politikaları.
- Sohbet oturumundan hekim görüşmesine yardımcı düzenli şikâyet raporu oluşturma servisi (ana şikâyet, başlangıç/süre, bildirilen belirtiler, acil durum bayrağı özeti, profildeki alerji/kronik durum/ilaç bilgisi, doktora sorulabilecek sorular).
- Kullanıcı paneli (`/dashboard`): son görüşmeler, kayıtlı raporlar, sağlık profili özeti ve hızlı işlem bağlantıları.
- Geçmiş raporlarda tarih/kategori filtreleme, arama, detay görüntüleme, yazdırılabilir/PDF çıktıya uygun görünüm (`@media print`) ve onaylı silme.

## Açıklamalı TODO Listesi

- [x] **9.1. Rapor veritabanı şeması ve RLS:** [supabase/migrations/202612210002_phase9_health_reports.sql](../supabase/migrations/202612210002_phase9_health_reports.sql) içinde `health_reports` tablosu (UUID, indeksler, `updated_at` tetikleyicisi, `anon` yetki iptali, `FORCE ROW LEVEL SECURITY` ve ayrı `SELECT`/`INSERT`/`UPDATE`/`DELETE` + `conversation_id` sahiplik RLS politikaları) ve [src/types/database.ts](../src/types/database.ts) güncellemesi eklendi.
- [x] **9.2. Şikâyet raporu üretim servisi:** [src/lib/reports/draftGenerator.ts](../src/lib/reports/draftGenerator.ts), [src/app/api/reports/draft/route.ts](../src/app/api/reports/draft/route.ts), [src/lib/reports/actions.ts](../src/lib/reports/actions.ts), [src/lib/validations/report.ts](../src/lib/validations/report.ts) ve [ChatReportModal.tsx](../src/components/reports/ChatReportModal.tsx) ile uydurmasız taslak üretimi, sohbet ekranından rapor oluşturma ve kullanıcı onaylı kaydetme geliştirildi.
- [x] **9.3. Kullanıcı paneli (`/dashboard`):** [src/app/dashboard/page.tsx](../src/app/dashboard/page.tsx), [DashboardServer.tsx](../src/components/dashboard/DashboardServer.tsx) ve [DashboardSkeleton.tsx](../src/components/dashboard/DashboardSkeleton.tsx) ile `<Suspense>`, `Promise.all` paralel veri yükleme, toplam rapor/son görüşme/profil kartları ve korumalı erişim oluşturuldu.
- [x] **9.4. Rapor geçmişi, arama ve filtreleme:** [ReportHistorySection.tsx](../src/components/dashboard/ReportHistorySection.tsx) ve [src/lib/reports/service.ts](../src/lib/reports/service.ts) ile en yeniden eskiye sıralama, başlık araması (`ILIKE` kaçışlı), tarih aralığı filtresi (`all`/`7d`/`30d`/`90d`), sayfalama, boş durumlar ve 2 adımlı silme onayı eklendi.
- [x] **9.5. Rapor detay, yazdırma ve yönetim:** [src/app/reports/[id]/page.tsx](../src/app/reports/%5Bid%5D/page.tsx), [src/app/reports/new/page.tsx](../src/app/reports/new/page.tsx), [ReportDetailView.tsx](../src/components/reports/ReportDetailView.tsx), [ReportForm.tsx](../src/components/reports/ReportForm.tsx) ve [src/app/globals.css](../src/app/globals.css) (`@media print`) ile 9 bölümlük detay, düzenleme, onaylı silme ve temiz yazdırma/PDF çıktısı eklendi.
- [ ] **9.6. Canlı Supabase ve son doğrulama:** Kod, Zod/filtre/taslak/SQL RLS statik denetimi (`FAZ9_REPORTS_DASHBOARD_AUDIT_OK`), `npm run lint`, `npm run typecheck`, `npm run build` ve `npm audit` geçti; `202612210002_phase9_health_reports.sql` göçünün canlı Supabase projesinde çalıştırılıp 2 kullanıcıyla canlı RLS izolasyon ve CRUD testinin yapılması bekleniyor.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` (App Router, Server Components, `<Suspense>`, `Promise.all`)
- **React** `19.3.1` & **TypeScript** `6.0.3` & **Tailwind CSS** `4.3.5`
- **Supabase PostgreSQL & RLS** ([FAZ-3.md](./FAZ-3.md))
- **OpenAI Yapılandırılmış Özetleme** ([FAZ-4.md](./FAZ-4.md)) + **Tarayıcı Yazdır / PDF (`@media print`)**

## Güvenlik Gereksinimleri

- Tüm `health_reports` kayıtları yalnızca oturum sahibi kullanıcıya özel RLS politikalarıyla korunmalı; rapor ID tahmin edilse bile başka kullanıcı erişememelidir.
- Rapor filtreleme ve arama parametreleri sunucu tarafında beyaz liste ve tip doğrulamasından geçirilmeli, parametreli sorgular kullanılmalıdır.
- Oluşturulan her raporun üstünde açıkça **"Bu belge tıbbi teşhis raporu değildir; hekim görüşmesine hazırlık amacıyla kullanıcı beyanlarından derlenmiştir."** sorumluluk reddi yer almalıdır.
- Rapor içerikleri loglara yazılmamalı, silme işlemleri sunucuda sahip doğrulaması ve istemcide açık onay ile yapılmalıdır.

## Performans Gereksinimleri

- Kullanıcı panelindeki bağımsız sorgular (`profiles`, `chat_sessions`, `health_reports`) `Promise.all` ile paralel yürütülmeli, ağır listeler `<Suspense>` sınırlarıyla ayrıştırılmalıdır.
- Geçmiş görüşme ve rapor listeleri sayfalama (`limit` / `offset` veya cursor) ile sınırlandırılmalıdır.
- Ağır istemci PDF kütüphanesi eklemek yerine temiz CSS `@media print` ile sıfır ek JS maliyetli PDF/yazdırma desteği sağlanmalıdır.

## UX Gereksinimleri

- Kullanıcı paneli gereksiz bilgi kalabalığından uzak durmalı; en önemli 3–4 özet kartı ve net birincil eylemler sunmalıdır.
- Boş rapor geçmişinde "İlk görüşmenizden doktor raporu oluşturun" yönlendirmesi; filtre sonucu boş olduğunda tek tıkla "Filtreleri Temizle" aksiyonu bulunmalıdır.
- Yükleme sırasında içerik kaymasını önleyen iskelet (skeleton) yer tutucular kullanılmalıdır.

## Front-End Tasarım Gereksinimleri

- Dashboard ızgarası mobilde tek sütun, tablette 2 sütun, masaüstünde 3 sütun düzeninde akıcı geçiş yapmalıdır.
- Yazdırılabilir rapor düzeni beyaz zemin, yüksek kontrastlı tipografi ve net bölüm başlıklarıyla kağıt/PDF çıktısında kusursuz okunmalıdır.
- Aktif navigasyon öğesi `aria-current="page"` ile işaretlenmelidir.

## Test Senaryoları

1. **Rapor Üretim ve Kalıcılık Testi:** Bir sohbet oturumundan yapılandırılmış şikâyet raporu oluşturulmalı, sorumluluk reddi damgasını içermeli ve yeniden yüklemede korunmalıdır.
2. **RLS Rapor İzolasyonu Testi:** A kullanıcısı, B kullanıcısının rapor URL'sine doğrudan gittiğinde erişim reddedilmelidir.
3. **Filtre ve Sayfalama Testi:** Geçersiz URL filtre parametreleri uygulamayı çökertmeden güvenli varsayılana dönmelidir.
4. **Yazdırma ve Silme Onayı Testi:** `@media print` görünümü temiz olmalı; rapor silme onaysız gerçekleşmemelidir.
5. **Build & Kalite Testi:** `npm run lint`, `npm run typecheck` ve `npm run build` sıfır hata ile geçmelidir.

## Başarı Kriterleri

- Kullanıcılar geçmiş görüşmelerini ve doktor görüşmesine yardımcı düzenli şikâyet raporlarını tek panelden güvenle yönetebilmektedir.
- Panel hızlı, paralel yüklemeli, erişilebilir ve RLS korumalıdır.
- Rapor çıktısı hekim görüşmesinde doğrudan kullanılabilecek netliktedir.

## Tamamlanma Koşulları

- Faz 9 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- RLS, rapor üretimi ve yazdırma doğrulama kayıtlarının işlenmesi.
- `npm run lint`, `npm run typecheck` ve `npm run build` komutlarının sıfır hata ile geçmesi.

## Doğrulama Sonuçları ve Test Kayıtları

- **Tarih:** 2026-12-21
- **Faz 9 Kod, Güvenlik ve Statik RLS Denetimi (`FAZ9_REPORTS_DASHBOARD_AUDIT_OK`):** Zod rapor/onay ve filtre doğrulaması, ILIKE joker kaçışı, uydurmasız taslak üretimi + Türkçe süre/şiddet/PII maskeleme, SQL `ENABLE`/`FORCE ROW LEVEL SECURITY` + 4 ayrı politika, sunucu tarafı `user_id` zorunluluğu, `@media print` + `print:hidden`, sıfır `console.log`/`dangerouslySetInnerHTML` ve 0 yeni npm paketi doğrulandı.
- **Kod Kalitesi, Derleme ve Güvenlik Taraması:** `npm run lint` (`EXIT=0`, 0 hata, 0 uyarı), `npm run typecheck` (`EXIT=0`), `npm run build` (`EXIT=0` — `/dashboard`, `/reports/new`, `/reports/[id]`, `/api/reports/draft` derlendi), `npm audit` (`found 0 vulnerabilities`).
- **Henüz Canlı Ortamda Doğrulanmayanlar:** `202612210002_phase9_health_reports.sql` göçünün canlı Supabase projesinde çalıştırılması ve 2 farklı kullanıcı hesabı ile gerçek PostgreSQL RLS izolasyon / CRUD testi (madde `9.6` açık bırakılmıştır).
