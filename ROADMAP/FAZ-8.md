# FAZ 8 — Konum Tabanlı Sağlık Kuruluşu Bulma

**Durum:** Planlandı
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

- [ ] **8.1. İzin politikası ve harita paketi seçimi:** `next.config.ts` içinde `geolocation=(self)` ayarının güncellenmesi, hafif/uyumlu harita paketinin kurulması ve [TECH_STACK.md](../TECH_STACK.md) dosyasının güncellenmesi.
- [ ] **8.2. Sunucu tarafı sağlık kuruluşu arama API'si:** Enlem/boylam aralıklarını (`lat: -90..90`, `lng: -180..180`), yarıçap ve kategori filtresini Zod ile doğrulayan, rate-limit ve kısa süreli önbellekleme uygulayan `/api/facilities/nearby` uç noktasının yazılması.
- [ ] **8.3. İzin tabanlı konum hook'u:** `src/hooks/useGeolocation.ts` modülünün açık kullanıcı eylemiyle konum isteme, zaman aşımı ve izin reddi durumlarını yöneterek geliştirilmesi.
- [ ] **8.4. Harita ve erişilebilir liste bileşeni:** Kod bölünmüş (`next/dynamic`, `ssr: false`) harita görünümü, kuruluş işaretçileri, kategori filtreleri (Acil Servis, Hastane, Aile Sağlığı Merkezi, Eczane) ve klavye erişimli liste görünümünün oluşturulması.
- [ ] **8.5. Manuel konum yedeği ve acil akış bağlantısı:** Konum izni reddedildiğinde manuel il/ilçe seçimi ile arama desteğinin ve [FAZ-7.md](./FAZ-7.md) acil kartından doğrudan acil servis filtreli yönlendirmenin eklenmesi.
- [ ] **8.6. Doğrulama ve faz kapanışı:** Konum izin/red senaryoları, koordinat doğrulama testleri ve `npm run lint`, `npm run typecheck`, `npm run build` onayının kaydedilmesi.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` (App Router, `next/dynamic`, Route Handlers)
- **React** `19.3.1` & **TypeScript** `6.0.3` & **Tailwind CSS** `4.3.5`
- **Tarayıcı Geolocation API** (Yerleşik API — açık kullanıcı izniyle)
- **Harita ve Yerel Sağlık Kuruluşu Servisi** (Örn. Leaflet + OpenStreetMap / Overpass veya kullanıcı seçimine göre Google Maps API — Faz 8'de kurulup [TECH_STACK.md](../TECH_STACK.md) içine işlenecek)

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
