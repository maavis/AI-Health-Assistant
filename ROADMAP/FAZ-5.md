# FAZ 5 — Akıllı Sohbet Arayüzü ve Kullanıcı Etkileşimi

**Durum:** Tamamlandı (Kod ve doğrulamalar hazır; canlı sohbet testi Supabase göçleri ve `OPENAI_API_KEY` ile yapılır)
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

- [x] **5.1. Sohbet sayfa iskeleti ve rota yapısı:** Korumalı `/chat` ([src/app/chat/page.tsx](../src/app/chat/page.tsx)), `/chat/[sessionId]` ([src/app/chat/[sessionId]/page.tsx](../src/app/chat/[sessionId]/page.tsx)), `<Suspense>` sınırları, [ChatWorkspaceServer.tsx](../src/components/chat/ChatWorkspaceServer.tsx) ve [ChatSkeleton.tsx](../src/components/chat/ChatSkeleton.tsx) iskeletlerinin kurulması.
- [x] **5.2. Mesaj listesi ve akışlı yanıt bileşeni:** `React.memo` ile optimize edilmiş, `dangerouslySetInnerHTML` içermeyen güvenli metin ayrıştırıcılı ([src/lib/chat/format.ts](../src/lib/chat/format.ts)) [ChatMessageBubble.tsx](../src/components/chat/ChatMessageBubble.tsx) ve UTF-8 güvenli SSE akış ayrıştırıcısının ([src/lib/chat/sse.ts](../src/lib/chat/sse.ts)) geliştirilmesi.
- [x] **5.3. Mesaj giriş çubuğu ve etkileşim:** [ChatComposer.tsx](../src/components/chat/ChatComposer.tsx) içinde otomatik büyüyen çok satırlı giriş (`Enter` gönder, `Shift+Enter` yeni satır), `2000` karakter sayacı, Gönder/Durdur butonları ve [FAZ-6.md](./FAZ-6.md) mikrofon butonu için `leadingAction` genişletme yuvasının eklenmesi.
- [x] **5.4. Sohbet geçmişi ve oturum yönetimi:** [ChatSessionSidebar.tsx](../src/components/chat/ChatSessionSidebar.tsx) ve sunucu doğrulamalı [deleteChatSessionAction](../src/lib/chat/actions.ts) ile oturum listeleme, aktif oturum vurgusu (`aria-current="page"`), yeni sohbet başlatma ve 2 adımlı onaylı silme akışlarının eklenmesi.
- [x] **5.5. Durum yönetimi ve tıbbi uyarı:** [ChatWorkspace.tsx](../src/components/chat/ChatWorkspace.tsx) ve [MedicalDisclaimerBanner.tsx](../src/components/chat/MedicalDisclaimerBanner.tsx) içinde kalıcı tıbbi sorumluluk reddi, 4 örnek başlangıç şikâyeti, `AbortController` ile akış durdurma, hata anında mesajı koruyan "Tekrar Dene" akışı, akıllı kaydırma ve [FAZ-7.md](./FAZ-7.md) `emergencyBannerSlot` yuvasının eklenmesi.
- [x] **5.6. Mobil uyumluluk ve erişilebilirlik:** Mobil çekmece navigasyonu (`Escape` kapanışı), `44x44px` dokunma hedefleri, `aria-live="polite"`, `max-w-prose` satır genişliği ve [Header.tsx](../src/components/layout/Header.tsx) / [page.tsx](../src/app/page.tsx) gezinme bağlantılarının tamamlanması.
- [x] **5.7. Doğrulama ve faz kapanışı:** SSE parça birleştirme, XSS/HTML güvenliği, `dangerouslySetInnerHTML` sıfır kullanım denetimi ve `npm run lint`, `npm run typecheck`, `npm run build` doğrulamalarının tamamlanıp kaydedilmesi.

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

## Doğrulama Sonuçları ve Test Kayıtları

- **Tarih:** 2026-12-21
- **Faz 5 Güvenlik ve İşlev Denetimi (`FAZ5_CHAT_UI_AUDIT_OK`):** UTF-8 Türkçe çok baytlı SSE parça birleştirme, ham HTML/XSS metinlerinin güvenli düz metin olarak ayrıştırılması, tüm `src/` genelinde sıfır `dangerouslySetInnerHTML` kullanımı, Faz 6 (`composerLeadingSlot`/`leadingAction`) ve Faz 7 (`emergencyBannerSlot`) genişletme yuvalarının varlığı doğrulandı.
- **Kod Kalitesi ve Derleme:** `npm run lint` (`EXIT=0`), `npm run typecheck` (`EXIT=0`), `npm run build` (`EXIT=0` — `/chat` ve `/chat/[sessionId]` dinamik rotaları derlendi).
