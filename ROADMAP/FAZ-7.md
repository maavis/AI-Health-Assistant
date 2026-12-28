# FAZ 7 — Acil Durum Belirti Kontrol ve Yönlendirme Sistemi

**Durum:** Tamamlandı
**Ön Koşullar / Bağımlılıklar:** [FAZ-5.md](./FAZ-5.md) tamamlanmış olmalı ([FAZ-6.md](./FAZ-6.md) sesli girdileriyle de tam uyumlu çalışır)
**Gezinme:** [ROADMAP](./ROADMAP.md) · Önceki: [FAZ-6.md](./FAZ-6.md) · Sonraki: [FAZ-8.md](./FAZ-8.md) · [TECH_STACK](../TECH_STACK.md)

## Fazın Amacı

Önceden belirlenen **8 acil belirti kategorisi** için yapay zekâ modelinden tamamen bağımsız, deterministik bir kontrol mekanizması geliştirmek; acil durum tespit edildiğinde gecikmeksizin açık, sakin ve yüksek görünürlüklü uyarı ile **Türkiye 112 Acil Çağrı Merkezi** yönlendirmesi sunmak.

## Kapsam

- Yapay zekâdan bağımsız, kural tabanlı acil belirti tespit motoru (`src/lib/emergency/`):
  1. **Göğüs ağrısı / kalp krizi belirtileri** (baskı, sıkışma, sol kola/çeneye yayılan ağrı)
  2. **Şiddetli nefes darlığı / solunum güçlüğü / morarma**
  3. **İnme (felç) belirtileri** (yüzde kayma, kol/bacakta ani güçsüzlük, konuşma bozukluğu)
  4. **Bilinç kaybı, bayılma, nöbet (havale) veya şiddetli kafa travması**
  5. **Durdurulamayan şiddetli kanama veya ağır fiziksel travma**
  6. **Şiddetli alerjik reaksiyon / anafilaksi** (dil/boğaz şişmesi, yutkunma güçlüğü)
  7. **Zehirlenme, aşırı doz ilaç alımı veya tehlikeli kimyasal maruziyet**
  8. **Kendine zarar verme / intihar düşüncesi veya acil psikolojik kriz**
- Türkçe karakter, yazım varyasyonu ve sesli giriş ([FAZ-6.md](./FAZ-6.md)) kaynaklı metin normalizasyonuyla eşleştirme.
- OpenAI API çağrısından **önce** çalışan sunucu tarafı kesin kontrol ve anlık istemci uyarı kartı.
- Türkiye `112` yönlendirmesi (mobilde tek dokunuşla `tel:112`), sakin ilk adım bilgilendirmesi ve [FAZ-8.md](./FAZ-8.md) yakındaki acil servis/hastane bağlantısı.
- Tespit edilen acil durum bayraklarının yalnızca kategori koduyla (ham PHI loglanmadan) sohbet/rapor kaydına ([FAZ-9.md](./FAZ-9.md)) işlenmesi.

## Açıklamalı TODO Listesi

