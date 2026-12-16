# FAZ 10 — Test, Performans, Yayına Alma ve Bakım

**Durum:** Planlandı
**Ön Koşullar / Bağımlılıklar:** [FAZ-1.md](./FAZ-1.md)–[FAZ-9.md](./FAZ-9.md) tamamlanmış olmalı
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-9.md](./FAZ-9.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Tüm uygulamanın fonksiyonel, güvenlik, performans ve erişilebilirlik testlerini tamamlamak; CI/CD otomasyonunu kurmak, uygulamayı Vercel üzerinde güvenli biçimde yayına almak ve sürdürülebilir hata izleme ile bakım süreçlerini oluşturmak.

## Kapsam

- Otomatik birim/bileşen testleri (Vitest & Testing Library) ve uçtan uca (E2E) kullanıcı yolculuğu testleri (Playwright).
- Kapsamlı güvenlik denetimi: `Content-Security-Policy` (CSP), `Strict-Transport-Security` (HSTS), `npm audit`, RLS tam gözden geçirmesi ve istemci derlemesinde gizli anahtar taraması.
- Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) ve WCAG 2.1 AA erişilebilirlik denetimi/iyileştirmeleri.
- GitHub Actions CI boru hattı (`lint`, `typecheck`, `test`, `build`).
- Vercel üretim ve ön-izleme (preview) ortamı kurulumu, `/api/health` sağlık kontrolü uç noktası, PHI maskeli hata izleme, yedekleme ve bakım/geri alma (rollback) prosedürü.

## Açıklamalı TODO Listesi

- [ ] **10.1. Test altyapısı kurulumu:** Vitest, Testing Library ve Playwright paketlerinin kurulması, `package.json` test komutlarının eklenmesi ve [TECH_STACK.md](../TECH_STACK.md) dosyasının güncellenmesi.
- [ ] **10.2. Fonksiyonel birim ve entegrasyon testleri:** Doğrulama şemaları, Türkçe NLP temizleme ([FAZ-6.md](./FAZ-6.md)), 8 acil belirti kategorisi motoru ([FAZ-7.md](./FAZ-7.md)), koordinat doğrulama ([FAZ-8.md](./FAZ-8.md)) ve rapor servisleri ([FAZ-9.md](./FAZ-9.md)) için otomatik testlerin yazılması.
- [ ] **10.3. Uçtan uca (E2E) test paketi:** Kayıt/giriş, yazılı sohbet, acil durum `112` uyarısı, sağlık kuruluşu arama ve rapor oluşturma akışları için masaüstü ve mobil E2E testlerinin yazılması.
- [ ] **10.4. Güvenlik sıkılaştırma denetimi:** `next.config.ts` içine sıkı `CSP` ve üretimde `HSTS` eklenmesi, tüm RLS politikalarının ve API rate-limit kontrollerinin doğrulanması, `npm audit --omit=dev` ve istemci paketi gizli anahtar taramasının yapılması.
- [ ] **10.5. Performans ve erişilebilirlik iyileştirmesi:** Lighthouse / Core Web Vitals ölçümleri, paket boyutu analizi, klavye/ekran okuyucu ve renk kontrastı (WCAG 2.1 AA) denetiminin tamamlanması.
- [ ] **10.6. CI/CD ve sağlık kontrolü:** GitHub Actions CI iş akışının ve hassas detay sızdırmayan `/api/health` uç noktasının eklenmesi.
- [ ] **10.7. Vercel yayına alma, izleme ve bakım planı:** Kullanıcı onayıyla Vercel ortam değişkenleri ve domain yapılandırmasının yapılması, PHI maskeli hata izleme, veritabanı yedekleme, geri alma (rollback) ve periyodik bağımlılık bakım prosedürünün belgelenip canlı duman testlerinin tamamlanması.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` & **ESLint** `9.39.5` & **TypeScript** `6.0.3`
- **Vitest & Testing Library** (Faz 10'da kurulacak — birim/bileşen testleri)
- **Playwright** (Faz 10'da kurulacak — E2E testleri)
- **GitHub Actions** (Faz 10'da eklenecek — CI otomasyonu)
- **Vercel** (Faz 10'da yapılandırılacak — üretim barındırma ve dağıtım)
- **Lighthouse / Web Vitals** (Performans ve erişilebilirlik ölçümü)

## Güvenlik Gereksinimleri

- Üretim gizli anahtarları (`OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) yalnızca Vercel'in şifreli Environment Variables yöneticisinde saklanmalı, geliştirme ve üretim Supabase projeleri kesinlikle izole edilmelidir.
- Sıkı `Content-Security-Policy` (CSP) ve `Strict-Transport-Security` (HSTS) başlıkları canlı yanıtlarda doğrulanmalıdır.
- Hata izleme aracına gönderilen olaylarda sağlık verileri (PHI), e-posta, mesaj gövdesi ve konum koordinatları maskelenmeli/filtrelenmelidir.
- `/api/health` uç noktası sürüm detayı, iç altyapı adresi veya hata yığın izi ifşa etmemelidir.
- Kullanıcı onayı olmadan Vercel dağıtımı veya GitHub `push` işlemi yapılmamalıdır.

