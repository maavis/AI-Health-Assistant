# FAZ 6 — Sesli Giriş ve Doğal Dil İşleme

**Durum:** Tamamlandı
**Ön Koşullar / Bağımlılıklar:** [FAZ-5.md](./FAZ-5.md) tamamlanmış olmalı
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-5.md](./FAZ-5.md) · Sonraki: [FAZ-7.md](./FAZ-7.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Web Speech API kullanarak Türkçe sesli şikâyet girişini sağlamak; konuşmayı anlık metne dönüştürmek, elde edilen metni doğal dil işleme (NLP) ön adımlarıyla temizlemek ve sesli girişi sohbet arayüzüyle sorunsuz bütünleştirmek.

## Kapsam

- Tarayıcı yerleşik Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`, `tr-TR`) için SSR güvenli özel React hook'u (`src/hooks/useSpeechRecognition.ts`).
- Türkçe konuşma metni temizleme ve normalizasyon modülü (`src/lib/nlp/`): fazla boşluk, tekrarlayan dolgu ifadeleri, temel noktalama ve Türkçe karakter bütünlüğü düzenlemesi.
- Sohbet giriş çubuğuna mikrofon başlat/durdur kontrolü, canlı dinleme göstergesi ve önizleme/düzenleme akışı entegrasyonu.
- Mikrofon izni reddi veya desteklenmeyen tarayıcılar için zarif geri dönüş (graceful fallback) mekanizması.
- `next.config.ts` içindeki `Permissions-Policy` başlığının yalnızca aynı köken için `microphone=(self)` olacak şekilde kontrollü güncellenmesi.

## Açıklamalı TODO Listesi

- [x] **6.1. İzin politikası güncellemesi:** [next.config.ts](../next.config.ts) içindeki `Permissions-Policy` başlığı yalnızca aynı köken için `camera=(), microphone=(self), geolocation=()` olarak güncellendi.
- [x] **6.2. Türkçe ses tanıma hook'u:** [src/hooks/useSpeechRecognition.ts](../src/hooks/useSpeechRecognition.ts) SSR güvenli tarayıcı algılama (`useSyncExternalStore`), `tr-TR` dil ayarı, pasif izin sorgulama, ara/kesin transkript, `12s` sessizlik / `45s` azami süre zaman aşımı ve `unmount` temizliğiyle yazıldı.
- [x] **6.3. Türkçe metin temizleme (NLP) katmanı:** [src/lib/nlp/cleanTurkishTranscript.ts](../src/lib/nlp/cleanTurkishTranscript.ts) sıfır bağımlılıkla dolgu ses/ifade temizliği, tekrarlı sözcük birleştirme, `i/İ` ve `ı/I` duyarlı cümle başı büyütme, noktalama normalizasyonu, `2000` karakter sınırı ve mevcut metinle güvenli birleştirme (`mergeTranscriptIntoDraft`) özellikleriyle geliştirildi.
- [x] **6.4. Sohbet arayüzü bütünleştirmesi:** [ChatComposer.tsx](../src/components/chat/ChatComposer.tsx) üzerindeki `leadingAction` ve `statusBanner` yuvaları kullanılarak [ChatComposerWithVoice.tsx](../src/components/chat/ChatComposerWithVoice.tsx) yaprak bileşeni [ChatWorkspace.tsx](../src/components/chat/ChatWorkspace.tsx) içine entegre edildi; tanınan metin otomatik gönderilmeden önizleme/onay kartıyla düzenlenebilir metin kutusuna aktarılıyor.
- [x] **6.5. Hata ve tarayıcı uyum yönetimi:** Mikrofon izni reddi (`not-allowed`), ses algılanamama (`no-speech`), mikrofon bulunamama (`audio-capture`), ağ hatası, güvensiz bağlam (`!isSecureContext`) ve desteklenmeyen tarayıcı senaryoları için açıklayıcı Türkçe yönlendirme ve kesintisiz yazılı giriş yedeği eklendi.
- [x] **6.6. Doğrulama ve faz kapanışı:** Türkçe NLP temizleme, güvenlik/gizlilik denetimi (`FAZ6_VOICE_NLP_AUDIT_OK`), `npm run lint`, `npm run typecheck`, `npm run build` ve `npm audit` tamamlanıp kaydedildi.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` & **React** `19.3.1` & **TypeScript** `6.0.3`
- **Web Speech API** (Tarayıcı yerleşik API — harici npm paketi gerektirmez, `tr-TR`)
- **Sıfır Bağımlılıklı Türkçe Metin Temizleme Modülü** (`src/lib/nlp/`)

## Güvenlik Gereksinimleri

- Mikrofon erişimi yalnızca kullanıcının açık tıklamasıyla başlatılmalı; sayfa açılışında otomatik dinleme kesinlikle yapılmamalıdır.
- Ham ses kayıtları sunucuya gönderilmemeli veya kalıcı olarak depolanmamalı; yalnızca kullanıcının onayladığı temizlenmiş metin sohbet akışına iletilmelidir.
- `Permissions-Policy` yalnızca `microphone=(self)` olarak açılmalı, üçüncü taraf kaynaklara mikrofon izni verilmemelidir.
- Transkript çıktısı normal metin girdisi olarak işlenmeli, aynı sunucu uzunluk ve güvenlik doğrulamalarından geçmelidir.

## Performans Gereksinimleri

- Ağır harici konuşma/NLP kütüphaneleri eklenmeden tarayıcı yerleşik Web Speech API ve hafif TypeScript metin temizleme fonksiyonları kullanılarak istemci paket boyutu korunmalıdır.
- Dinleme durdurulduğunda veya bileşen ekrandan kalktığında (`unmount`) ses tanıma oturumu ve olay dinleyicileri bellek sızıntısı bırakmadan kapatılmalıdır.
- Ara transkript güncellemeleri giriş alanı dışındaki sohbet mesaj listesini gereksiz yere yeniden render etmemelidir.

## UX Gereksinimleri

- Mikrofon aktifken görsel ve metinsel ("Dinleniyor… Durdurmak için dokunun") açık durum göstergesi sunulmalıdır.
- Yanlış anlaşılan tıbbi ifadelerin hatalı gönderilmesini önlemek için konuşma metni doğrudan sohbet kutusuna yazılmalı; kullanıcı metni kontrol edip dilerse düzenledikten sonra gönderebilmelidir.
- Desteklenmeyen tarayıcılarda mikrofon butonu kafa karıştırıcı biçimde kırılmamalı, bilgi mesajıyla yazılı girişe yönlendirmelidir.

## Front-End Tasarım Gereksinimleri

- Mikrofon butonu en az `44x44px` dokunma alanına, açık `aria-label` / `aria-pressed` niteliklerine ve dinleme sırasında yüksek kontrastlı durum vurgusuna sahip olmalıdır.
- Dinleme animasyonu `prefers-reduced-motion` tercihine saygı göstermeli; renk dışında metin ve ikon durumuyla da anlaşılmalıdır.

## Test Senaryoları

1. **Türkçe Metin Temizleme Testi:** `ı/İ/ş/ğ/ü/ö/ç` karakterleri, tekrarlı boşluklar ve dolgu ifadeleri içeren örnek transkriptler doğru ve anlam kaybı olmadan temizlenmelidir.
2. **İzin Reddi ve Desteklenmeyen Tarayıcı Testi:** `SpeechRecognition` tanımlı değilken veya mikrofon izni reddedildiğinde uygulama çökmeden bilgilendirme göstermelidir.
3. **Yaşam Döngüsü Temizliği Testi:** Dinleme aktifken başka sayfaya geçildiğinde mikrofon oturumu otomatik sonlanmalıdır.
4. **Sohbet Bütünleşmesi Testi:** Sesle oluşturulan ve düzenlenebilen şikâyet metni gönderildiğinde [FAZ-4.md](./FAZ-4.md) ve [FAZ-7.md](./FAZ-7.md) akışlarına yazılı mesajla aynı güvenlik kontrolünden geçerek iletilmelidir.
5. **Build & Kalite Testi:** `npm run lint`, `npm run typecheck` ve `npm run build` sıfır hata ile geçmelidir.

## Başarı Kriterleri

- Desteklenen tarayıcılarda Türkçe sesli şikâyet girişi düşük gecikmeyle metne dönüştürülmekte ve temizlenmektedir.
- Kullanıcı metni göndermeden önce görüp düzeltebilmekte, desteklenmeyen ortamlarda sorunsuz yazılı girişe devam edebilmektedir.
- Gereksiz paket eklenmeden, gizlilik ve erişilebilirlik kurallarına tam uyum sağlanmıştır.

## Tamamlanma Koşulları

- Faz 6 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- Türkçe metin temizleme ve tarayıcı uyum testlerinin kaydedilmesi.
- `npm run lint`, `npm run typecheck` ve `npm run build` komutlarının sıfır hata ile geçmesi.

## Doğrulama Sonuçları ve Test Kayıtları

- **Tarih:** 2026-12-21
- **Faz 6 Güvenlik, Gizlilik ve Türkçe NLP Denetimi (`FAZ6_VOICE_NLP_AUDIT_OK`):** Türkçe karakter (`ı/İ/ş/ğ/ü/ö/ç`), dolgu ses/ifade temizleme, tekrarlı sözcük birleştirme, `2000` karakter sınırı, taslak birleştirme, `Permissions-Policy: microphone=(self)`, `ChatComposer` `leadingAction` entegrasyonu, otomatik gönderimsiz kullanıcı onayı, PHI loglama yasağı, `unmount` mikrofon temizliği ve 0 yeni npm paketi doğrulandı.
- **Kod Kalitesi, Derleme ve Güvenlik Taraması:** `npm run lint` (`EXIT=0`), `npm run typecheck` (`EXIT=0`), `npm run build` (`EXIT=0`), `npm audit` (`0 vulnerabilities`).
