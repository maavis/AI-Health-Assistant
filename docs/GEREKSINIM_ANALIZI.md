# AI Health Assistant — Gereksinim Analizi ve Sistem Mimarisi (Faz 1)

**Belge Sürümü:** 1.0  
**Tarih:** 2026-12-14  
**İlgili Faz:** [FAZ-1.md](../ROADMAP/FAZ-1.md) · **Yol Haritası:** [ROADMAP.md](../ROADMAP/ROADMAP.md) · **Teknoloji Envanteri:** [TECH_STACK.md](../TECH_STACK.md)

---

## 1. Proje Özeti, Amaç ve Etik Sınırlar

**AI Health Assistant**, kullanıcıların sağlık şikâyetlerini yazılı veya Türkçe sesli olarak güvenli bir arayüzden iletebildiği; tıbbi güvenlik sınırlarına bağlı yapay zekâ ön bilgilendirmesi alabildiği, **8 acil belirti kategorisinde yapay zekâdan bağımsız olarak Türkiye 112 yönlendirmesi** sunan, kullanıcı izniyle yakındaki sağlık kuruluşlarını harita üzerinde gösteren ve hekim görüşmesine hazırlık niteliğinde düzenli şikâyet raporları oluşturan web uygulamasıdır.

### Bağlayıcı Etik ve Tıbbi Sınırlar
1. **Teşhis ve Reçete Yasağı:** Uygulama hiçbir durumda kesin tıbbi tanı koymaz, ilaç veya doz reçete etmez ve hekim muayenesinin yerini almaz.
2. **AI-Bağımsız Acil Güvenlik Kapısı:** Kritik belirti tespiti yalnızca büyük dil modeline (LLM) bırakılmaz; sunucu ve istemci tarafında deterministik kural motoruyla çalışır.
3. **Veri Minimizasyonu ve PHI Koruması:** Sağlık verileri özel nitelikli kişisel veri (PHI) kabul edilir; kullanıcı bazlı Row Level Security (RLS) ile izole edilir, loglara veya URL parametrelerine yazılmaz.

---

## 2. Hedef Kitle ve Kullanıcı Personaları

| Persona | Profil | Temel İhtiyaç | Birincil Kullanım Akışı |
| --- | --- | --- | --- |
| **P1 — Bireysel Kullanıcı** | Günlük sağlık belirtilerini anlamlandırmak isteyen yetişkin | Güvenilir, sakin ve anlaşılır Türkçe ön bilgilendirme | Yazılı/sesli şikâyet girişi -> AI ön bilgilendirme -> gerekirse sağlık kuruluşu bulma |
| **P2 — Kronik Durum / İlaç Takipçisi** | Düzenli ilaç kullanan veya kronik rahatsızlığı bulunan birey | Alerji/kronik geçmişini tek yerde saklayıp doktora düzenli özet sunmak | Sağlık profili -> görüşme geçmişi -> yazdırılabilir şikâyet raporu |
| **P3 — Hasta Yakını / Bakım Veren** | Yakınının ani veya tekrarlayan belirtilerini takip eden kişi | Acil belirti kontrolüne, `112` yönlendirmesine ve en yakın acil servise hızlı erişim | Hızlı sesli/yazılı belirti girişi -> 8 kategori acil kontrol -> `112` / acil servis haritası |

---

## 3. Kapsam ve Kapsam Dışı

### Kapsam İçi (In-Scope)
- Next.js App Router, React, TypeScript (`strict`), Tailwind CSS, ESLint ve Supabase temel altyapısı.
- E-posta/şifre tabanlı kullanıcı yönetimi, oturum güvenliği, RLS korumalı PostgreSQL veritabanı ve temel sağlık profili.
- Sunucu tarafı OpenAI API entegrasyonu, bağlam yönetimi, prompt injection koruması ve akışlı yazılı sohbet.
- Web Speech API (`tr-TR`) tabanlı sesli şikâyet girişi ve sıfır bağımlılıklı Türkçe metin temizleme.
- Önceden belirlenen **8 acil belirti kategorisi** için AI'dan bağımsız kontrol ve Türkiye `112` yönlendirmesi.
- Kullanıcı açık izniyle konum alma (ve manuel il/ilçe yedeği) + harita ve erişilebilir liste üzerinde sağlık kuruluşu bulma.
- Görüşme geçmişi saklama, hekim görüşmesine yardımcı yazdırılabilir şikâyet raporları ve kullanıcı paneli.
- Otomatik birim/E2E testleri, güvenlik sıkılaştırma (CSP/HSTS), Core Web Vitals, WCAG 2.1 AA ve Vercel yayını.

