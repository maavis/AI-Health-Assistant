# FAZ 8 — Konum Tabanlı Sağlık Kuruluşu Bulma

**Durum:** Tamamlandı
**Ön Koşullar / Bağımlılıklar:** [FAZ-2.md](./FAZ-2.md) ve [FAZ-7.md](./FAZ-7.md) tamamlanmış olmalı
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-7.md](./FAZ-7.md) · Sonraki: [FAZ-9.md](./FAZ-9.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Kullanıcının açık izniyle konum bilgisini alarak yakındaki hastaneleri, acil servisleri, aile sağlığı merkezlerini ve sağlık kuruluşlarını etkileşimli harita ve erişilebilir liste görünümünde sunmak.

## Kapsam

- Kullanıcı iznine dayalı konum alma akışı (Tarayıcı Geolocation API) + konum izni verilmediğinde manuel il/ilçe arama seçeneği.
- Yakındaki sağlık kuruluşlarını (hastane, acil servis, klinik, eczane/sağlık noktası) getiren sunucu tarafı proxy API rotası (`/api/facilities/nearby`).
- Etkileşimli harita görünümü (OpenStreetMap / Leaflet veya seçilecek harita servisi — `next/dynamic` ile kod bölünmüş) ve eş zamanlı erişilebilir liste görünümü.
- Kuruluş detay kartı: ad, tür, tahmini mesafe, adres, telefon (varsa) ve güvenli harita yol tarifi bağlantısı.
- [FAZ-7.md](./FAZ-7.md) acil durum uyarı kartından "En Yakın Acil Servisleri Gör" hızlı erişimi.
- `next.config.ts` içindeki `Permissions-Policy` başlığının `geolocation=(self)` olacak şekilde kontrollü güncellenmesi.

## Açıklamalı TODO Listesi

- [x] **8.1. İzin politikası ve harita paketi seçimi:** [next.config.ts](../next.config.ts) içinde `Permissions-Policy: camera=(), microphone=(self), geolocation=(self)` güncellendi, `leaflet@1.9.4` ve `@types/leaflet@1.9.23` kuruldu ve [TECH_STACK.md](../TECH_STACK.md) `package-lock.json` ile senkronize edildi.
- [x] **8.2. Sunucu tarafı sağlık kuruluşu arama API'si:** [src/app/api/facilities/nearby/route.ts](../src/app/api/facilities/nearby/route.ts), [src/lib/validations/facilities.ts](../src/lib/validations/facilities.ts), [src/lib/facilities/distance.ts](../src/lib/facilities/distance.ts) ve [src/lib/facilities/overpass.ts](../src/lib/facilities/overpass.ts) ile Zod doğrulamalı (`lat`, `lng`, `radius`, `category`), Haversine mesafeli, katı `emergency=yes` doğrulamalı, kaba ızgara önbellekli ve rate-limitli canlı OpenStreetMap Overpass uç noktası geliştirildi.
- [x] **8.3. İzin tabanlı konum hook'u:** [src/hooks/useGeolocation.ts](../src/hooks/useGeolocation.ts) açık kullanıcı tıklamasıyla çalışan, izin reddi/zaman aşımı/desteklenmeyen tarayıcı durumlarını yöneten ve koordinat saklamayan/loglamayan yapıda yazıldı.
- [x] **8.4. Harita ve erişilebilir liste bileşeni:** Kod bölünmüş (`next/dynamic`, `ssr: false`) [FacilitiesMapCanvas.tsx](../src/components/facilities/FacilitiesMapCanvas.tsx), [MapErrorBoundary.tsx](../src/components/facilities/MapErrorBoundary.tsx), [FacilityListCard.tsx](../src/components/facilities/FacilityListCard.tsx), [FacilitiesFinder.tsx](../src/components/facilities/FacilitiesFinder.tsx) ve [src/app/facilities/page.tsx](../src/app/facilities/page.tsx) geliştirildi.
- [x] **8.5. Manuel konum yedeği ve acil akış bağlantısı:** [src/lib/facilities/turkeyLocations.ts](../src/lib/facilities/turkeyLocations.ts) ile manuel İl/İlçe seçimi eklendi ve [ChatWorkspaceWithEmergency.tsx](../src/components/chat/ChatWorkspaceWithEmergency.tsx) üzerinden Faz 7 `EmergencyAlertCard` bileşenine `/facilities?category=emergency` bağlantısı bağlandı.
- [x] **8.6. Doğrulama ve faz kapanışı:** Koordinat doğrulama, Haversine mesafe, katı `emergency=yes` filtreleme, manuel il/ilçe, harita hata sınırı, `npm run lint`, `npm run typecheck`, `npm run build` ve `npm audit` doğrulamaları tamamlanıp kaydedildi.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` (App Router, `next/dynamic`, Route Handlers)
- **React** `19.3.1` & **TypeScript** `6.0.3` & **Tailwind CSS** `4.3.5`
- **Tarayıcı Geolocation API** (Yerleşik API — açık kullanıcı izniyle)
- **Leaflet** `1.9.4` (`@types/leaflet@1.9.23`) + **OpenStreetMap / Overpass API** (Canlı veri, API anahtarsız, `next/dynamic` ile kod bölünmüş)

## Güvenlik Gereksinimleri

- Konum bilgisi sayfa yüklenir yüklenmez otomatik istenmemeli; açık bilgilendirme metni ve kullanıcı tıklaması sonrasında talep edilmelidir.
- Kullanıcının hassas GPS koordinatları veritabanında kalıcı olarak saklanmamalı ve sunucu loglarına yazılmamalıdır.
- `/api/facilities/nearby` uç noktası koordinatları sunucuda sıkı sayısal aralıkla doğrulamalı, harici harita/servis API anahtarı kullanılıyorsa yalnızca sunucu ortamında tutmalı ve hız sınırlaması uygulamalıdır.
- Dış yol tarifi bağlantıları `rel="noopener noreferrer"` ve doğrulanmış güvenli URL şemasıyla (`https://`) üretilmelidir.

## Performans Gereksinimleri

- Harita kütüphanesi `next/dynamic` ile yalnızca `/facilities` (sağlık kuruluşları) sayfasında istemci tarafında yüklenmeli; ana sayfa ve sohbet sayfasının JS paket boyutunu artırmamalıdır.
- Yakın konum sorguları kısa süreli bellek/HTTP önbelleği ve sonuç sayısı sınırı (ör. en yakın 20 kuruluş) ile hızlı tutulmalıdır.
- Harita alanı sabit yükseklik/oran kapsayıcısıyla sarılarak CLS (`<= 0.1`) korunmalıdır.

## UX Gereksinimleri

- Konum izni istenmeden önce "Konumunuz yalnızca yakındaki sağlık kuruluşlarını listelemek için kullanılır ve kaydedilmez" açıklaması gösterilmelidir.
- Konum izni reddedilirse veya cihaz konum sağlayamazsa ekran kilitlenmemeli; manuel il/ilçe seçimiyle arama yapılabilmelidir.
- Yükleniyor, sonuç bulunamadı (yarıçapı genişletme önerisiyle) ve harita servisi hata durumları net Türkçe mesajlarla yönetilmelidir.

## Front-End Tasarım Gereksinimleri

- Mobilde harita ve liste arasında kolay geçiş (sekme veya üstte harita + altta liste); masaüstünde yan yana bölünmüş düzen kullanılmalıdır.
- Harita içeriğine alternatif olarak tüm sağlık kuruluşları klavye ve ekran okuyucuyla gezilebilen semantik liste kartlarında sunulmalıdır.
- Acil servisler net rozet ve ikonla ayırt edilebilir olmalıdır.

## Test Senaryoları

1. **Konum İzni ve Reddi Testi:** İzin verildiğinde yakındaki kuruluşlar listelenmeli; izin reddedildiğinde manuel il/ilçe aramasına sorunsuz geçilmelidir.
2. **Koordinat Doğrulama Testi:** Geçersiz enlem/boylam (`lat=999`, metin vb.) gönderildiğinde `/api/facilities/nearby` `400 Bad Request` dönmelidir.
3. **Acil Yönlendirme Entegrasyonu:** [FAZ-7.md](./FAZ-7.md) acil kartından gelindiğinde kuruluş listesi öncelikli olarak acil servis/hastane filtresiyle açılmalıdır.
4. **Paket Boyutu ve Responsive Testi:** Harita kodu ana sayfa derlemesine dahil edilmemeli; `375px` mobilde yatay taşma olmamalıdır.
5. **Build & Kalite Testi:** `npm run lint`, `npm run typecheck` ve `npm run build` sıfır hata ile geçmelidir.

## Başarı Kriterleri

- Kullanıcı açık izniyle veya manuel konum seçimiyle yakındaki sağlık kuruluşlarını harita ve liste üzerinde güvenle görüntüleyebilmektedir.
- Konum verisi gizliliği korunmakta ve harita yükü uygulamanın geri kalan performansını etkilememektedir.
- Acil durum akışıyla ([FAZ-7.md](./FAZ-7.md)) kusursuz bütünleşmiştir.

## Tamamlanma Koşulları

- Faz 8 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- Harita/konum entegrasyonu ve gizlilik doğrulama sonuçlarının kaydedilmesi.
- [TECH_STACK.md](../TECH_STACK.md) güncellemesi ve `npm run lint`, `npm run typecheck`, `npm run build` onayı.

## Doğrulama Sonuçları ve Test Kayıtları

- **Tarih:** 2026-12-21
- **Faz 8 Konum, Mesafe, Filtreleme ve Güvenlik Denetimi (`FAZ8_FACILITIES_AUDIT_OK`):** Zod koordinat/yarıçap sınır doğrulaması, Haversine mesafe hesabı (Kadıköy–Beşiktaş referans testi), katı `emergency=yes` doğrulaması (etiketsiz hastane ve eczane dışlandı), manuel Türkiye il/ilçe yedeği, `Permissions-Policy: geolocation=(self)`, `next/dynamic` (`ssr: false`) + `MapErrorBoundary` + `tileerror` yedeği, `POST` gizliliği, Faz 7 `EmergencyAlertCard` bağlantısı, sıfır koordinat saklama/loglama ve 17 paketin `TECH_STACK.md` uyumu doğrulandı.
- **Kod Kalitesi, Derleme ve Güvenlik Taraması:** `npm run lint` (`EXIT=0`, 0 hata, 0 uyarı), `npm run typecheck` (`EXIT=0`), `npm run build` (`EXIT=0` — `/facilities` ve `/api/facilities/nearby` derlendi), `npm audit` (`found 0 vulnerabilities`).
