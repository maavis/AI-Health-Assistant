# AI Health Assistant

Modern, güvenli, ölçeklenebilir ve sürdürülebilir bir yapay zekâ destekli sağlık asistanı web uygulaması.

> **Durum:** **Faz 1** (Proje Analizi ve Gereksinimler) ve **Faz 2** (Proje Altyapısı ve Geliştirme Ortamı — Next.js, TypeScript strict, Tailwind CSS, ESLint, Supabase SDK temel modülleri ve yerel Git) tamamlandı. Bir sonraki adım **Faz 3** ([ROADMAP/FAZ-3.md](./ROADMAP/FAZ-3.md) — Veritabanı, Kullanıcı Yönetimi ve Güvenlik) ve kullanıcı onayıyla Private GitHub deposuna ilk `push` işlemidir.

---

## Proje Dokümantasyonu

- [ROADMAP/ROADMAP.md](./ROADMAP/ROADMAP.md) — **10 fazlı** kısa yol haritası, bağımlılık tablosu ve faz dosyalarına bağlantılar (`FAZ-1.md`–`FAZ-10.md`)
- [docs/GEREKSINIM_ANALIZI.md](./docs/GEREKSINIM_ANALIZI.md) — Kullanıcı senaryoları (`UC-01`–`UC-08`), fonksiyonel/teknik gereksinimler, 8 acil belirti kategorisi ve sistem/veri mimarisi diyagramları
- [TECH_STACK.md](./TECH_STACK.md) — Kurulu ve planlanan tüm teknolojilerin kesin sürüm envanteri
- [PROJE_MAKALESI.md](./PROJE_MAKALESI.md) — Problem tanımı, çözüm mimarisi, hedef kitle ve kazanımlar
- [AGENTS.md](./AGENTS.md) — Antigravity ve AI geliştirme ilkeleri (Security, Performance, UX, Front-End Design)
- [.cursor/rules/](./.cursor/rules/) — Ayrıntılı AI geliştirme kural dosyaları (`security.mdc`, `performance.mdc`, `ux.mdc`, `frontend-design.mdc`)

---

## Kullanılan Teknolojiler

### Aktif Altyapı (Kurulu)
- **Next.js** `16.5.0` (App Router, Turbopack)
- **React** `19.3.1` / **React DOM** `19.3.1`
- **TypeScript** `6.0.3` (`strict` mode aktif)
- **Tailwind CSS** `4.3.5` (`@tailwindcss/postcss` `4.3.5`)
- **ESLint** `9.39.5` (`eslint-config-next` `16.5.0`)
- **Supabase SDK** (`@supabase/supabase-js` `2.120.0`, `@supabase/ssr` `0.12.7`) — temel istemci/sunucu yardımcıları hazır

### İlerleyen Fazlarda Entegre Edilecek Teknolojiler (Planlanan)
- **Supabase PostgreSQL, Auth & RLS + Zod** (Faz 3 — Veritabanı şeması, oturum yönetimi ve doğrulama)
- **OpenAI API** (Faz 4 — Sunucu tarafı akışlı sağlık asistanı motoru)
- **Web Speech API** (Faz 6 — Türkçe sesli şikâyet girişi)
- **Geolocation API & Harita Katmanı** (Faz 8 — Konum tabanlı sağlık kuruluşu bulma)
- **Vitest, Playwright, GitHub Actions & Vercel** (Faz 10 — Test otomasyonu, CI ve canlı yayın)

Tüm paket sürümlerinin detaylı listesi için [TECH_STACK.md](./TECH_STACK.md) dosyasına bakın.

---

## Proje Klasör Yapısı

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
│   ├── lib/                # Ortak yardımcı fonksiyonlar ve uygulama yapılandırması
│   └── types/              # Paylaşılan TypeScript tip tanımları
├── .env.example            # Ortam değişkenleri şablonu (gizli anahtar içermez)
├── .gitignore              # Git dışında tutulacak dosya ve klasörler (.env, .env.local, node_modules, .next)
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

## Yerel Kurulum

### Gereksinimler
- **Node.js** `20.9+` (doğrulanan ortam: `v24.20.0`)
- **npm** `10+` (doğrulanan ortam: `11.19.0`)

### Kurulum Adımları

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

2. Ortam değişkeni şablonunu yerel dosyanıza kopyalayın:
   ```bash
   cp .env.example .env.local
   ```
   *(Windows PowerShell için: `Copy-Item .env.example .env.local`)*

   > **Güvenlik Uyarısı:** `.env` ve `.env.local` dosyaları [.gitignore](./.gitignore) ile Git dışında tutulur. Gizli anahtarları asla sürüm kontrolüne eklemeyin.

3. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

4. Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

---

## Geliştirme ve Doğrulama Komutları

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Yerel geliştirme sunucusunu başlatır |
| `npm run build` | Üretim (production) derlemesini oluşturur |
| `npm run start` | Derlenmiş uygulamayı üretim modunda çalıştırır |
| `npm run lint` | ESLint ile kod kalitesi denetimi yapar |
| `npm run typecheck` | TypeScript tip kontrolünü çalıştırır (`tsc --noEmit`) |

---

## GitHub ve Conventional Commits Standardı

Bu projede tüm commit başlıkları **Conventional Commits** (`<tür>(<kapsam>): <kısa açıklama>`) standardına uygun yazılır:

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

### İlk Commitler İçin Önerilen Başlıklar

Yerel Git deposu başlatıldığında mevcut Faz 1 + Faz 2 (çekirdek web altyapısı) teslimatı aşağıdaki Conventional Commits başlıklarıyla kaydedilebilir (GitHub bağlantısı ve `push` yalnızca açık onayınızla yapılmalıdır):

1. `chore(init): scaffold Next.js 16 App Router foundation with strict TypeScript, Tailwind CSS and ESLint`
2. `docs(roadmap): add 10-phase ROADMAP, TECH_STACK, PROJE_MAKALESI, AGENTS and Cursor rules`
