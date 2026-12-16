# FAZ 1 — Proje Analizi ve Gereksinimlerin Belirlenmesi

**Durum:** Tamamlandı
**Ön Koşullar / Bağımlılıklar:** Yok (Başlangıç fazı)
**Gezinme:** [ROADMAP](./ROADMAP.md) · Sonraki: [FAZ-2.md](./FAZ-2.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

AI Health Assistant projesinin amacını, hedef kitlesini, ürün kapsamını, temel kullanıcı senaryolarını, fonksiyonel ve teknik gereksinimlerini netleştirmek; sistem mimarisini, etik/tıbbi güvenlik sınırlarını ve 10 fazlık geliştirme planını hazırlamak.

## Kapsam

- Problem tanımı, projenin amacı, hedef kitle ve toplumsal/teknik kazanımların belgelenmesi ([PROJE_MAKALESI.md](../PROJE_MAKALESI.md)).
- Kullanıcı personaları, kullanım senaryoları (`UC-01`–`UC-08`), fonksiyonel/teknik gereksinimler (`FR`/`NFR`), 8 acil belirti kategorisi analizi ve sistem/veri mimarisi diyagramlarının hazırlanması ([docs/GEREKSINIM_ANALIZI.md](../docs/GEREKSINIM_ANALIZI.md)).
- Fonksiyonel ve teknik gereksinimlerin (sohbet, Türkçe sesli giriş, 8 acil belirti kategorisi ve Türkiye 112 yönlendirmesi, konum tabanlı sağlık kuruluşu bulma, doktor görüşmesine yönelik sağlık raporları) tanımlanması.
- Yüksek seviyeli sistem mimarisi ve veri gizliliği ilkelerinin belirlenmesi.
- 10 fazlık token dostu yol haritasının ([ROADMAP.md](./ROADMAP.md), `FAZ-1.md`–`FAZ-10.md`) ve AI geliştirme kurallarının ([AGENTS.md](../AGENTS.md), `.cursor/rules/`) hazırlanması.

## Açıklamalı TODO Listesi

- [x] **1.1. Problem, amaç ve hedef kitle analizi:** Bireysel sağlık takibi, bilgi kirliliği, acil yönlendirme ihtiyacı ve hedef kullanıcı profillerinin [PROJE_MAKALESI.md](../PROJE_MAKALESI.md) içinde tanımlanması.
- [x] **1.2. Fonksiyonel gereksinimlerin belirlenmesi:** Yazılı sohbet, sesli şikâyet girişi, AI'dan bağımsız 8 acil belirti kontrolü (`112`), harita tabanlı sağlık kuruluşu bulma ve doktor raporu gereksinimlerinin kapsam altına alınması.
- [x] **1.3. Teknik mimari ve teknoloji planı:** Next.js App Router, React, TypeScript, Tailwind CSS, Supabase, OpenAI API, Web Speech API ve harita/konum katmanlarının [TECH_STACK.md](../TECH_STACK.md) içinde kurulu/planlanan ayrımıyla belgelenmesi.
- [x] **1.4. Etik, gizlilik ve tıbbi sınır kuralları:** Teşhis/reçete yasağı, PHI koruması, RLS ve acil yönlendirme ilkelerinin [.cursor/rules/security.mdc](../.cursor/rules/security.mdc) ve [AGENTS.md](../AGENTS.md) içinde bağlayıcı kural haline getirilmesi.
- [x] **1.5. 10 fazlık geliştirme planı:** Fazların mantıklı sırası, bağımlılıkları, başarı kriterleri ve TODO listelerinin [ROADMAP.md](./ROADMAP.md) ve `FAZ-1.md`–`FAZ-10.md` dosyalarında yapılandırılması.
- [x] **1.6. Kalite ve tasarım standartları:** Performans, UX ve Front-End tasarım kurallarının `.cursor/rules/` altında çelişkisiz biçimde tanımlanması.
- [x] **1.7. Gereksinim analizi ve sistem mimarisi belgesi:** Kullanıcı senaryoları (`UC-01`–`UC-08`), fonksiyonel/teknik gereksinimler (`FR`/`NFR`), 8 acil belirti kategorisi ve Mermaid mimari/ER diyagramlarının [docs/GEREKSINIM_ANALIZI.md](../docs/GEREKSINIM_ANALIZI.md) dosyasında hazırlanması.

## Kullanılacak Teknolojiler

- Markdown tabanlı teknik dokümantasyon ve görev yönetimi (`ROADMAP/`, `PROJE_MAKALESI.md`, `TECH_STACK.md`, `AGENTS.md`, `.cursor/rules/`)
- Sistem mimarisi ve teknoloji planı için [TECH_STACK.md](../TECH_STACK.md) referans envanteri

## Güvenlik Gereksinimleri

- Analiz aşamasından itibaren "Security by Design" ilkesi benimsenmeli; sağlık verileri özel nitelikli kişisel veri (PHI) olarak sınıflandırılmalıdır.
- Tıbbi sorumluluk reddi, kesin teşhis/reçete yasağı ve acil durumlarda yapay zekâdan bağımsız `112` yönlendirmesi temel mimari gereksinim olarak sabitlenmelidir.
- Dokümantasyon dosyalarına hiçbir gerçek API anahtarı, kimlik bilgisi veya kişisel veri eklenmemelidir.

## Performans Gereksinimleri

- Dokümantasyon token dostu ve modüler kurgulanmalı; ana [ROADMAP.md](./ROADMAP.md) kısa özet olarak tutulup detaylar faz dosyalarına dağıtılmalıdır.
- Mimari kararlar Server Components önceliği, düşük istemci paket boyutu ve Core Web Vitals hedeflerini (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) temel almalıdır.

## UX Gereksinimleri

- Kullanıcı senaryoları kaygılı veya acil durumdaki bir bireyin bile kolayca anlayabileceği sade Türkçe iletişim ilkelerini temel almalıdır.
- Mobil öncelikli kullanım, WCAG 2.1 AA erişilebilirlik ve açık izin akışları (mikrofon, konum) baştan gereksinim olarak belirlenmelidir.

## Front-End Tasarım Gereksinimleri

- Sağlık alanına uygun sakin, yüksek kontrastlı (`>= 4.5:1`), açık/koyu tema destekli görsel tasarım ilkeleri [.cursor/rules/frontend-design.mdc](../.cursor/rules/frontend-design.mdc) dosyasında belirlenmelidir.
- Tekrar kullanılabilir bileşen katmanı (`src/components/ui/`, `src/components/layout/`) mimari standart olarak tanımlanmalıdır.

## Test Senaryoları

1. **Kapsam Bütünlüğü Kontrolü:** Tüm 10 fazın proje hedeflerini boşluk bırakmadan kapsadığı doğrulanmalıdır.
2. **Bağımlılık ve Sıra Kontrolü:** Fazlar arasındaki ön koşulların tutarlı ve döngüsüz olduğu kontrol edilmelidir.
3. **Kural Tutarlılığı Kontrolü:** `AGENTS.md` ile `.cursor/rules/` dosyalarının çelişmediği doğrulanmalıdır.
4. **Doküman–Kod Uyumu:** Henüz kurulmamış teknolojilerin planlanan olarak işaretlendiği doğrulanmalıdır.

## Başarı Kriterleri

- Projenin amacı, hedef kitlesi, mimarisi ve 10 fazlık planı net, çelişkisiz ve yazılı hale getirilmiştir.
- Geliştirme boyunca geçerli olacak 4 temel ilke (`Security`, `Performance`, `UX`, `Front-End Design Quality`) dokümante edilmiştir.
- [FAZ-2.md](./FAZ-2.md) kurulumuna geçmek için tüm gereksinimler belirlenmiştir.

## Tamamlanma Koşulları

- Tüm Faz 1 TODO maddelerinin `- [x]` olarak işaretlenmesi.
- `PROJE_MAKALESI.md`, `ROADMAP/ROADMAP.md`, `FAZ-1.md`–`FAZ-10.md`, `TECH_STACK.md`, `AGENTS.md` ve `.cursor/rules/*.mdc` dosyalarının tamamının mevcut ve denetlenmiş olması.

## Tamamlanma Sonuçları ve Test Kayıtları

- **Tarih:** 2026-12-14
- **Dokümantasyon Denetimi:** 10 fazlık yol haritası, tüm zorunlu 11 başlık, bağımlılık tablosu, çapraz bağlantılar, [docs/GEREKSINIM_ANALIZI.md](../docs/GEREKSINIM_ANALIZI.md), `PROJE_MAKALESI.md`, `TECH_STACK.md`, `AGENTS.md` ve 4 `.cursor/rules/*.mdc` dosyası doğrulandı.
