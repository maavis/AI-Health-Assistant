# Teknoloji ve Sürüm Dokümantasyonu (TECH_STACK)

Bu doküman, **Şifayı Kaptım** (*"Sağlığın hep yanında."*) projesinde kullanılan tüm teknolojilerin kesin sürümlerini, kullanım amaçlarını ve mimari rollerini belgeler. Kurulu paket sürümleri doğrudan [package.json](./package.json) ve [package-lock.json](./package-lock.json) dosyalarından doğrulanmıştır.

**Son Doğrulama Tarihi:** 2026-12-28 (Faz 1–2, 6–8 Tamamlandı · Faz 3–5, 9–10 Kod, Test, Güvenlik & CI Hazır)

---

## 1. Çalışma Ortamı (Runtime & Araçlar)

| Teknoloji Adı | Kesin Sürüm | Kullanım Amacı | Projedeki Rolü |
| --- | --- | --- | --- |
| **Node.js** | `24.20.0` | Sunucu tarafı JavaScript çalışma zamanı | Next.js derleme, geliştirme sunucusu ve sunucu bileşenlerinin çalıştırılması |
| **npm** | `11.19.0` | Bağımlılık ve betik yönetimi | Paket kurulumu, kilit dosyası (`package-lock.json`) ve proje komutlarının yürütülmesi |
| **Web Speech API** | Tarayıcı Yerleşik (`tr-TR`) | Türkçe sesli şikâyet girişi (Faz 6 — ek npm paketi yok) | `src/hooks/useSpeechRecognition.ts` ve `src/lib/nlp/cleanTurkishTranscript.ts` üzerinden onaylı ses-metin akışı |
| **Geolocation API & OpenStreetMap Overpass** | Tarayıcı Yerleşik + Canlı OSM API | Açık izinli konum ve gerçek sağlık kuruluşu verisi (Faz 8 — API anahtarsız) | `src/hooks/useGeolocation.ts` ve `/api/facilities/nearby` üzerinden gerçek zamanlı kuruluş sorgusu |
| **WebRTC & MediaDevices API** | Tarayıcı Yerleşik (ek npm paketi yok) | Açık izinli kamera/mikrofon kontrolü ve canlı görüşme istemci altyapısı | `src/hooks/useMediaDevices.ts`, `src/lib/consultations/webrtcClient.ts` ve `/api/consultations/[id]/join-token` |

---

## 2. Kurulu Üretim Bağımlılıkları (`dependencies`)

| Teknoloji Adı | `package.json` Aralığı | Kesin Kilit Sürümü (`package-lock.json`) | Kullanım Amacı | Projedeki Rolü |
| --- | --- | --- | --- | --- |
| **Next.js** (`next`) | `^16.5.0` | `16.5.0` | Full-stack React web çatısı | App Router yönlendirmesi, Server/Client Components, Turbopack derleyici, HTTP güvenlik başlıkları |
| **React** (`react`) | `^19.3.1` | `19.3.1` | Bileşen tabanlı kullanıcı arayüzü kütüphanesi | Tekrar kullanılabilir UI/layout bileşenleri, `useSyncExternalStore` ve modern React mimarisi |
| **React DOM** (`react-dom`) | `^19.3.1` | `19.3.1` | Tarayıcı ve SSR DOM bağlayıcısı | React bileşenlerinin HTML/DOM olarak işlenmesi ve hidrasyonu |
| **Supabase JS** (`@supabase/supabase-js`) | `^2.120.0` | `2.120.0` | Supabase resmi istemci SDK'sı | PostgreSQL veri erişimi ve kimlik doğrulama temel istemcisi (Faz 2 altyapısı; şema/RLS Faz 3'te) |
| **Supabase SSR** (`@supabase/ssr`) | `^0.12.7` | `0.12.7` | Next.js App Router cookie tabanlı SSR bağlayıcısı | `src/lib/supabase/server.ts`, `client.ts` ve `proxy.ts` üzerinden güvenli oturum yönetimi |
| **Zod** (`zod`) | `^4.6.7` | `4.6.7` | Çalışma zamanı şema doğrulama kütüphanesi | Kimlik doğrulama, sağlık profili ve sohbet istek doğrulamaları (`src/lib/validations/`) |
| **OpenAI SDK** (`openai`) | `^7.80.0` | `7.80.0` | Resmi OpenAI Node.js SDK'sı (yalnızca sunucu tarafı) | Responses API (`store: false`, streaming) üzerinden güvenli sağlık ön bilgilendirme motoru (`src/lib/ai/`) |
| **Leaflet** (`leaflet`) | `^1.9.4` | `1.9.4` | Hafif etkileşimli harita kütüphanesi (`next/dynamic`, `ssr: false`) | Yalnızca `/facilities` sayfasında yüklenen OpenStreetMap tabanlı sağlık kuruluşu haritası (Faz 8) |

---

## 3. Kurulu Geliştirme ve Kalite Bağımlılıkları (`devDependencies`)