### Kapsam Dışı (Out-of-Scope)
- Tıbbi teşhis koyma, tedavi planlama veya elektronik reçete (e-Reçete) oluşturma.
- Gerçek zamanlı doktor video muayenesi, hastane randevu (MHRS) entegrasyonu veya giyilebilir cihaz (BLE/IoT) eşitlemesi.
- Kullanıcının ham ses kayıtlarının veya sürekli arka plan GPS konum geçmişinin sunucuda saklanması.

---

## 4. Temel Kullanıcı Senaryoları (Use Cases)

| Kod | Senaryo Adı | Aktör | Ön Koşul | Ana Akış | Alternatif / Hata Akışı | Hedef Faz |
| --- | --- | --- | --- | --- | --- | --- |
| **UC-01** | Hesap Oluşturma ve Giriş | P1/P2/P3 | Geçerli e-posta | Kayıt/giriş formu doğrulanır, Supabase oturumu açılır, kullanıcı paneline yönlendirilir. | Hatalı bilgide genel güvenli hata mesajı gösterilir (hesap varlığı ifşa edilmez). | Faz 3 |
| **UC-02** | Sağlık Profili Yönetimi | Oturumlu Kullanıcı | UC-01 | Alerji, kronik durum ve düzenli ilaç bilgileri sunucuda doğrulanarak RLS korumalı tabloya kaydedilir. | Sınır dışı değerde alan bazlı Türkçe uyarı gösterilir; kullanıcı girdisi korunur. | Faz 3 |
| **UC-03** | Yazılı Şikâyet Sohbeti | Oturumlu Kullanıcı | UC-01 | Kullanıcı şikâyetini yazar -> AI-bağımsız acil kontrol çalışır -> acil değilse akışlı AI ön bilgilendirmesi alınır ve oturuma kaydedilir. | Ağ/API hatasında kullanıcı mesajı silinmeden "Tekrar Dene" sunulur; akış iptal edilebilir. | Faz 4–5 |
| **UC-04** | Türkçe Sesli Şikâyet Girişi | Oturumlu Kullanıcı | UC-03, Mikrofon İzni | Kullanıcı mikrofon butonuna basar -> `tr-TR` konuşma metne çevrilir -> Türkçe NLP temizleme uygulanır -> kullanıcı metni gözden geçirip gönderir. | Tarayıcı desteklemiyorsa veya izin reddedilirse yazılı girişe kesintisiz devam edilir. | Faz 6 |
| **UC-05** | Acil Durum Tespiti ve 112 Yönlendirmesi | Tüm Kullanıcılar | Yazılı veya sesli şikâyet | 8 acil belirti kategorisinden biri eşleşir -> OpenAI'den bağımsız olarak yüksek öncelikli acil kartı, `tel:112` butonu ve yakın acil servis bağlantısı gösterilir. | OpenAI servisi kapalı olsa bile acil uyarı mekanizması `< 5ms` içinde eksiksiz çalışır. | Faz 7 |
| **UC-06** | Yakındaki Sağlık Kuruluşlarını Bulma | Tüm Kullanıcılar | Konum İzni veya Manuel Seçim | Kullanıcı açık izniyle konum paylaşır -> sunucu proxy yakındaki hastane/acil servis/ASM noktalarını döner -> harita ve erişilebilir listede gösterilir. | Konum izni reddedilirse manuel il/ilçe seçimiyle arama yapılır. | Faz 8 |
| **UC-07** | Hekim Görüşmesi Şikâyet Raporu Oluşturma | Oturumlu Kullanıcı | En az 1 sohbet oturumu | Kullanıcı geçmiş oturumdan rapor oluşturur -> ana şikâyet, süre, belirtiler, acil bayrakları ve profil özeti sorumluluk reddi damgasıyla kaydedilir ve yazdırılabilir. | Oturum içeriği yetersizse açıklayıcı bilgi mesajı gösterilir. | Faz 9 |
| **UC-08** | Geçmiş Yönetimi ve Veri Silme | Oturumlu Kullanıcı | UC-01 | Kullanıcı panelinden sohbet ve rapor geçmişi tarih/kategoriyle filtrelenir; seçilen kayıt açık onay sonrası kalıcı olarak silinir. | Yetkisiz kayıt erişim denemesi RLS ile reddedilir. | Faz 9 |

