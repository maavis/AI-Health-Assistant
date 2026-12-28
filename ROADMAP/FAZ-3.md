# FAZ 3 — Veritabanı, Kullanıcı Yönetimi ve Güvenlik

**Durum:** Kod & SQL Göçü Tamamlandı (Canlı Supabase projesinde göç çalıştırma ve `.env.local` testi bekleniyor)
**Ön Koşullar / Bağımlılıklar:** [FAZ-2.md](./FAZ-2.md) tamamlanmış olmalı
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-2.md](./FAZ-2.md) · Sonraki: [FAZ-4.md](./FAZ-4.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Supabase PostgreSQL veritabanı şemasını, kullanıcı kayıt/giriş ve oturum yönetimini, Row Level Security (RLS) politikalarını, yetkilendirme katmanını ve hassas sağlık verilerinin (PHI) korunmasına yönelik güvenlik mekanizmalarını geliştirmek.

## Kapsam

- Kullanıcı profilleri (`profiles`), temel sağlık profilleri (`health_profiles`) ve oturum/sohbet/rapor ilişkisel şema göçleri (SQL migrations).
- E-posta/şifre ile kayıt, giriş, çıkış ve şifre sıfırlama akışları.
- Next.js App Router uyumlu oturum yenileme ve korumalı rota yetkilendirmesi.
- Tüm tablolarda kullanıcı bazlı (`auth.uid() = user_id`) RLS politikaları.
- Sunucu tarafı girdi doğrulama şemaları ve hassas sağlık verisi gizlilik kuralları (KVKK/GDPR bilgilendirmesi, hesap/veri silme temeli).

## Açıklamalı TODO Listesi

- [x] **3.1. Doğrulama kütüphanesi kurulumu:** Sunucu/istemci şema doğrulaması için `zod@4.6.7` paketinin kurulması ve [TECH_STACK.md](../TECH_STACK.md) dosyasının güncellenmesi.
- [x] **3.2. Veritabanı şeması ve SQL göçleri:** [supabase/migrations/202612160001_phase3_profiles_and_health_profiles.sql](../supabase/migrations/202612160001_phase3_profiles_and_health_profiles.sql) içinde `profiles` ve `health_profiles` tablolarının `CHECK` kısıtlamaları, `updated_at` tetikleyicisi, indeksler ve otomatik profil oluşturma tetikleyicisi (`handle_new_user`) ile tanımlanması.
- [x] **3.3. RLS politikaları ve tip üretimi:** Her iki tabloda `ENABLE` + `FORCE ROW LEVEL SECURITY`, `anon` erişim iptali, `SELECT`/`INSERT`/`UPDATE`/`DELETE` kullanıcı bazlı RLS politikalarının yazılması ve [src/types/database.ts](../src/types/database.ts) ile tip güvenli Supabase istemcilerinin bağlanması.
- [x] **3.4. Oturum yenileme ve korumalı rotalar:** [src/proxy.ts](../src/proxy.ts), [src/lib/supabase/proxy.ts](../src/lib/supabase/proxy.ts), [src/app/auth/callback/route.ts](../src/app/auth/callback/route.ts) ve açık yönlendirme korumalı [src/lib/security/redirect.ts](../src/lib/security/redirect.ts) ile `getUser()` doğrulamalı oturum katmanının uygulanması.
- [x] **3.5. Kimlik doğrulama arayüzleri:** `/login`, `/register`, `/reset-password` ve `/reset-password/update` ekranlarının Server Actions ([src/lib/auth/actions.ts](../src/lib/auth/actions.ts)), rate-limit ([src/lib/security/rateLimit.ts](../src/lib/security/rateLimit.ts)) ve erişilebilir UI bileşenleriyle (`Button`, `Input`, `Textarea`, `Select`, `Label`, `Alert`, `FormField`) geliştirilmesi.
- [x] **3.6. Temel sağlık profili ve gizlilik koruması:** Korumalı `/profile` ekranının ([src/app/profile/page.tsx](../src/app/profile/page.tsx)), KVKK/gizlilik bilgilendirmesinin, PHI-güvenli loglamanın ([src/lib/security/safeLog.ts](../src/lib/security/safeLog.ts)) ve onaylı profil silme akışının eklenmesi.
- [ ] **3.7. Canlı Supabase ve son güvenlik doğrulaması:** Kod, şema, açık yönlendirme, Zod sınır değerleri, SQL RLS statik denetimi ile `npm run lint`, `npm run typecheck` ve `npm run build` tamamlandı; `.env.local` yapılandırılıp SQL göçü canlı Supabase projesinde çalıştırıldıktan sonra canlı kayıt/giriş ve çift-kullanıcı RLS testi doğrulanacak.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` (App Router, Server Actions, Proxy/Middleware)
- **React** `19.3.1` ve **TypeScript** `6.0.3` (`strict` mode)
- **Tailwind CSS** `4.3.5`
- **Supabase Auth & PostgreSQL (RLS)** (`@supabase/supabase-js@2.120.0`, `@supabase/ssr@0.12.7`)
- **Zod** `4.6.7` (Kuruldu — şema ve sınır doğrulama)

## Güvenlik Gereksinimleri

- Sunucu tarafında kullanıcı kimliği asla istemci isteğinden alınmaz; her zaman doğrulanmış Supabase `getUser()` oturumundan elde edilir.
- Tüm veritabanı tablolarında RLS varsayılan olarak etkin olmalı; bir kullanıcı başka bir kullanıcının hiçbir kaydını okuyamamalı, değiştirememeli veya silememelidir.
- Kimlik doğrulama hata mesajları kayıtlı e-posta adreslerini ifşa etmeyecek (account enumeration koruması) şekilde tasarlanmalıdır.
- Sağlık verileri (PHI) sunucu konsol loglarına veya URL parametrelerine asla ham olarak yazılmamalıdır.
- Parola politikası, CSRF koruması ve kimlik doğrulama uç noktalarında brute-force/rate-limit koruması uygulanmalıdır.

## Performans Gereksinimleri

- Oturum yenileme katmanı statik varlıklarda (`_next/static`, `public`) gereksiz çalışmamalıdır.
- Veritabanı sorguları yalnızca gerekli sütunları seçmeli (`SELECT *` yerine açık sütun listesi) ve `user_id` indekslerinden yararlanmalıdır.
- Sunucu tarafı doğrulama ve veri erişimi istemci paketine sızdırılmamalıdır.

## UX Gereksinimleri

- Kayıt, giriş ve şifre sıfırlama formlarında alan bazlı, anlaşılır Türkçe doğrulama mesajları sunulmalıdır.
- Gönderim sırasında yüklenme durumu gösterilmeli ve çift tıklama/çift gönderim engellenmelidir.
- Oturum süresi dolduğunda kullanıcı dostu bildirimle giriş ekranına yönlendirilmeli, giriş sonrası hedeflenen sayfaya dönülebilmelidir.
- Sağlık profili silme veya hesap kapatma işlemlerinde açık onay istenmelidir.

## Front-End Tasarım Gereksinimleri

- Yeniden kullanılabilir `Button`, `Input`, `Label`, `Alert` ve `FormField` UI bileşenleri `src/components/ui/` altında oluşturulmalıdır.
- Kimlik doğrulama ve profil formları mobil öncelikli, yüksek kontrastlı (`>= 4.5:1`), açık/koyu tema uyumlu ve `44x44px` dokunma hedefli olmalıdır.
- Klavye navigasyonu, `focus-visible` halkaları, `aria-invalid` ve `aria-describedby` nitelikleri eksiksiz uygulanmalıdır.

## Test Senaryoları

1. **Kayıt, Giriş ve Çıkış Testi:** Geçerli kullanıcı bilgileriyle kayıt, giriş, oturum yenileme ve çıkış akışı uçtan uca çalışmalıdır.
2. **Yetkisiz Erişim Testi:** Oturumsuz kullanıcının korumalı sayfa ve Server Action çağrıları reddedilmelidir.
3. **RLS Çapraz Kullanıcı Testi:** A kullanıcısı, B kullanıcısının `profiles` veya `health_profiles` satırlarına erişememelidir.
4. **Sınır Değer ve Geçersiz Girdi Testi:** Hatalı e-posta, zayıf parola ve geçersiz sağlık profili alanları sunucuda reddedilmelidir.
5. **Log Gizliliği ve Build Testi:** Hata akışlarında PHI sızıntısı olmadığı, `lint`, `typecheck` ve `build` komutlarının geçtiği doğrulanmalıdır.

## Başarı Kriterleri

- Kullanıcılar güvenle hesap oluşturabilmekte, oturum açabilmekte ve temel sağlık profilini yönetebilmektedir.
- Tüm veritabanı tabloları RLS ve sunucu tarafı doğrulama ile korunmaktadır.
- Kimlik doğrulama ve temel UI form bileşenleri erişilebilir ve tutarlıdır.

## Tamamlanma Koşulları

- Faz 3 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- SQL göçlerinin, RLS test sonuçlarının ve [TECH_STACK.md](../TECH_STACK.md) güncellemelerinin kaydedilmesi.
- `npm run lint`, `npm run typecheck` ve `npm run build` komutlarının sıfır hata ile geçmesi.

## Doğrulama Sonuçları ve Test Kayıtları

- **Tarih:** 2026-12-16
- **Güvenlik, Doğrulama ve SQL RLS Statik Denetimi (`FAZ3_SECURITY_AND_VALIDATION_OK`):** Açık yönlendirme (`https://`, `//`, `/\`, `javascript:`), zayıf parola/KVKK eksikliği, Türkçe liste tekilleştirme, 30 madde / 500 karakter sınırları, SQL `ENABLE`/`FORCE ROW LEVEL SECURITY`, `anon` yetki iptali, 8 kullanıcı bazlı RLS politikası ve 14 paketin `TECH_STACK.md` uyumu doğrulandı.
- **Kod Kalitesi ve Derleme:** `npm run lint` (`EXIT=0`), `npm run typecheck` (`EXIT=0`), `npm run build` (`EXIT=0` — `/`, `/register`, `/reset-password`, `/reset-password/update` statik; `/login`, `/profile`, `/auth/callback` dinamik; `Proxy` aktif), `npm audit` (`0 vulnerabilities`).
- **Canlı Ortam Bekleyen Adım:** Kullanıcı kendi Supabase projesinde [202612160001_phase3_profiles_and_health_profiles.sql](../supabase/migrations/202612160001_phase3_profiles_and_health_profiles.sql) dosyasını çalıştırıp `.env.local` değerlerini girdikten sonra canlı kayıt/giriş ve 2 kullanıcıyla RLS izolasyon testi tamamlanarak madde `3.7` kapatılacaktır.
