# FAZ 2 — Proje Altyapısı ve Geliştirme Ortamının Kurulması

**Durum:** Tamamlandı (Yerel Git ve Private GitHub `origin` bağlantısı kuruldu; main dalı GitHub ile senkronize edildi ve teknik kontroller başarıyla tamamlandı.)
**Ön Koşullar / Bağımlılıklar:** [FAZ-1.md](./FAZ-1.md) tamamlanmış olmalı
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-1.md](./FAZ-1.md) · Sonraki: [FAZ-3.md](./FAZ-3.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Next.js, React, TypeScript, Tailwind CSS, ESLint ve Supabase altyapısını hazırlamak; modüler klasör yapısı, ortam değişkeni şablonu, geliştirme standartları ve GitHub deposu kurulumuyla güvenli bir geliştirme ortamı oluşturmak.

## Kapsam

- Next.js (App Router), React, TypeScript (`strict` mode), Tailwind CSS ve ESLint çekirdek kurulumu.
- Modüler klasör yapısının (`src/app`, `src/components`, `src/lib`, `src/hooks`, `src/types`, `public`) ve temel güvenlik başlıklarının (`next.config.ts`) oluşturulması.
- `.env.example`, `.gitignore` ve `README.md` (Conventional Commits dahil) dosyalarının hazırlanması.
- Çalışır durumda, responsive ve tekrar kullanılabilir bileşenlere dayalı başlangıç sayfası.
- Supabase proje/SDK temel altyapısının (`@supabase/supabase-js`, `@supabase/ssr`) ve bağlantı modüllerinin hazırlanması.
- Yerel Git deposu başlatma ve kullanıcı onayıyla GitHub deposu bağlantısının kurulması.

## Açıklamalı TODO Listesi

- [x] **2.1. Çekirdek web altyapısı kurulumu:** Uyumlu kararlı sürümlerle `next@16.5.0`, `react@19.3.1`, `react-dom@19.3.1`, `typescript@6.0.3`, `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `eslint@9.39.5` ve `eslint-config-next@16.5.0` kurulumunun yapılması.
- [x] **2.2. Strict TypeScript, Tailwind ve ESLint yapılandırması:** `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess`, `noImplicitOverride`), `postcss.config.mjs` ve `eslint.config.mjs` dosyalarının hazırlanması.
- [x] **2.3. Modüler klasör yapısı ve başlangıç sayfası:** `src/app`, `src/components/{layout,ui}`, `src/lib`, `src/hooks`, `src/types`, `public` yapısının ve çalışır durumdaki başlangıç sayfasının oluşturulması.
- [x] **2.4. Güvenlik başlıkları ve ortam şablonu:** `next.config.ts` (`poweredByHeader: false` ve temel HTTP başlıkları), `.env.example` (gizli anahtarsız) ve `.gitignore` (`.env`, `.env.local`, `node_modules`, `.next` dışlamaları) yapılandırması.
- [x] **2.5. Geliştirme standartları ve README:** [README.md](../README.md), [TECH_STACK.md](../TECH_STACK.md), [AGENTS.md](../AGENTS.md) ve `.cursor/rules/` dosyalarının hazırlanması ve `npm run lint`, `npm run typecheck`, `npm run build` komutlarının doğrulanması.
- [x] **2.6. Supabase temel altyapı hazırlığı:** `@supabase/supabase-js@2.120.0` ve `@supabase/ssr@0.12.7` paketlerinin kurulması, `src/lib/supabase/` (`env.ts`, `client.ts`, `server.ts`) istemci/sunucu yardımcılarının ve ortam değişkeni doğrulamasının eklenmesi, [TECH_STACK.md](../TECH_STACK.md) sürüm kaydının güncellenmesi.
- [x] **2.7. Git ve GitHub deposu kurulumu:** Yerel Git deposu (`main`) başlatıldı, `user.name` / `user.email` yapılandırıldı, `.gitignore` ve 44 dosyalık gizli anahtar/PHI taraması (`SECRET_SCAN_OK`) doğrulandı. Conventional Commits standardıyla commit'ler alındı. Private GitHub deposu `origin` olarak bağlandı ve `main` dalı GitHub'a gönderildi. `git fetch origin` ve `git status -sb` ile yerel ve uzak deponun `cdc8874` commit'inde senkronize olduğu doğrulandı.

## Kullanılacak Teknolojiler

- **Kurulu:** Next.js `16.5.0`, React `19.3.1`, React DOM `19.3.1`, TypeScript `6.0.3`, Tailwind CSS `4.3.5`, `@tailwindcss/postcss` `4.3.5`, ESLint `9.39.5`, `eslint-config-next` `16.5.0`, `@supabase/supabase-js` `2.120.0`, `@supabase/ssr` `0.12.7`, Git `2.56.1` (Bkz. [TECH_STACK.md](../TECH_STACK.md))

## Güvenlik Gereksinimleri

- Hiçbir API anahtarı veya gizli bilgi koda veya `.env.example` dosyasına yazılmamalı; `.env` ve `.env.local` kesinlikle `.gitignore` kapsamında kalmalıdır.
- `SUPABASE_SERVICE_ROLE_KEY` hiçbir zaman `NEXT_PUBLIC_` öneki almamalı ve istemci bileşenlerine aktarılmamalıdır.
- `next.config.ts` içinde `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` ve `Permissions-Policy` başlıkları korunmalıdır.
- `npm audit` çıktısında yüksek/kritik güvenlik açığı bulunmamalıdır.

## Performans Gereksinimleri

- Başlangıç sayfası ve yerleşim bileşenleri varsayılan olarak Server Component olmalıdır.
- Gereksiz üçüncü taraf bağımlılık eklenmemeli; `src/lib/cn.ts` gibi küçük yardımcılar sıfır bağımlılıkla tutulmalıdır.
- Üretim derlemesi (`npm run build`) hızlı ve statik ön oluşturmaya uygun olmalıdır.

## UX Gereksinimleri

- Başlangıç ekranı kurulumun sağlıklı çalıştığını ve uygulamanın mevcut aşamasını sade Türkçe metinlerle göstermelidir.
- Semantik HTML5 etiketleri (`header`, `main`, `section`, `footer`) ve `lang="tr"` kullanılmalıdır.
- Yerel kurulum adımları [README.md](../README.md) içinde yeni bir geliştiricinin sorunsuz uygulayabileceği açıklıkta olmalıdır.

## Front-End Tasarım Gereksinimleri

- Açık/koyu tema destekli, yüksek kontrastlı (`slate` & `teal`) görsel temel ve tekrar kullanılabilir bileşenler (`Container`, `Header`, `Footer`, `Card`, `Badge`) uygulanmalıdır.
- Mobil (`375px`), tablet ve masaüstü görünümünde yatay taşma olmamalıdır.

## Test Senaryoları

1. **Derleme ve Kalite Testi:** `npm run lint`, `npm run typecheck` ve `npm run build` sıfır hata ile geçmelidir.
2. **Git Güvenlik Kontrolü:** `git status --ignored` ile `.env.local`, `node_modules` ve `.next` dosyalarının izlenmediği doğrulanmalıdır.
3. **Supabase Bağlantı Duman Testi (2.6 sonrası):** Ortam değişkenleri doğrulaması eksik anahtarda güvenli hata vermeli; geçerli yerel ortamda Supabase istemcisi hatasız başlatılmalıdır.
4. **Bağımlılık Güvenliği Testi:** `npm audit` sıfır kritik/yüksek açık dönmelidir.

## Başarı Kriterleri

- Çekirdek Next.js + TypeScript strict + Tailwind CSS + ESLint altyapısı ve Supabase bağlantı temeli hatasız çalışmaktadır.
- GitHub deposu temiz `.gitignore` ve Conventional Commits geçmişiyle oluşturulmuştur.
- [TECH_STACK.md](../TECH_STACK.md) kurulu tüm paketlerin kesin kilit sürümleriyle günceldir.

## Tamamlanma Koşulları

- Faz 2 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- `npm run lint`, `npm run typecheck` ve `npm run build` sonuçlarının kaydedilmesi.
- [FAZ-3.md](./FAZ-3.md) veritabanı ve kimlik doğrulama aşamasına geçmeye hazır olunması.

## Tamamlanma Sonuçları ve Test Kayıtları

- **Tarih:** 2026-12-16
- **Bağımlılık ve Güvenlik (`npm audit`):** `0 vulnerabilities` (`@supabase/supabase-js@2.120.0`, `@supabase/ssr@0.12.7` dahil 13 paket `package-lock.json` ile doğrulandı).
- **Gizli Bilgi ve `.gitignore` Taraması:** 44 aday dosya tarandı (`SECRET_SCAN_OK`: 0 gizli anahtar, 0 yasaklı `.env` dosyası); `git check-ignore -v` ile `.env`, `.env.local`, `node_modules` ve `.next` dışlamaları doğrulandı.
- **Supabase Ortam Duman Testi (`SUPABASE_ENV_SMOKE_OK`):** Eksik ve geçersiz (`javascript:`) URL'ler güvenli biçimde reddedildi; geçerli `https://` yapılandırması doğrulandı.
- **Kod Kalitesi ve Derleme:** `npm run lint` (`EXIT=0`), `npm run typecheck` (`EXIT=0`), `npm run build` (`EXIT=0`, Next.js `16.5.0` Turbopack).
- **Git / GitHub Durumu:** Private GitHub deposu `origin` olarak bağlandı ve `main` dalı GitHub'a gönderildi; `git fetch origin` ve `git status -sb` ile yerel ve uzak deponun `cdc8874` commit'inde senkronize olduğu doğrulandı.