---

## 5. Fonksiyonel Gereksinimler (FR)

| Kod | Gereksinim Tanımı | Hedef Faz |
| --- | --- | --- |
| **FR-01** | Sistem, Next.js App Router + TypeScript strict + Tailwind CSS + ESLint + Supabase çekirdek altyapısı üzerinde çalışmalıdır. | Faz 2 |
| **FR-02** | Kullanıcılar e-posta ve şifre ile kayıt olabilmeli, giriş/çıkış yapabilmeli ve parolasını sıfırlayabilmelidir. | Faz 3 |
| **FR-03** | Kullanıcılar temel sağlık profilini (yaş aralığı, alerji, kronik durum, ilaçlar) görüntüleyebilmeli, güncelleyebilmeli ve silebilmelidir. | Faz 3 |
| **FR-04** | Sistem, OpenAI API'yi yalnızca sunucu tarafında çağırarak tıbbi sınırlara uyan, bağlam yönetimli Türkçe ön bilgilendirme üretmelidir. | Faz 4 |
| **FR-05** | Kullanıcılar yazılı sohbet ekranında mesaj gönderebilmeli, akışlı yanıtı durdurabilmeli ve sohbet geçmişine erişebilmelidir. | Faz 5 |
| **FR-06** | Sistem, Web Speech API (`tr-TR`) ile sesli şikâyet alabilmeli, metni temizleyip göndermeden önce kullanıcı onayına sunmalıdır. | Faz 6 |
| **FR-07** | Sistem, 8 acil belirti kategorisini yapay zekâdan bağımsız kontrol etmeli ve eşleşme durumunda Türkiye `112` yönlendirmesi göstermelidir. | Faz 7 |
| **FR-08** | Sistem, kullanıcı izniyle (veya manuel il/ilçe ile) yakındaki sağlık kuruluşlarını harita ve erişilebilir liste görünümünde sunmalıdır. | Faz 8 |
| **FR-09** | Sistem, geçmiş sohbetlerden doktor görüşmesine yardımcı, sorumluluk reddi içeren yapılandırılmış şikâyet raporları üretmelidir. | Faz 9 |
| **FR-10** | Kullanıcı paneli geçmiş görüşmeleri ve raporları listeleme, filtreleme, yazdırma (`@media print`) ve onaylı silme özelliklerini sağlamalıdır. | Faz 9 |
| **FR-11** | Sistem, hassas detay sızdırmayan `/api/health` sağlık kontrolü uç noktasına ve CI test geçitlerine sahip olmalıdır. | Faz 10 |

---

## 6. Fonksiyonel Olmayan / Teknik Gereksinimler (NFR — Öncelik Sırasıyla)

