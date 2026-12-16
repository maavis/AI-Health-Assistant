# FAZ 9 — Sağlık Raporlama, Geçmiş ve Kullanıcı Paneli

**Durum:** Planlandı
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

- [ ] **9.1. Rapor veritabanı şeması ve RLS:** `health_reports` tablosunun (oturum ilişkisi, yapılandırılmış JSONB özet alanları, oluşturulma tarihi, `user_id` indeksi) ve katı RLS politikalarının SQL göçüyle eklenmesi.
- [ ] **9.2. Şikâyet raporu üretim servisi:** Seçilen sohbet oturumundan hekim görüşmesine yardımcı, teşhis iddiası içermeyen yapılandırılmış rapor üreten sunucu servisinin (`src/lib/reports/`) geliştirilmesi.
- [ ] **9.3. Kullanıcı paneli (`/dashboard`):** Paralel sunucu sorguları (`Promise.all`) ve `<Suspense>` sınırlarıyla son görüşmeler, rapor sayısı, profil durumu ve hızlı erişim kartlarının oluşturulması.
- [ ] **9.4. Rapor geçmişi, arama ve filtreleme:** Rapor listeleme, URL arama parametreleriyle (`searchParams`, sunucu tarafı doğrulamalı) tarih/durum filtreleme ve sayfalama eklenmesi.
- [ ] **9.5. Rapor detay, yazdırma ve yönetim:** Tekil rapor görüntüleme, temiz hekim görüşmesi yazdırma görünümü (`@media print`), kişisel not düzenleme ve onaylı rapor silme akışlarının eklenmesi.
- [ ] **9.6. Doğrulama ve faz kapanışı:** RLS izolasyonu, yazdırma görünümü, boş/hata durumları ve `npm run lint`, `npm run typecheck`, `npm run build` testlerinin kaydedilmesi.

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
