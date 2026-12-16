# AI Health Assistant

AI Health Assistant, kullanıcıların sağlık şikâyetlerini daha anlaşılır hâle getirmelerine, olası nedenler hakkında genel bilgi edinmelerine ve sağlık profesyonellerine başvurmadan önce şikâyetlerini düzenli bir şekilde ifade edebilmelerine yardımcı olmak amacıyla geliştirilen yapay zekâ destekli, modern ve güvenli bir web uygulamasıdır.

> **Tıbbi Sorumluluk Reddi:** AI Health Assistant bir **teşhis veya tedavi sistemi değildir**; hiçbir durumda bir hekimin veya sağlık kuruluşunun yerini almaz. Uygulama yalnızca destekleyici genel ön bilgilendirme sağlamayı, doktor görüşmesine hazırlığı kolaylaştırmayı ve acil durumlarda profesyonel sağlık hizmetlerine (`112`) yönlendirmeyi amaçlar.

> **Proje Durumu:** **Faz 1** (Proje Analizi ve Gereksinimler) ve **Faz 2** (Proje Altyapısı ve Geliştirme Ortamı — Next.js `16.5.0`, React `19.3.1`, TypeScript `6.0.3` `strict`, Tailwind CSS `4.3.5`, ESLint `9.39.5`, Supabase SDK temel modülleri ve yerel Git) tamamlanmıştır. Kimlik doğrulama, veritabanı şeması, yapay zekâ sohbeti, sesli giriş, 8 kategorili acil durum kontrolü, konum tabanlı sağlık kuruluşu bulma ve şikâyet raporlama özellikleri **henüz geliştirilmemiş olup** [10 Fazlık Yol Haritası](#5-yol-haritası-ve-proje-dokümantasyonu) kapsamında **Faz 3–10** aşamalarında aşamalı olarak geliştirilecektir.

---

## 1. Proje Hakkında, Problem Tanımı ve Çözüm Yaklaşımı

### 1.1. Proje Hakkında

Web tabanlı olarak geliştirilen AI Health Assistant; tamamlandığında kullanıcıların metin veya Türkçe sesli giriş aracılığıyla sağlık şikâyetlerini paylaşabilmelerini, olası nedenler hakkında anlaşılır genel bilgilendirme alabilmelerini ve doktor görüşmesinde kullanılabilecek düzenli bir ön değerlendirme raporu oluşturabilmelerini hedefler.

### 1.2. Problem Tanımı

Sağlık sorunları yaşayan bireyler, yaşadıkları belirtilerin ne anlama gelebileceğini anlamakta ve şikâyetlerini doğru şekilde ifade etmekte zaman zaman güçlük çekebilmektedir. Özellikle sağlık hizmetlerine başvurmadan önce belirtilerin değerlendirilmesi, hangi sağlık kuruluşuna başvurulacağının belirlenmesi ve doktor görüşmesi için gerekli bilgilerin hazırlanması kullanıcılar açısından zorlayıcı olabilmektedir.

Bu süreçte karşılaşılan temel problemler şunlardır:

- Sağlık belirtileri hakkında güvenilir ve anlaşılır bilgiye ulaşmanın zor olması.
- Kullanıcıların yaşadıkları belirtileri sistematik biçimde ifade edememesi.
- Sağlık kuruluşu seçimi ve sağlık hizmetlerine erişim konusunda bilgi eksikliği.
- Doktor görüşmesi öncesinde şikâyetlerin düzenli bir şekilde hazırlanmasının zaman alması.
- Dijital sağlık çözümlerinin teknik bilgi gerektirmesi veya karmaşık kullanıcı deneyimleri sunması.

### 1.3. Amaç ve Çözüm Yaklaşımı

Projenin temel amacı, yapay zekâ ve modern web teknolojilerinden yararlanarak kullanıcıların sağlık şikâyetlerini daha kolay ifade edebilmelerini ve sağlık süreçlerine daha bilinçli şekilde hazırlanabilmelerini sağlamaktır.

Faz bazlı plan doğrultusunda geliştirilecek sistemin hedeflediği temel çözüm adımları şunlardır:

- Kullanıcılardan metin tabanlı sağlık şikâyetleri almak *(Planlanan — Faz 5)*.
- Türkçe sesli giriş aracılığıyla belirtilerin aktarılmasına imkân tanımak *(Planlanan — Faz 6)*.
- Yapay zekâ desteğiyle olası nedenler hakkında güvenli genel bilgilendirme sunmak *(Planlanan — Faz 4)*.
- Acil müdahale gerektirebilecek belirtiler için yapay zekâdan bağımsız, önceden tanımlanmış güvenlik kontrolleri uygulamak ve `112` yönlendirmesi sunmak *(Planlanan — Faz 7)*.
- Kullanıcının açık konum izni (veya manuel seçim) doğrultusunda yakındaki sağlık kuruluşlarını, hastaneleri ve eczaneleri bulmasına yardımcı olmak *(Planlanan — Faz 8)*.
- Doktor görüşmesinde kullanılabilecek düzenli şikâyet raporları oluşturmak *(Planlanan — Faz 9)*.

### 1.4. Hedef Kitle

AI Health Assistant, sağlık sorunları hakkında ön bilgi edinmek ve sağlık hizmetlerine daha hazırlıklı şekilde başvurmak isteyen geniş bir kullanıcı kitlesine hitap etmektedir:

- Sağlık şikâyetlerini anlamlandırmak isteyen bireyler.
- Doktor görüşmesi öncesinde belirtilerini ve geçmişini düzenlemek isteyen kullanıcılar.
- Sağlık kuruluşlarına erişim konusunda desteğe ihtiyaç duyan kişiler ve hasta yakınları.
- Sesli komutlarla işlem yapmayı tercih eden kullanıcılar.
- Dijital sağlık uygulamalarından yararlanmak isteyen teknoloji kullanıcıları.

---

## 2. Özellikler ve Temel Sistem Modülleri

Aşağıdaki tablo projenin çekirdek altyapısı ile planlanan sistem modüllerinin mevcut geliştirme durumunu açıkça gösterir:

| Modül | Açıklama | Durum | Hedef Faz |
| --- | --- | --- | --- |
| **Temel Web ve SDK Altyapısı** | Next.js App Router, strict TypeScript, Tailwind CSS, ESLint, HTTP güvenlik başlıkları ve Supabase SSR/Browser istemci yardımcıları. | Tamamlandı | [Faz 2](./ROADMAP/FAZ-2.md) |
| **Kullanıcı Yönetimi ve Güvenlik** | Supabase Authentication ile kayıt, giriş, oturum yönetimi, korumalı sayfalar ve PostgreSQL Row Level Security (RLS) politikaları. | Planlandı | [Faz 3](./ROADMAP/FAZ-3.md) |
| **Yapay Zekâ Destekli Sağlık Asistanı** | Kullanıcıların şikâyetlerini doğal dilde aktarabildiği, OpenAI API tabanlı güvenli sohbet motoru ve akışlı sohbet arayüzü. | Planlandı | [Faz 4](./ROADMAP/FAZ-4.md) – [Faz 5](./ROADMAP/FAZ-5.md) |
| **Sesli Şikâyet Girişi** | Web Speech API (`tr-TR`) ile Türkçe sesli anlatımların metne dönüştürülmesi ve NLP metin temizleme adımı. | Planlandı | [Faz 6](./ROADMAP/FAZ-6.md) |
| **Güvenlik ve Acil Durum Kontrolleri** | Önceden tanımlanmış **8 acil belirti kategorisini** yapay zekâdan bağımsız değerlendiren deterministik kontrol motoru ve Türkiye `112` Acil Çağrı Merkezi yönlendirmesi. | Planlandı | [Faz 7](./ROADMAP/FAZ-7.md) |
| **Sağlık Kuruluşu Bulma** | Kullanıcı iznine bağlı konum servisleri (ve manuel il/ilçe yedeği) ile yakındaki hastanelerin, acil servislerin, sağlık ocaklarının ve eczanelerin harita ve listede gösterilmesi. | Planlandı | [Faz 8](./ROADMAP/FAZ-8.md) |
| **Doktor Görüşmesi Raporları ve Geçmiş** | Kimlik doğrulama ve RLS ile korunan etkileşim geçmişi ile tıbbi teşhis içermeyen, doktor görüşmesine yardımcı düzenli şikâyet raporları. | Planlandı | [Faz 9](./ROADMAP/FAZ-9.md) |

---

## 3. Sistem Mimarisi, Güvenlik ve Klasör Yapısı

### 3.1. Katmanlı Mimari Özeti

AI Health Assistant, modern web teknolojileri kullanılarak modüler bir mimariyle geliştirilmektedir:

- **Frontend ve Uygulama Altyapısı** *(Aktif)*: Next.js (App Router, Server & Client Components), React, TypeScript (`strict` mode) ve Tailwind CSS ile bileşen tabanlı, mobil öncelikli ve erişilebilir arayüz.
- **Backend ve Veritabanı** *(SDK Kurulu · Şema/Auth Planlandı — Faz 3)*: Supabase (Authentication, PostgreSQL ve kullanıcı bazlı RLS) ile Next.js Route Handlers / Server Actions üzerinden sunucu tarafı servisler.
- **Yapay Zekâ ve Deterministik Güvenlik Katmanı** *(Planlandı — Faz 4 & Faz 7)*: OpenAI API ile güvenli sunucu tarafı iletişim (API anahtarları istemciye açılmaz) ve yapay zekâdan bağımsız 8 kategorili acil belirti kontrol motoru.
- **Ses ve Konum Katmanı** *(Planlandı — Faz 6 & Faz 8)*: Tarayıcı yerleşik Web Speech API (`tr-TR`), açık izinli Geolocation API ve kod bölünmüş harita/konum servisleri.
- **Geliştirme ve Dağıtım** *(Aktif · Vercel Yayını Planlandı — Faz 10)*: Antigravity IDE geliştirme süreci, Git / GitHub sürüm kontrolü ve Vercel dağıtım hedefi.

Ayrıntılı Mermaid sistem mimarisi, sohbet/acil kontrol akış diyagramı ve kavramsal ER veri modeli için [docs/GEREKSINIM_ANALIZI.md](./docs/GEREKSINIM_ANALIZI.md) dosyasına bakın.

### 3.2. Güvenlik, Gizlilik ve Etik Yaklaşım

Sağlık verileri özel nitelikli hassas veriler olduğundan veri güvenliği ve kullanıcı gizliliği tüm fazlarda birinci önceliktir:

- **Aktif Temel Güvenlik (Faz 2):** `poweredByHeader: false`, temel HTTP güvenlik başlıkları (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), `.gitignore` ile `.env` / `.env.*` koruması ve sunucu sırlarının `NEXT_PUBLIC_` dışına alınması.
- **Planlanan Uygulama Güvenlik Kontrolleri (Faz 3–10):**
  - Kullanıcı hesaplarının kimlik doğrulama ve kullanıcıya özel sayfaların erişim kontrolü / RLS ile korunması *(Faz 3)*.
  - API anahtarlarının yalnızca sunucu tarafında tutulması, API hız sınırlandırması (rate limiting) ve OpenAI isteklerinde gizlilik odaklı `store: false` yaklaşımı *(Faz 4)*.
  - Yapay zekânın tıbbi teşhis koymadığının açıkça belirtilmesi ve 8 acil belirti kategorisinde AI'dan bağımsız `112` yönlendirmesi *(Faz 4 & Faz 7)*.
  - Mikrofon *(Faz 6)* ve konum *(Faz 8)* izinlerinin yalnızca kullanıcı açık izniyle kullanılması; ham ses kaydı veya hassas GPS verisinin kalıcı olarak depolanmaması.
  - Üretim ortamında sıkı `CSP`, `HSTS` ve PHI maskeli hata izleme *(Faz 10)*.

### 3.3. Proje Klasör Yapısı

```text
.
├── .cursor/
│   └── rules/              # AI kural dosyaları (security, performance, ux, frontend-design)
├── ROADMAP/                # 10 fazlı token dostu yol haritası (ROADMAP.md, FAZ-1..10.md)
├── docs/                   # Gereksinim analizi ve sistem mimarisi (GEREKSINIM_ANALIZI.md)
├── public/                 # Statik varlıklar ve uygulama ikonları
├── src/
│   ├── app/                # Next.js App Router sayfaları, layout ve genel stiller
│   ├── components/         # Tekrar kullanılabilir UI ve layout bileşenleri
│   │   ├── layout/
│   │   └── ui/
│   ├── hooks/              # Özel React hook modülleri
│   ├── lib/                # Ortak yardımcılar, uygulama ve Supabase istemci/sunucu yapılandırması
│   │   └── supabase/
│   └── types/              # Paylaşılan TypeScript tip tanımları
├── .env.example            # Ortam değişkenleri şablonu (gizli anahtar içermez)
├── .gitignore              # Git dışında tutulacak dosya ve klasörler (.env, .env.*, node_modules, .next)
├── AGENTS.md               # Antigravity uyumlu temel geliştirme ilkeleri
├── PROJE_MAKALESI.md       # Proje tanıtım makalesi
├── TECH_STACK.md           # Kesin sürüm ve teknoloji envanteri
├── eslint.config.mjs       # ESLint flat yapılandırması
├── next.config.ts          # Next.js ve temel HTTP güvenlik başlıkları yapılandırması
├── postcss.config.mjs      # PostCSS / Tailwind CSS yapılandırması
├── tsconfig.json           # TypeScript strict mode yapılandırması
└── package.json            # Bağımlılıklar ve çalışma betikleri
```

---

## 4. Kullanılan Teknolojiler ve Sürümler

### 4.1. Aktif Altyapı (Kurulu)

- **Next.js** `16.5.0` (App Router, Turbopack)
- **React** `19.3.1` / **React DOM** `19.3.1`
- **TypeScript** `6.0.3` (`strict` mode aktif)
- **Tailwind CSS** `4.3.5` (`@tailwindcss/postcss` `4.3.5`)
- **ESLint** `9.39.5` (`eslint-config-next` `16.5.0`)
- **Supabase SDK** (`@supabase/supabase-js` `2.120.0`, `@supabase/ssr` `0.12.7`) — temel istemci/sunucu yardımcıları hazır

### 4.2. İlerleyen Fazlarda Entegre Edilecek Teknolojiler (Planlanan)

- **Supabase PostgreSQL, Auth & RLS + Zod** *(Faz 3 — Veritabanı şeması, oturum yönetimi ve doğrulama)*
- **OpenAI API** *(Faz 4 — Sunucu tarafı akışlı sağlık asistanı motoru)*
- **Web Speech API** *(Faz 6 — Tarayıcı üzerinden Türkçe sesli şikâyet girişi)*
- **Geolocation API & Harita Katmanı** *(Faz 8 — Konum tabanlı sağlık kuruluşu bulma)*
- **Vitest, Playwright, GitHub Actions & Vercel** *(Faz 10 — Test otomasyonu, CI ve canlı yayın)*

`package.json` ve `package-lock.json` üzerinden doğrulanan tüm paket sürümleri için [TECH_STACK.md](./TECH_STACK.md) dosyasına bakın.

---

## 5. Yol Haritası ve Proje Dokümantasyonu

### 5.1. Temel Proje Belgeleri

- [ROADMAP/ROADMAP.md](./ROADMAP/ROADMAP.md) — **10 fazlı** kısa yol haritası, bağımlılık tablosu ve token dostu çalışma kuralları
- [docs/GEREKSINIM_ANALIZI.md](./docs/GEREKSINIM_ANALIZI.md) — Kullanıcı senaryoları (`UC-01`–`UC-08`), fonksiyonel/teknik gereksinimler, 8 acil belirti kategorisi ve Mermaid mimari/ER diyagramları
- [TECH_STACK.md](./TECH_STACK.md) — Kurulu ve planlanan tüm teknolojilerin kesin sürüm envanteri
- [PROJE_MAKALESI.md](./PROJE_MAKALESI.md) — Problem tanımı, çözüm mimarisi, hedef kitle ve kazanımlar
- [AGENTS.md](./AGENTS.md) — Antigravity ve AI geliştirme ilkeleri (`Security`, `Performance`, `UX`, `Front-End Design`)
- [.cursor/rules/](./.cursor/rules/) — Ayrıntılı AI geliştirme kural dosyaları (`security.mdc`, `performance.mdc`, `ux.mdc`, `frontend-design.mdc`)

### 5.2. 10 Fazlık Geliştirme Özeti

| Faz | Başlık | Durum | Doküman |
| --- | --- | --- | --- |
| **Faz 1** | Proje Analizi ve Gereksinimlerin Belirlenmesi | Tamamlandı | [FAZ-1.md](./ROADMAP/FAZ-1.md) |
| **Faz 2** | Proje Altyapısı ve Geliştirme Ortamının Kurulması | Tamamlandı | [FAZ-2.md](./ROADMAP/FAZ-2.md) |
| **Faz 3** | Veritabanı, Kullanıcı Yönetimi ve Güvenlik | Sıradaki Faz | [FAZ-3.md](./ROADMAP/FAZ-3.md) |
| **Faz 4** | Yapay Zekâ Entegrasyonu ve Sağlık Asistanı Motoru | Planlandı | [FAZ-4.md](./ROADMAP/FAZ-4.md) |
| **Faz 5** | Akıllı Sohbet Arayüzü ve Kullanıcı Etkileşimi | Planlandı | [FAZ-5.md](./ROADMAP/FAZ-5.md) |
| **Faz 6** | Sesli Giriş ve Doğal Dil İşleme | Planlandı | [FAZ-6.md](./ROADMAP/FAZ-6.md) |
| **Faz 7** | Acil Durum Belirti Kontrol ve Yönlendirme Sistemi | Planlandı | [FAZ-7.md](./ROADMAP/FAZ-7.md) |
| **Faz 8** | Konum Tabanlı Sağlık Kuruluşu Bulma | Planlandı | [FAZ-8.md](./ROADMAP/FAZ-8.md) |
| **Faz 9** | Sağlık Raporlama, Geçmiş ve Kullanıcı Paneli | Planlandı | [FAZ-9.md](./ROADMAP/FAZ-9.md) |
| **Faz 10** | Test, Performans, Yayına Alma ve Bakım | Planlandı | [FAZ-10.md](./ROADMAP/FAZ-10.md) |

---

## 6. Yerel Kurulum ve Geliştirme Komutları

### 6.1. Gereksinimler

- **Node.js** `20.9+` (doğrulanan ortam: `v24.20.0`)
- **npm** `10+` (doğrulanan ortam: `11.19.0`)

### 6.2. Kurulum Adımları

1. Bağımlılıkları yükleyin:

   ```bash
   npm install
   ```

2. Ortam değişkeni şablonunu yerel dosyanıza kopyalayın:

   ```bash
   cp .env.example .env.local
   ```

   *(Windows PowerShell için: `Copy-Item .env.example .env.local`)*

   > **Güvenlik Uyarısı:** `.env` ve `.env.*` dosyaları [.gitignore](./.gitignore) ile Git dışında tutulur (`.env.example` hariç). Gizli anahtarları asla sürüm kontrolüne eklemeyin.

3. Geliştirme sunucusunu başlatın:

   ```bash
   npm run dev
   ```

4. Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

### 6.3. Geliştirme ve Doğrulama Komutları

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Yerel geliştirme sunucusunu başlatır |
| `npm run build` | Üretim (production) derlemesini oluşturur |
| `npm run start` | Derlenmiş uygulamayı üretim modunda çalıştırır |
| `npm run lint` | ESLint ile kod kalitesi denetimi yapar |
| `npm run typecheck` | TypeScript tip kontrolünü çalıştırır (`tsc --noEmit`) |

---

## 7. Geliştirme Standartları ve Conventional Commits

### 7.1. Kalite İlkeleri

Bu projede tüm değişiklikler [AGENTS.md](./AGENTS.md) içindeki dört temel ilke öncelik sırasıyla (**1. Security -> 2. Performance -> 3. UX -> 4. Front-End Design Quality**) gözetilerek geliştirilir ve her anlamlı değişiklik sonrası `npm run lint`, `npm run typecheck` ve `npm run build` sıfır hata ile doğrulanır.

### 7.2. Conventional Commits Standardı

Tüm commit başlıkları **Conventional Commits** (`<tür>(<kapsam>): <kısa açıklama>`) biçiminde yazılır:

| Tür | Kullanım Alanı | Örnek Commit Başlığı |
| --- | --- | --- |
| `chore` | Altyapı, yapılandırma, bağımlılık bakımı | `chore(init): set up Next.js App Router, TypeScript strict, Tailwind CSS and ESLint` |
| `feat` | Yeni kullanıcı veya sistem özelliği | `feat(emergency): add AI-independent 8-category symptom check with 112 guidance` |
| `fix` | Hata düzeltmesi | `fix(layout): prevent horizontal overflow on narrow mobile viewports` |
| `docs` | Dokümantasyon ve yol haritası güncellemeleri | `docs(roadmap): define 10-phase roadmap, tech stack, project article and AI rules` |
| `refactor` | Davranış değiştirmeyen kod iyileştirmesi | `refactor(ui): simplify Badge variant class mapping` |
| `perf` | Performans iyileştirmesi | `perf(facilities): lazy-load map bundle via next/dynamic` |
| `test` | Test ekleme veya güncelleme | `test(emergency): add unit tests for all 8 emergency symptom categories` |
| `ci` | CI/CD iş akışı değişiklikleri | `ci(github): add lint, typecheck, test and build workflow` |

---

## 8. Kazanımlar, Gelecek Hedefleri ve Sonuç

### 8.1. Projenin Sağlayacağı Kazanımlar

#### Kullanıcı Açısından

- Sağlık belirtilerini daha düzenli ifade edebilme ve anlaşılır genel bilgilere erişebilme.
- Doktor görüşmelerine düzenli ön değerlendirme raporlarıyla daha hazırlıklı katılabilme.
- Yakındaki sağlık kuruluşları hakkında hızlı bilgi edinebilme.
- Metin ve Türkçe sesli giriş gibi farklı etkileşim yöntemlerinden yararlanabilme.

#### Teknik Açıdan

- Next.js, React ve strict TypeScript ile modern web uygulaması geliştirme.
- Supabase üzerinden kimlik doğrulama, PostgreSQL veritabanı ve RLS yönetimi.
- Sunucu tarafı yapay zekâ API entegrasyonu, erişim kontrolü, hız sınırlandırma ve deterministik acil kontrol tasarımı.
- Web Speech API ses tanıma ve konum/harita servislerinin web uygulamasına güvenli entegrasyonu.
- Git ve GitHub kullanılarak sürüm kontrolü, faz bazlı yol haritası ve proje yönetimi.

#### Toplumsal Açıdan

- Dijital sağlık okuryazarlığının desteklenmesi ve güvenilir ön bilgiye erişimin kolaylaştırılması.
- Bireylerin sağlık süreçlerine daha bilinçli hazırlanmasına ve acil durumlarda zaman kaybetmeden `112` / sağlık kuruluşlarına yönlenmesine katkı sağlanması.

### 8.2. Gelecek Hedefleri

İlerleyen geliştirme aşamalarında aşağıdaki alanların sürekli iyileştirilmesi ve genişletilmesi hedeflenmektedir:

- Yapay zekâ yanıtlarının doğruluğunu, bağlam tutarlılığını ve güvenilirliğini artırmak.
- Türkçe sesli etkileşim deneyimini ve doğal dil temizleme kalitesini geliştirmek.
- Doktor görüşmeleri için daha kapsamlı ve düzenli şikâyet raporları oluşturmak.
- Sağlık kuruluşlarının konum, kategori ve iletişim bilgilerini daha verimli sunmak.
- Kullanıcı deneyimini, WCAG erişilebilirliğini ve mobil uyumu sürekli iyileştirmek.
- Veri güvenliği, gizlilik ve izleme kontrollerini güçlendirmek.

### 8.3. Sonuç

AI Health Assistant; yapay zekâ ve modern web teknolojilerini güvenlik öncelikli bir mimaride bir araya getirerek bireylerin sağlık şikâyetlerini ifade etme, genel sağlık bilgilerine erişme ve sağlık hizmetlerine hazırlanma süreçlerini kolaylaştırmayı hedeflemektedir. Temel amaç, yapay zekâyı sağlık profesyonellerinin yerine koymak değil; kullanıcıların sağlık süreçlerinde daha bilinçli, hazırlıklı ve erişilebilir bir dijital deneyim yaşamalarına katkıda bulunmaktır.