- [x] **7.1. 8 acil belirti kategorisi sözlüğü ve kuralları:** [src/lib/emergency/categories.ts](../src/lib/emergency/categories.ts) içinde 8 kategorinin (`CHEST_PAIN_CARDIAC`, `SEVERE_DYSPNEA`, `STROKE_SIGNS`, `CONSCIOUSNESS_SEIZURE`, `SEVERE_BLEEDING_TRAUMA`, `ANAPHYLAXIS`, `POISONING_OVERDOSE`, `SELF_HARM_CRISIS`) Türkçe anahtar ifade, eş anlamlı, bağlam ve dışlama kuralları katı TypeScript tipleriyle tanımlandı.
- [x] **7.2. Deterministik tespit motoru:** [src/lib/emergency/detectEmergency.ts](../src/lib/emergency/detectEmergency.ts) Türkçe karakter/aksan normalizasyonu, cümlecik bazlı olumsuzlama ayrımı, ortalama `0.035ms` çalışma süresi ve garanti edilmeme uyarısıyla (`EMERGENCY_NON_GUARANTEE_NOTICE_TR`) yazıldı.
- [x] **7.3. Sunucu tarafı AI öncesi güvenlik kapısı:** [src/lib/ai/guardrails.ts](../src/lib/ai/guardrails.ts), [src/app/api/assistant/chat/route.ts](../src/app/api/assistant/chat/route.ts) ve [src/types/chat.ts](../src/types/chat.ts) güncellenerek tüm 8 kategori kontrolü `isOpenAIConfigured()` ve OpenAI çağrısından önce zorunlu hale getirildi; yalnızca anonim kategori kodu loglanır.
- [x] **7.4. Acil durum uyarı ve 112 yönlendirme bileşeni:** [src/components/emergency/EmergencyAlertCard.tsx](../src/components/emergency/EmergencyAlertCard.tsx) yüksek kontrastlı görünüm, `role="alert"`, `aria-live="assertive"`, tek dokunuşla `tel:112` butonu, Faz 8 harita bağlantısı yuvası ve sakin yanlış-pozitif çıkış butonuyla geliştirildi; [MedicalDisclaimerBanner.tsx](../src/components/chat/MedicalDisclaimerBanner.tsx) garanti edilmeme notuyla güncellendi.
- [x] **7.5. Sohbet akışına entegrasyon:** [ChatWorkspaceWithEmergency.tsx](../src/components/chat/ChatWorkspaceWithEmergency.tsx), [ChatWorkspace.tsx](../src/components/chat/ChatWorkspace.tsx), [ChatComposerWithVoice.tsx](../src/components/chat/ChatComposerWithVoice.tsx) ve [useSpeechRecognition.ts](../src/hooks/useSpeechRecognition.ts) ile hem yazılı hem sesli girişlerde acil uyarı doğrudan `ChatWorkspace`'in `emergencyBannerSlot` yuvasından gösterilecek şekilde entegre edildi.
- [x] **7.6. Kapsamlı doğrulama ve test seti:** 8 kategoride 24/24 pozitif, karma cümlecik, 10/10 yanlış-pozitif, `OPENAI_API_KEY` yokken 24/24 sunucu bağımsızlık testi, `npm run lint`, `npm run typecheck`, `npm run build` ve `npm audit` tamamlanıp kaydedildi.

## Kullanılacak Teknolojiler

- **TypeScript** `6.0.3` (Sıfır dış bağımlılıklı, deterministik kural motoru — `src/lib/emergency/`)
- **Next.js** `16.5.0` & **React** `19.3.1` & **Tailwind CSS** `4.3.5`
- **Sohbet API ve Arayüzü** ([FAZ-4.md](./FAZ-4.md), [FAZ-5.md](./FAZ-5.md))

## Güvenlik Gereksinimleri

- Acil durum tespiti **asla yalnızca OpenAI API yanıtına bırakılmamalıdır**; OpenAI servisi erişilemez, yavaş veya hata durumunda olsa dahi 8 kategori kontrolü ve `112` yönlendirmesi kesintisiz çalışmalıdır.
- Kural motoru sunucu tarafında da zorunlu çalışarak istemci manipülasyonuyla atlatılması engellenmelidir.
- Acil durum loglarında kullanıcının ham şikâyet metni değil, yalnızca anonim kategori kimliği ve zaman damgası tutulmalıdır.
- Acil yönlendirme metni tıbbi müdahale talimatı veya ilaç önerisi içermemeli, doğrudan profesyonel acil yardıma (`112`) yönlendirmelidir.

## Performans Gereksinimleri

- Acil tespit motoru tamamen bellek içi, ağ çağrısız ve `< 5ms` içinde sonuç verecek hafiflikte olmalıdır.
- Acil uyarı kartı ek ağır bağımlılık yüklemeden anında render edilmelidir.

## UX Gereksinimleri

- Acil uyarı ekranı kullanıcıyı paniğe sürüklemeden net, kısa ve eylem odaklı bir dil kullanmalıdır ("Acil tıbbi değerlendirme gerektirebilecek belirtiler bildirdiniz. Lütfen vakit kaybetmeden **112 Acil Çağrı Merkezi**'ni arayın veya en yakın acil servise başvurun.").
- Mobilde `112`'yi arama butonu tek dokunuşla erişilebilir (`tel:112`) olmalıdır.
- Yanlış pozitif durumlarda kullanıcıya "Acil bir durum yoksa normal bilgilendirmeye devam etmek için belirtinizi detaylandırabilirsiniz" şeklinde sakin bir çıkış/açıklama sunulmalıdır.

