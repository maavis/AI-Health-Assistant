# FAZ 7 — Acil Durum Belirti Kontrol ve Yönlendirme Sistemi

**Durum:** Planlandı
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

- [ ] **7.1. 8 acil belirti kategorisi sözlüğü ve kuralları:** `src/lib/emergency/categories.ts` içinde 8 kategorinin Türkçe anahtar ifade, eş anlamlı, bağlam ve şiddet kurallarının katı TypeScript tipleriyle tanımlanması.
- [ ] **7.2. Deterministik tespit motoru:** `src/lib/emergency/detectEmergency.ts` modülünün Türkçe karakter normalizasyonu (küçük harf, ek/yazım toleransı) ve düşük gecikmeli kural eşleştirmesiyle yazılması.
- [ ] **7.3. Sunucu tarafı AI öncesi güvenlik kapısı:** `/api/assistant/chat` içinde her mesajın OpenAI çağrısından önce acil kontrol motorundan geçirilmesi; acil durumda LLM'e bağımlı kalmadan standart acil yönlendirme yanıtı ve yapılandırılmış acil durum meta verisi dönülmesi.
- [ ] **7.4. Acil durum uyarı ve 112 yönlendirme bileşeni:** `src/components/emergency/EmergencyAlertCard.tsx` bileşeninin yüksek kontrastlı, sakin, net `112` arama bağlantılı (`tel:112`) ve `role="alert"` erişilebilirlik niteliğiyle geliştirilmesi.
- [ ] **7.5. Sohbet akışına entegrasyon:** Yazılı ([FAZ-5.md](./FAZ-5.md)) veya sesli ([FAZ-6.md](./FAZ-6.md)) acil belirti girildiğinde sohbet ekranında öncelikli acil uyarı kartının ve [FAZ-8.md](./FAZ-8.md) yakındaki sağlık kuruluşlarına hızlı geçiş butonunun gösterilmesi.
- [ ] **7.6. Kapsamlı doğrulama ve test seti:** 8 kategorinin her biri için pozitif/negatif test vakalarının doğrulanması ve `npm run lint`, `npm run typecheck`, `npm run build` onayının kaydedilmesi.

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