## Performans Gereksinimleri

- Hedef üretim Core Web Vitals eşikleri: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`.
- Statik sayfalar CDN üzerinden önbelleklenmeli, dinamik API yanıt süreleri ve soğuk başlangıç gecikmeleri izlenmelidir.
- İstemci paketinde gereksiz büyük bağımlılık veya sunucu kodu sızıntısı bulunmamalıdır.

## UX Gereksinimleri

- Tüm küresel hata sınırları (`error.tsx`, `global-error.tsx`), bulunamadı sayfaları (`not-found.tsx`) ve yükleme ekranları (`loading.tsx`) sakin, tutarlı Türkçe mesajlarla çalışmalıdır.
- Bakım veya kesinti durumunda bile acil sağlık durumlarında `112` yönlendirme bilgisi görünür kalmalıdır.

## Front-End Tasarım Gereksinimleri

- Tüm sayfalarda WCAG 2.1 AA kontrast (`>= 4.5:1`), tek `<h1>` kuralı, odak yönetimi ve `prefers-reduced-motion` uyumu doğrulanmalıdır.
- Üretim ortamında favicon, Open Graph metadata ve mobil ikonlar tüm ana tarayıcılarda test edilmelidir.

## Test Senaryoları

1. **Otomatik Birim ve Entegrasyon Testleri:** Tüm test paketi (8 acil kategori motoru ve Türkçe NLP dahil) %100 geçmelidir.
2. **E2E Regresyon Testleri:** Ana kullanıcı yolculukları masaüstü ve mobil profillerde hatasız tamamlanmalıdır.
3. **CI Geçit Testi:** Hatalı tip, lint veya kırık test içeren bir değişiklik CI tarafından engellenmelidir.
4. **Canlı Duman (Smoke) ve Güvenlik Başlığı Testi:** Vercel üretim URL'sinde ana sayfa, giriş, sohbet, acil yönlendirme, kuruluş arama, raporlama, `/api/health` ve HTTP güvenlik başlıkları doğrulanmalıdır.
5. **Geri Alma (Rollback) Provası:** Vercel önceki dağıtıma anında dönüş prosedürü ön-izleme ortamında doğrulanmalıdır.

## Başarı Kriterleri

- Tüm otomatik testler, güvenlik denetimleri, Core Web Vitals ve WCAG 2.1 AA hedefleri doğrulanmıştır.
- Uygulama Vercel üzerinde kararlı, izlenebilir ve güvenli biçimde yayındadır.
- Bakım, yedekleme ve geri alma süreçleri yazılı ve tekrarlanabilir durumdadır.

## Tamamlanma Koşulları

- Faz 10 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- Test, Lighthouse, güvenlik ve canlı duman testi sonuçlarının kaydedilmesi.
- [TECH_STACK.md](../TECH_STACK.md) son sürüm güncellemesi, `v1.0.0` sürüm notu ve `npm run lint`, `npm run typecheck`, `npm run build` onayı.
