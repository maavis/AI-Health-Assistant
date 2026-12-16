# FAZ 5 — Akıllı Sohbet Arayüzü ve Kullanıcı Etkileşimi

**Durum:** Planlandı
**Ön Koşullar / Bağımlılıklar:** [FAZ-4.md](./FAZ-4.md) tamamlanmış olmalı
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-4.md](./FAZ-4.md) · Sonraki: [FAZ-6.md](./FAZ-6.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Kullanıcının sağlık şikâyetlerini yazılı olarak kolayca iletebildiği, akışlı yanıtları takip edebildiği, sohbet geçmişine erişebildiği, tüm yüklenme/hata durumlarını açıkça yöneten mobil uyumlu akıllı sohbet arayüzünü geliştirmek.

## Kapsam

- Sohbet sayfası (`/chat`) ve oturum listesi kenar çubuğu / çekmecesi (mobil uyumlu).
- Mesaj akışı, akışlı (streaming) yanıt görünümü, yanıt üretmeyi durdurma (abort) ve yeni sohbet başlatma.
- Mesaj geçmişinin yüklenmesi ve oturumlar arası geçiş.
- Yüklenme (loading/typing), boş durum (örnek başlangıç soruları), hata (girdiyi koruyarak tekrar deneme) ve kalıcı tıbbi bilgilendirme şeridi.
- [FAZ-6.md](./FAZ-6.md) (sesli giriş) ve [FAZ-7.md](./FAZ-7.md) (acil durum banner'ı) için genişletilebilir mesaj girişi ve uyarı yuvaları.

## Açıklamalı TODO Listesi

- [ ] **5.1. Sohbet sayfa iskeleti ve rota yapısı:** Korumalı `/chat` ve `/chat/[sessionId]` rotalarının Server Component veri yükleme ve `<Suspense>` sınırlarıyla kurulması.
- [ ] **5.2. Mesaj listesi ve akışlı yanıt bileşeni:** Kullanıcı ve asistan mesaj baloncuklarının güvenli metin işleme (XSS korumalı, ham HTML'siz) ve akışlı güncelleme desteğiyle geliştirilmesi.
- [ ] **5.3. Mesaj giriş çubuğu ve etkileşim:** Çok satırlı metin alanı (`Enter` gönder, `Shift+Enter` yeni satır), karakter sınırı göstergesi, gönder/durdur butonları ve [FAZ-6.md](./FAZ-6.md) mikrofon butonu için temiz genişletme noktası eklenmesi.
- [ ] **5.4. Sohbet geçmişi ve oturum yönetimi:** Kullanıcının geçmiş sohbet oturumlarını listeleme, seçme, yeni sohbet başlatma ve onaylı silme akışlarının eklenmesi.
- [ ] **5.5. Durum yönetimi ve tıbbi uyarı:** Yüklenme göstergesi, boş sohbet örnek şikâyet önerileri, hata anında kullanıcı mesajını koruyan "Tekrar Dene" akışı ve kalıcı tıbbi sorumluluk reddi şeridinin eklenmesi.
- [ ] **5.6. Mobil uyumluluk ve erişilebilirlik:** Mobilde sanal klavye uyumu, kenar çekmece navigasyonu, `aria-live="polite"` ve klavye odak yönetiminin tamamlanması.
- [ ] **5.7. Doğrulama ve faz kapanışı:** Etkileşim, responsive görünüm ve `npm run lint`, `npm run typecheck`, `npm run build` testlerinin kaydedilmesi.

## Kullanılacak Teknolojiler

- **Next.js** `16.5.0` (App Router, Server & Client Components)
- **React** `19.3.1`
- **TypeScript** `6.0.3` (`strict` mode)
- **Tailwind CSS** `4.3.5`
- **Streaming API (`/api/assistant/chat`)** ([FAZ-4.md](./FAZ-4.md))

## Güvenlik Gereksinimleri

- Kullanıcı ve yapay zeka mesajları hiçbir koşulda `dangerouslySetInnerHTML` ile render edilmemeli; güvenli düz metin veya sıkı biçimde sterilize edilmiş bileşen tabanlı biçimlendirme kullanılmalıdır.
- Oturum silme veya değiştirme işlemleri yalnızca sunucuda oturum sahibi doğrulamasıyla gerçekleştirilmelidir.
- İstemci tarafında yalnızca genel durum tutulmalı; gizli anahtar veya hassas sunucu detayları tarayıcı depolamasına yazılmamalıdır.

## Performans Gereksinimleri

- Yalnızca etkileşimli sohbet yaprak bileşenleri `"use client"` olmalı; sayfa çerçevesi ve ilk geçmiş yüklemesi Server Component üzerinden sunulmalıdır.
- Uzun sohbet geçmişleri sayfalama/limit ile yüklenmeli; akış sırasında gereksiz tüm liste yeniden render'larından kaçınılmalıdır.
- Akış iptal edildiğinde `AbortController` ile ağ isteği temiz şekilde kapatılmalıdır.

## UX Gereksinimleri

- Sohbet ekranında "Bu asistan tıbbi teşhis veya tedavi yerine geçmez" bilgilendirmesi her zaman sakin ve görünür biçimde yer almalıdır.
- Gönderim hatasında kullanıcının yazdığı şikâyet metni silinmemeli ve tek tıkla "Tekrar Dene" sunulmalıdır.
- Yeni kullanıcılar için boş sohbette 3–4 anlaşılır örnek başlangıç şikâyeti sunulmalıdır.
- Kullanıcı üstteki eski mesajları okurken akışlı yanıt zorla sayfa altına kaydırma yapmamalıdır.

## Front-End Tasarım Gereksinimleri

- Mesaj satır genişliği `max-w-prose` ile sınırlandırılarak rahat okuma sağlanmalıdır.
- Kullanıcı ve asistan mesajları hem hizalama/etiket hem de yüksek kontrastlı (`>= 4.5:1`) açık/koyu tema yüzey renkleriyle net ayrılmalıdır.
- `375px` mobil ekran dahil yatay taşma olmamalı; tüm butonlar en az `44x44px` dokunma alanına sahip olmalıdır.

## Test Senaryoları

1. **Uçtan Uca Yazılı Sohbet Testi:** Mesaj gönderimi, akışlı yanıtın görüntülenmesi ve sayfa yenilendiğinde geçmişin korunması doğrulanmalıdır.
2. **Durdurma (Abort) Testi:** Yanıt akarken "Durdur" butonuna basıldığında akış hatasız kesilmelidir.
3. **Ağ Hatası ve Girdi Koruma Testi:** API hatasında kullanıcı mesajı korunmalı ve "Tekrar Dene" çalışmalıdır.
4. **Responsive ve Klavye Testi:** `375px`, `768px`, `1280px` ekranlarda ve yalnızca klavye ile tüm akış sorunsuz kullanılmalıdır.
5. **Build & Kalite Testi:** `npm run lint`, `npm run typecheck` ve `npm run build` sıfır hata ile geçmelidir.

## Başarı Kriterleri

- Kullanıcılar mobil ve masaüstünde akıcı, güven veren ve erişilebilir bir sohbet arayüzüyle şikâyetlerini iletebilmektedir.
- Mesaj geçmişi, yüklenme, boş durum ve hata senaryolarının tamamı eksiksiz çalışmaktadır.
- Sohbet girişi [FAZ-6.md](./FAZ-6.md) ve [FAZ-7.md](./FAZ-7.md) entegrasyonlarına hazır modüler yapıdadır.

## Tamamlanma Koşulları

- Faz 5 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- Responsive ve erişilebilirlik test sonuçlarının kaydedilmesi.
- `npm run lint`, `npm run typecheck` ve `npm run build` komutlarının sıfır hata ile geçmesi.