## Front-End Tasarım Gereksinimleri

- Acil uyarı kartı yüksek görünürlüklü (`rose`/`red` sınır + ikon + kalın başlık) ancak göz yormayan, hem açık hem koyu temada `>= 4.5:1` kontrast oranına sahip olmalıdır.
- `role="alert"` ve `aria-live="assertive"` ile ekran okuyuculara anında duyurulmalı; uyarı yalnızca renge değil ikon ve açık başlık metnine dayanmalıdır.

## Test Senaryoları

1. **8 Kategori Kapsam Testi:** Belirlenen 8 acil belirti kategorisinin her biri için en az 3 farklı Türkçe ifade (yazım/ek varyasyonu dahil) doğru kategoriyle tespit edilmelidir.
2. **AI Kesinti Bağımsızlığı Testi:** OpenAI API devre dışı veya anahtarı geçersizken dahi acil belirti girildiğinde `112` yönlendirmesi eksiksiz çalışmalıdır.
3. **Sesli Giriş Uyum Testi:** [FAZ-6.md](./FAZ-6.md) üzerinden gelen noktalama eksikli Türkçe metinlerde acil belirtiler kaçırılmamalıdır.
4. **Yanlış Pozitif (False Positive) Kontrolü:** Acil olmayan sıradan ifadelerin (ör. "dün hafif başım ağrıdı") gereksiz acil alarmı tetiklemediği doğrulanmalıdır.
5. **Build & Kalite Testi:** `npm run lint`, `npm run typecheck` ve `npm run build` sıfır hata ile geçmelidir.

## Başarı Kriterleri

- 8 acil belirti kategorisinin tamamı yapay zekâdan bağımsız, deterministik ve hızlı biçimde tespit edilmektedir.
- Acil durumda kullanıcıya erişilebilir, net Türkiye `112` yönlendirmesi ve yakın sağlık kuruluşu bağlantısı sunulmaktadır.
- Sistem harici AI kesintilerinden etkilenmeden güvenlik görevini yerine getirmektedir.

## Tamamlanma Koşulları

- Faz 7 TODO maddelerinin tamamının `- [x]` olarak işaretlenmesi.
- 8 kategorinin tamamına ait test sonuçlarının kaydedilmesi.
- `npm run lint`, `npm run typecheck` ve `npm run build` komutlarının sıfır hata ile geçmesi.

## Doğrulama Sonuçları ve Test Kayıtları

- **Tarih:** 2026-12-21
- **Faz 7 Acil Motor ve Güvenlik Denetimi (`FAZ7_EMERGENCY_AUDIT_OK`):**
  - 8 kategorinin tamamında 24/24 pozitif senaryo (Türkçe eş anlamlılar, aksansız yazım ve sesli giriş metinleri dahil) doğru tespit edildi.
  - Karma cümlecik testi (`nefes darlığım yok ama göğsümde şiddetli baskı var`) doğru ayrıştırıldı.
  - 10/10 yanlış-pozitif testi (sıradan belirtiler ve açık olumsuzlamalar) gereksiz alarm üretmedi; garanti edilmeme notu doğrulandı.
  - Ortalama değerlendirme süresi `0.035ms` (`< 5ms` hedefinin çok altında).
  - `OPENAI_API_KEY` tanımsızken 24/24 sunucu güvenlik kapısı testi geçti; `POST` içinde `inspectUserMessage()` çağrısının `isOpenAIConfigured()` öncesi çalıştığı doğrulandı.
  - `emergencyBannerSlot`, `role="alert"`, `aria-live="assertive"`, `tel:112`, sıfır PHI `console.log` ve 0 yeni npm paketi doğrulandı.
- **Kod Kalitesi, Derleme ve Güvenlik Taraması:** `npm run lint` (`EXIT=0`), `npm run typecheck` (`EXIT=0`), `npm run build` (`EXIT=0`), `npm audit` (`found 0 vulnerabilities`).