| Teknoloji Adı | `package.json` Aralığı | Kesin Kilit Sürümü (`package-lock.json`) | Kullanım Amacı | Projedeki Rolü |
| --- | --- | --- | --- | --- |
| **TypeScript** (`typescript`) | `^6.0.3` | `6.0.3` | Statik tip denetimi | `strict: true` ve ek sıkı kurallarla derleme öncesi hata yakalama, güvenli veri sözleşmeleri |
| **Tailwind CSS** (`tailwindcss`) | `^4.3.5` | `4.3.5` | Yardımcı sınıf (utility-first) CSS çatısı | Responsive, açık/koyu tema uyumlu, tutarlı tasarım sistemi ve hızlı arayüz geliştirme |
| **@tailwindcss/postcss** | `^4.3.5` | `4.3.5` | Tailwind CSS v4 PostCSS eklentisi | `postcss.config.mjs` üzerinden CSS derleme hattının çalıştırılması |
| **ESLint** (`eslint`) | `^9.39.5` | `9.39.5` | Statik kod analizi ve lint aracı | Kod kalitesi, erişilebilirlik ve güvenlik anti-pattern denetimi (`eslint.config.mjs`) |
| **eslint-config-next** | `^16.5.0` | `16.5.0` | Next.js resmi ESLint kuralları | `core-web-vitals` ve `typescript` flat config kural setlerinin uygulanması |
| **@types/node** | `^24.0.0` | `24.19.4` | Node.js TypeScript tip tanımları | Node.js 24 LTS çalışma zamanı API'leri için tam tip güvenliği |
| **@types/react** | `^19.3.3` | `19.3.3` | React TypeScript tip tanımları | React 19 bileşen ve hook'ları için tip doğrulaması |
| **@types/react-dom** | `^19.3.0` | `19.3.0` | React DOM TypeScript tip tanımları | React DOM API'leri için tip doğrulaması |
| **@types/leaflet** | `^1.9.23` | `1.9.23` | Leaflet TypeScript tip tanımları | `FacilitiesMapCanvas.tsx` içinde strict TypeScript harita tip güvenliği |
| **Vitest** (`vitest`) | `^5.1.2` | `5.1.2` | Hızlı birim ve bileşen test çalıştırıcısı | `tests/unit/` altındaki doğrulama, NLP, 8 acil belirti, mesafe, rapor ve bileşen testleri (Faz 10) |
| **@vitejs/plugin-react** | `^6.4.0` | `6.4.0` | Vitest için React/JSX dönüştürücü eklentisi | `vitest.config.mts` içinde React 19 bileşen test desteği |
| **jsdom** (`jsdom`) | `^31.3.0` | `31.3.0` | Tarayıcı DOM simülasyonu | Bileşen testleri için hafif DOM ortamı |
| **@testing-library/react** | `^16.3.3` | `16.3.3` | Erişilebilirlik odaklı React bileşen testi | `EmergencyAlertCard` ve `MedicalDisclaimerBanner` davranış/erişilebilirlik testleri |
| **@testing-library/jest-dom** | `^8.0.0` | `8.0.0` | DOM doğrulama matcher'ları | `toBeInTheDocument`, `toHaveAttribute` gibi okunabilir DOM doğrulamaları |
| **Playwright** (`@playwright/test`) | `^1.66.1` | `1.66.1` | Uçtan uca (E2E) tarayıcı test çatısı | `tests/e2e/` altında masaüstü ve mobil (`375px`) regresyon, güvenlik başlığı ve yönlendirme testleri |

> **Uyumluluk Doğrulaması:** `eslint-config-next@16.5.0` paketi `typescript >= 4.8.4 < 6.1.0` ve `eslint >= 9.0.0` (dahili `eslint-plugin-react` ve `eslint-plugin-jsx-a11y` nedeniyle ESLint `9.x`) eş bağımlılıklarını gerektirmektedir. Seçilen `typescript@6.0.3` ve `eslint@9.39.5` sürümleri sıfır eş bağımlılık çatışması ve sıfır güvenlik açığı (`npm audit`: 0) ile doğrulanmıştır.

---

## 4. Planlanan / Canlı Kurulum Bekleyen Platformlar

Aşağıdaki barındırma platformu henüz canlı ortama bağlanmamıştır; kurulum ve bakım adımları [docs/DEPLOYMENT_AND_MAINTENANCE.md](./docs/DEPLOYMENT_AND_MAINTENANCE.md) dosyasında belgelenmiştir. *(GitHub Actions CI iş akışı `.github/workflows/ci.yml` olarak Faz 10'da eklendi.)*

| Teknoloji Adı | Durum | Hedef Faz | Planlanan Kullanım Amacı | Planlanan Projedeki Rolü |
| --- | --- | --- | --- | --- |
| **Vercel** | Canlı Yayın Bekliyor (Kılavuz Hazır) | Faz 10 (`10.7`) | Üretim ve Preview barındırma | Kullanıcı onayıyla şifreli ortam değişkenleri, HTTPS alan adı, canlı duman testi ve anında rollback |
| **WebRTC SFU / TURN & Hekim Tele-Tıp Servisi** | Harici Servis Entegrasyonu Bekliyor | Canlı Doktor Görüşmesi | İki taraflı gerçek zamanlı ses/görüntü aktarımı ve hekim oturum yönetimi | LiveKit / Daily / Twilio Video gibi yönetilen SFU+TURN altyapısı ve arka plan Web Push (VAPID) servisi |

---

## 5. Sürüm Güncelleme Politikası

1. Projeye yeni bir paket eklendiğinde veya sürüm yükseltildiğinde, önce `npm install`, `npm run lint`, `npm run typecheck` ve `npm run build` doğrulamaları yapılır.
2. Ardından [package-lock.json](./package-lock.json) içindeki kesin sürüm okunarak bu doküman güncellenir.
3. Henüz kurulmamış hiçbir teknoloji kurulu gibi gösterilmez.