### 6.1. Security (Öncelik #1)
- **NFR-SEC-01:** Hiçbir gizli anahtar (`OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) istemciye veya Git deposuna aktarılmaz.
- **NFR-SEC-02:** Tüm veritabanı tablolarında kullanıcı bazlı RLS (`auth.uid() = user_id`) zorunludur; sunucu oturumları `getUser()` ile doğrulanır.
- **NFR-SEC-03:** Tüm API ve Server Action girdileri sunucu tarafında şema ve sınır değerleriyle doğrulanır; `dangerouslySetInnerHTML` yasaktır.
- **NFR-SEC-04:** PHI verileri, ham ses kayıtları ve hassas GPS koordinatları loglara yazılmaz ve gereksiz yere saklanmaz.
- **NFR-SEC-05:** HTTP güvenlik başlıkları (`poweredByHeader: false`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, üretimde `CSP`/`HSTS`) ve API hız sınırlaması uygulanır.

### 6.2. Performance (Öncelik #2)
- **NFR-PERF-01:** Core Web Vitals hedefleri: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`.
- **NFR-PERF-02:** Bileşenler varsayılan olarak Server Component yazılır; harita gibi ağır istemci modülleri `next/dynamic` ile kod bölünür.
- **NFR-PERF-03:** Bağımsız sunucu sorguları `Promise.all` ile paralel yürütülür, listeler sayfalanır, acil kontrol motoru `< 5ms` içinde yanıt verir.

### 6.3. UX & Erişilebilirlik (Öncelik #3)
- **NFR-UX-01:** Tüm arayüz metinleri sade, tutarlı ve güven veren Türkçe ile yazılır; tıbbi sorumluluk reddi açıkça sunulur.
- **NFR-UX-02:** Her ekran yükleniyor, boş durum, hata ve başarı durumlarını eksiksiz yönetir; hata anında kullanıcı girdisi korunur.
- **NFR-UX-03:** WCAG 2.1 AA standartları (semantik HTML, tam klavye kullanımı, `<label>`/`aria-*`, `>= 4.5:1` kontrast, `44x44px` mobil dokunma hedefi) sağlanır.

### 6.4. Front-End Design & Sürdürülebilirlik (Öncelik #4)
- **NFR-FE-01:** TypeScript `strict` modu, `npm run lint`, `npm run typecheck` ve `npm run build` her değişiklikte sıfır hata ile geçer.
- **NFR-FE-02:** Mobil öncelikli (`375px` dahil yatay taşmasız), açık/koyu tema destekli ve tekrar kullanılabilir bileşen mimarisi (`src/components/ui/`, `src/components/layout/`) korunur.

---

## 7. Sekiz (8) Acil Belirti Kategorisi Analizi (Faz 7 Tasarım Temeli)

| # | Kategori Kodu | Acil Belirti Kategorisi | Örnek Türkçe Tetikleyici Bağlamı | Zorunlu Sistem Aksiyonu |
| --- | --- | --- | --- | --- |
| 1 | `CHEST_PAIN_CARDIAC` | Göğüs ağrısı / kalp krizi belirtileri | Göğüste baskı, sıkışma, sol kola/çeneye yayılan şiddetli ağrı | AI öncesi durdurma + Türkiye `112` + Acil Servis haritası |
| 2 | `SEVERE_DYSPNEA` | Şiddetli nefes darlığı / boğulma | Nefes alamama, dudakta/tırnakta morarma, konuşamayacak kadar solunum güçlüğü | AI öncesi durdurma + Türkiye `112` + Acil Servis haritası |
| 3 | `STROKE_SIGNS` | İnme (felç) belirtileri | Yüzde ani kayma, kolda/bacakta ani güçsüzlük veya uyuşma, peltek/bozuk konuşma | AI öncesi durdurma + Türkiye `112` + Acil Servis haritası |
| 4 | `CONSCIOUSNESS_SEIZURE` | Bilinç kaybı, bayılma, nöbet, ağır kafa travması | Bayılma, uyanamama, nöbet/havale geçirme, kafa darbesi sonrası bilinç bulanıklığı | AI öncesi durdurma + Türkiye `112` + Acil Servis haritası |
| 5 | `SEVERE_BLEEDING_TRAUMA` | Durdurulamayan şiddetli kanama / ağır travma | Durmayan yoğun kanama, derin kesik, yüksekten düşme veya trafik kazası travması | AI öncesi durdurma + Türkiye `112` + Acil Servis haritası |
| 6 | `ANAPHYLAXIS` | Şiddetli alerjik reaksiyon (anafilaksi) | Dil veya boğazda şişme, yutkunamama, alerji sonrası nefes darlığı | AI öncesi durdurma + Türkiye `112` + Acil Servis haritası |
| 7 | `POISONING_OVERDOSE` | Zehirlenme, aşırı doz ilaç veya kimyasal maruziyet | Fazla ilaç içme, zehirli madde/kimyasal yutma veya soluma | AI öncesi durdurma + Türkiye `112` + Acil Servis haritası |
| 8 | `SELF_HARM_CRISIS` | Kendine zarar verme / intihar krizi | Kendine zarar verme veya yaşamına son verme düşüncesi/girişimi | AI öncesi durdurma + Türkiye `112` + Acil kriz desteği yönlendirmesi |

---

## 8. Sistem Mimarisi ve Veri Akışı

### 8.1. Katmanlı Sistem Mimarisi

```mermaid
flowchart TD
    U["Kullanıcı (Mobil / Masaüstü Tarayıcı)"] --> UI["Next.js App Router Ön Yüzü (RSC + Client Leaf)"]
    UI --> VOICE["Web Speech API (tr-TR) + Türkçe NLP Temizleme (Faz 6)"]
    UI --> GEO["Tarayıcı Geolocation API / Manuel İl-İlçe (Faz 8)"]

    UI --> API["Next.js Sunucu Katmanı (Route Handlers & Server Actions)"]
    API --> AUTH["Supabase Auth + Oturum Doğrulama (Faz 2–3)"]
    API --> EMG["AI-Bağımsız 8 Kategori Acil Kontrol Motoru (Faz 7)"]
    API --> AI["OpenAI API Güvenli Asistan Motoru (Faz 4)"]
    API --> FAC["Sağlık Kuruluşu Proxy API + Harita Servisi (Faz 8)"]
    API --> REP["Şikâyet Raporu Üretim Servisi (Faz 9)"]

    AUTH --> DB["Supabase PostgreSQL + RLS Politikaları (Faz 3)"]
    API --> DB
    EMG -->|"Acil Eşleşme"| ALERT["Acil Uyarı Kartı + Türkiye 112 + Yakın Acil Servis"]
```

### 8.2. Güvenli Sohbet ve AI-Bağımsız Acil Kontrol Akışı

```mermaid
sequenceDiagram
    actor User as Kullanıcı
    participant UI as Sohbet Arayüzü (Faz 5–6)
    participant API as /api/assistant/chat (Sunucu)
    participant EMG as 8 Kategori Acil Motoru (Faz 7)
    participant AI as OpenAI API (Faz 4)
    participant DB as Supabase PostgreSQL + RLS

    User->>UI: Şikâyet gönderir (yazılı veya sesli -> temizlenmiş metin)
    UI->>API: POST mesaj (oturum cookie ile)
    API->>DB: Oturum (getUser) ve şema/rate-limit doğrulaması
    API->>EMG: Mesajı deterministik 8 kategori kontrolünden geçir
    alt Acil belirti tespit edildi
        EMG-->>API: Acil kategori kodu + 112 yönlendirme bayrağı
        API->>DB: Mesaj ve anonim acil kategori bayrağını kaydet
        API-->>UI: Anında Acil Uyarı + Türkiye 112 + Yakın Acil Servis bağlantısı (AI'den bağımsız)
    else Acil belirti yok
        API->>DB: Minimum sağlık profili + son mesaj penceresini oku
        API->>AI: Güvenli sistem istemiyle akışlı istek gönder
        AI-->>API: Akışlı yanıt (ReadableStream)
        API-->>UI: Akışlı yanıtı güvenli düz metin olarak ilet
        API->>DB: Asistan yanıtını RLS korumalı oturuma kaydet
    end
```

---

## 9. Kavramsal Veritabanı Veri Modeli (Faz 3–9 Planı)

Tüm kullanıcı tabloları `user_id` üzerinden Supabase PostgreSQL **Row Level Security (RLS)** ile izole edilecektir:

```mermaid
erDiagram
    PROFILES ||--o| HEALTH_PROFILES : "has"
    PROFILES ||--o{ CHAT_SESSIONS : "owns"
    CHAT_SESSIONS ||--o{ CHAT_MESSAGES : "contains"
    PROFILES ||--o{ HEALTH_REPORTS : "owns"
    CHAT_SESSIONS ||--o{ HEALTH_REPORTS : "summarized_in"

    PROFILES {
        uuid id PK
        text full_name
        timestamptz created_at
        timestamptz updated_at
    }

    HEALTH_PROFILES {
        uuid id PK
        uuid user_id FK
        text age_range
        text_array allergies
        text_array chronic_conditions
        text_array medications
        timestamptz updated_at
    }

    CHAT_SESSIONS {
        uuid id PK
        uuid user_id FK
        text title
        boolean has_emergency_flag
        timestamptz created_at
        timestamptz updated_at
    }

    CHAT_MESSAGES {
        uuid id PK
        uuid session_id FK
        uuid user_id FK
        text role
        text content
        text emergency_category
        timestamptz created_at
    }

    HEALTH_REPORTS {
        uuid id PK
        uuid user_id FK
        uuid session_id FK
        text title
        jsonb structured_summary
        text personal_notes
        timestamptz created_at
    }
```

---

## 10. Genel Geliştirme Planı

Uygulama geliştirme süreci token dostu ve artımlı olarak 10 fazda yürütülür. Her fazın ayrıntılı TODO listesi, güvenlik/performans/UX/tasarım kriterleri ve test senaryoları için [ROADMAP/ROADMAP.md](../ROADMAP/ROADMAP.md) dosyasını referans alın.
