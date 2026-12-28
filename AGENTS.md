# AGENTS.md — Antigravity & AI Geliştirme Kuralları

Bu dosya, **AI Health Assistant** projesinde çalışan Antigravity ve diğer tüm yapay zeka geliştirme ajanları için bağlayıcı mühendislik kurallarını tanımlar. Her görevde aşağıdaki **dört temel ilke** belirtilen öncelik sırasıyla uygulanır.

---

## 1. Dört Temel İlke (Öncelik Sırasıyla)

### 1. Security (Öncelik #1)
- Hiçbir API anahtarı, token veya gizli bilgi kaynak koda, dokümantasyona veya `.env.example` dosyasına yazılmaz. `.env` ve `.env.local` her zaman `.gitignore` kapsamındadır.
- Sunucu sırları (`OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) asla `NEXT_PUBLIC_` öneki almaz ve istemci bileşenlerine aktarılmaz.
- Tüm veritabanı tabloları Row Level Security (RLS) ile korunur; kullanıcı kimliği daima sunucu oturumundan doğrulanır.
- Tüm dış girdiler sunucu tarafında şema ve sınır değerleriyle doğrulanır; ham HTML işlenmez (`dangerouslySetInnerHTML` yasaktır).
- Sağlık verileri (PHI) loglara veya URL parametrelerine yazılmaz; AI asistanı tıbbi teşhis/reçete koymaz ve 8 acil belirti kategorisinde AI'dan bağımsız olarak Türkiye `112` / acil servise yönlendirir.
- Detaylı kural seti: [.cursor/rules/security.mdc](./.cursor/rules/security.mdc) *(Güvenlik, kimlik doğrulama, API, mikrofon/konum izni veya acil kontrol değişikliklerinden önce mutlaka oku.)*

### 2. Performance (Öncelik #2)
- Next.js App Router bileşenleri varsayılan olarak **Server Component** yazılır; `"use client"` yalnızca zorunlu yaprak bileşenlerde kullanılır.
- Gereksiz üçüncü taraf bağımlılık eklenmez; küçük yardımcılar `src/lib/` altında sıfır bağımlılıkla çözülür.
- Bağımsız sunucu sorguları paralel (`Promise.all`) yürütülür, listeler sayfalanır ve ağır bloklar `<Suspense>` ile ayrıştırılır.
- Core Web Vitals hedefleri (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) korunur.
- Detaylı kural seti: [.cursor/rules/performance.mdc](./.cursor/rules/performance.mdc) *(Veri çekimi, harita/ses entegrasyonu veya istemci bileşeni eklemeden önce oku.)*

### 3. UX (Öncelik #3)
- Tüm metinler sade, güven veren ve tutarlı Türkçe ile yazılır; tıbbi sorumluluk reddi ve acil yönlendirmeler açıkça sunulur.
- Her ekran yükleniyor (loading), boş durum (empty), hata (error) ve başarı (success) durumlarını eksiksiz yönetir.
- WCAG 2.1 AA erişilebilirlik standartları (semantik HTML, klavye navigasyonu, `<label>` / `aria-*`, renk dışı durum göstergeleri) zorunludur.
- Yıkıcı işlemlerde açık onay istenir; hata anında kullanıcı girdisi korunur.
- Detaylı kural seti: [.cursor/rules/ux.mdc](./.cursor/rules/ux.mdc) *(Yeni ekran, form, sohbet, sesli giriş veya uyarı akışı tasarlamadan önce oku.)*

### 4. Front-End Design Quality (Öncelik #4)
- Tekrar kullanılabilir, strict TypeScript tipli, mobil öncelikli (`mobile-first`) bileşenler `src/components/ui/` ve `src/components/layout/` altında düzenli tutulur.
- Açık/koyu tema desteği, yüksek kontrast (`>= 4.5:1`), temiz tipografi hiyerarşisi (sayfa başına tek `<h1>`) ve tutarlı Tailwind CSS v4 boşluk/renk ölçeği uygulanır.
- Koşullu sınıflar `src/lib/cn.ts` (`cn()`) ile birleştirilir; `375px` dahil yatay taşma oluşmaz.
- Detaylı kural seti: [.cursor/rules/frontend-design.mdc](./.cursor/rules/frontend-design.mdc) *(Yeni UI/layout bileşeni veya stil düzenlemesi yapmadan önce oku.)*

---

## 2. Token Dostu Faz Geliştirme İş Akışı

Bu proje **10 fazlı** (`FAZ-1.md`–`FAZ-10.md`) ve token verimli bir yol haritası izler:

1. **Yalnızca aktif fazı oku:** Önce kısa özet ve bağımlılıklar için [ROADMAP/ROADMAP.md](./ROADMAP/ROADMAP.md) dosyasına bak, ardından **yalnızca üzerinde çalışılan fazın** dosyasını (`ROADMAP/FAZ-X.md`) oku. Diğer faz dosyalarını gereksiz yere bağlama yükleme.
2. **Kural dosyalarını bilinçli oku:** Antigravity `AGENTS.md` dosyasını otomatik yükler ancak `.cursor/rules/*.mdc` dosyalarını otomatik yüklemez; ilgili alanda çalışırken yukarıdaki bağlantılardan ilgili `.mdc` dosyasını ayrıca oku.
3. **Kapsam disiplini:** Yalnızca aktif fazın kapsamındaki görevleri uygula; sonraki fazların bağımlılıklarını veya özelliklerini erken ekleme.
4. **TODO güncellemesi:** Tamamlanan her maddeyi ilgili `ROADMAP/FAZ-X.md` dosyasında `- [x]` olarak işaretle.
5. **Faz kapanış kaydı:** Faz tamamlandığında doğrulama komutlarını, test sonuçlarını ve tarihini ilgili faz dosyasına kaydet; [ROADMAP/ROADMAP.md](./ROADMAP/ROADMAP.md) durum tablosunu güncelle.
6. **Dokümantasyon tutarlılığı:** Yeni bir paket kurulduğunda [package.json](./package.json) ve [package-lock.json](./package-lock.json) ile doğrulayarak [TECH_STACK.md](./TECH_STACK.md) dosyasını güncelle. Henüz kurulmamış hiçbir teknolojiyi kurulu gibi gösterme.

---

## 3. Kod Kalitesi ve Zorunlu Doğrulama Komutları

Her anlamlı kod değişikliğinin ardından aşağıdaki üç komutun tamamı sıfır hata ile geçmelidir:

```bash
npm run lint
npm run typecheck
npm run build
```

- TypeScript `strict` modu gevşetilmez; `any`, `@ts-ignore` ve kural devre dışı bırakma yorumları zorunlu gerekçe olmadan kullanılmaz.

---

## 4. Git, GitHub ve Commit Standartları

- Commit başlıkları **Conventional Commits** standardına uymalıdır (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `perf:`, `ci:`).
- Kullanıcı açıkça izin vermedikçe GitHub uzak deposu (remote) bağlanmaz ve `git push` çalıştırılmaz.
- `.env` ve `.env.local` dosyaları asla commit edilmez.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
