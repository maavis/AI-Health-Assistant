# Şifayı Kaptım — Proje Yol Haritası (ROADMAP)

Bu dosya, **Şifayı Kaptım** (*"Sağlığın hep yanında."*) projesinin **10 fazlı** yüksek seviyeli özetidir. Token dostu geliştirme prensibi gereği ayrıntılı TODO listeleri, teknik kriterler ve test senaryoları her fazın kendi dosyasında tutulur.

## Token Dostu Çalışma Kuralı

- Her geliştirme görevinde **yalnızca aktif fazın dosyası** (`FAZ-X.md`) bağlama alınır.
- Tamamlanan görevler ilgili faz dosyasındaki TODO listesinde `- [x]` olarak işaretlenir.
- Faz tamamlandığında doğrulama çıktıları ve test kayıtları ilgili faz dosyasına, yeni paket sürümleri ise [TECH_STACK.md](../TECH_STACK.md) dosyasına işlenir.

## 10 Fazlık Yol Haritası

| Faz | Başlık | Bağımlılık / Ön Koşul | Durum | Doküman |
| --- | --- | --- | --- | --- |
| **Faz 1** | Proje Analizi ve Gereksinimlerin Belirlenmesi | — | Tamamlandı | [FAZ-1.md](./FAZ-1.md) |
| **Faz 2** | Proje Altyapısı ve Geliştirme Ortamının Kurulması | [Faz 1](./FAZ-1.md) | Tamamlandı | [FAZ-2.md](./FAZ-2.md) |
| **Faz 3** | Veritabanı, Kullanıcı Yönetimi ve Güvenlik | [Faz 2](./FAZ-2.md) | Kod & SQL Hazır (Canlı Test Bekliyor) | [FAZ-3.md](./FAZ-3.md) |
| **Faz 4** | Yapay Zekâ Entegrasyonu ve Sağlık Asistanı Motoru | [Faz 3](./FAZ-3.md) | Kod & SQL Hazır (Canlı Test Bekliyor) | [FAZ-4.md](./FAZ-4.md) |
| **Faz 5** | Akıllı Sohbet Arayüzü ve Kullanıcı Etkileşimi | [Faz 4](./FAZ-4.md) | Tamamlandı (Canlı Test Bekliyor) | [FAZ-5.md](./FAZ-5.md) |
| **Faz 6** | Sesli Giriş ve Doğal Dil İşleme | [Faz 5](./FAZ-5.md) | Tamamlandı | [FAZ-6.md](./FAZ-6.md) |
| **Faz 7** | Acil Durum Belirti Kontrol ve Yönlendirme Sistemi | [Faz 5](./FAZ-5.md) | Tamamlandı | [FAZ-7.md](./FAZ-7.md) |
| **Faz 8** | Konum Tabanlı Sağlık Kuruluşu Bulma | [Faz 2](./FAZ-2.md), [Faz 7](./FAZ-7.md) | Tamamlandı | [FAZ-8.md](./FAZ-8.md) |
| **Faz 9** | Sağlık Raporlama, Geçmiş ve Kullanıcı Paneli | [Faz 3](./FAZ-3.md), [Faz 5](./FAZ-5.md), [Faz 7](./FAZ-7.md) | Kod & SQL Hazır (Canlı RLS Testi Bekliyor) | [FAZ-9.md](./FAZ-9.md) |
| **Faz 10** | Test, Performans, Yayına Alma ve Bakım | [Faz 1](./FAZ-1.md)–[Faz 9](./FAZ-9.md) | Test, Güvenlik & CI Hazır (Vercel Yayını Bekliyor) | [FAZ-10.md](./FAZ-10.md) |

## İlgili Temel Dokümanlar

- [docs/GEREKSINIM_ANALIZI.md](../docs/GEREKSINIM_ANALIZI.md) — Kullanıcı senaryoları, fonksiyonel/teknik gereksinimler ve sistem/veri mimarisi diyagramları
- [docs/DEPLOYMENT_AND_MAINTENANCE.md](../docs/DEPLOYMENT_AND_MAINTENANCE.md) — Vercel yayına alma, PHI maskeli izleme, yedekleme, rollback ve bakım kılavuzu
- [supabase/migrations/202612280001_medications_and_consultations.sql](../supabase/migrations/202612280001_medications_and_consultations.sql) — İlaç takibi (`medications`, `medication_logs`) ve online görüşme talep (`consultation_requests`) RLS şeması
- [supabase/migrations/202612280002_health_measurements_and_reminders.sql](../supabase/migrations/202612280002_health_measurements_and_reminders.sql) — Sağlık ölçümleri (`health_measurements`) ve ilaç hatırlatma ayarları (`medication_reminders`) RLS şeması
- [supabase/migrations/202612280003_notifications_and_live_consultations.sql](../supabase/migrations/202612280003_notifications_and_live_consultations.sql) — Bildirim merkezi (`notifications`, `notification_preferences`) ve şifreli görüşme odası (`consultation_rooms`) RLS şeması
- [AGENTS.md](../AGENTS.md) — Antigravity ve AI geliştirme ilkeleri (Security, Performance, UX, Front-End Design)
- [TECH_STACK.md](../TECH_STACK.md) — Kurulu ve planlanan teknolojilerin kesin sürüm envanteri
- [PROJE_MAKALESI.md](../PROJE_MAKALESI.md) — Problem tanımı, çözüm mimarisi, hedef kitle ve kazanımlar
- [README.md](../README.md) — Yerel kurulum, komutlar ve GitHub / Conventional Commits rehberi
