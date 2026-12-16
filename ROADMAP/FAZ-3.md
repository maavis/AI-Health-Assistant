# FAZ 3 — Veritabanı, Kullanıcı Yönetimi ve Güvenlik

**Durum:** Planlandı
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

- [ ] **3.1. Doğrulama kütüphanesi kurulumu:** Sunucu/istemci şema doğrulaması için `zod` paketinin kurulması ve [TECH_STACK.md](../TECH_STACK.md) dosyasının güncellenmesi.
- [ ] **3.2. Veritabanı şeması ve SQL göçleri:** `profiles` ve `health_profiles` tablolarının kısıtlamalar (`CHECK`), zaman damgaları, indeksler ve otomatik profil oluşturma tetikleyicisiyle tanımlanması.
- [ ] **3.3. RLS politikaları ve tip üretimi:** Tüm tablolarda `SELECT`, `INSERT`, `UPDATE`, `DELETE` için katı RLS politikalarının yazılması ve TypeScript veritabanı tiplerinin üretilmesi.
- [ ] **3.4. Oturum yenileme ve korumalı rotalar:** Sunucu tarafında `getUser()` ile doğrulanan oturum yenileme ve yetkisiz erişim yönlendirme katmanının uygulanması.
- [ ] **3.5. Kimlik doğrulama arayüzleri:** `/login`, `/register` ve `/reset-password` ekranlarının Server Action ve sunucu şema doğrulamasıyla geliştirilmesi.
- [ ] **3.6. Temel sağlık profili ve gizlilik koruması:** Kullanıcının alerji, kronik durum ve temel profil bilgilerini yönetebileceği ekranın, KVKK/gizlilik bilgilendirmesinin ve PHI loglama korumasının eklenmesi.
- [ ] **3.7. Güvenlik ve derleme doğrulaması:** RLS izolasyon, yetkisiz erişim ve `npm run lint`, `npm run typecheck`, `npm run build` testlerinin tamamlanıp kaydedilmesi.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` (App Router, Server Actions, Proxy/Middleware)
- **React** `19.3.1` ve **TypeScript** `6.0.3` (`strict` mode)
- **Tailwind CSS** `4.3.5`
- **Supabase Auth & PostgreSQL (RLS)** ([FAZ-2.md](./FAZ-2.md) altyapısı)
- **Zod** (Faz 3'te kurulacak — şema doğrulama)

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
