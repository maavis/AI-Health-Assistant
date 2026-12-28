# Şifayı Kaptım — Proje Tanıtım Makalesi

**Slogan:** *Sağlığın hep yanında.*

## 1. Problem Tanımı

Bireyler günlük yaşamlarında karşılaştıkları sağlık şikâyetlerini, düzenli kullandıkları ilaçları, kronik durumlarını ve acil belirti şüphelerini anlamlandırmak için sıklıkla dağınık, doğrulanmamış veya kaygı artırıcı internet kaynaklarına başvurmaktadır. Bu durum dört temel sorunu beraberinde getirmektedir:

1. **Bilgi Kirliliği ve Bağlam Eksikliği:** Genel arama sonuçları kişinin alerjilerini, kronik durumlarını veya geçmiş şikâyetlerini dikkate almaz; çelişkili bilgiler gereksiz panik ya da yanlış öz-yönlendirmeye yol açabilir.
2. **Acil Durumlarda Gecikme Riski:** Kalp krizi, inme, şiddetli nefes darlığı veya anafilaksi gibi kritik belirtilerde sıradan sohbet araçları güvenilir, deterministik bir acil yönlendirme ve yakındaki sağlık kuruluşu erişimi sunmaz.
3. **Erişilebilirlik ve İfade Zorluğu:** Rahatsızlık yaşayan kullanıcılar özellikle mobilde uzun şikâyetlerini yazmakta zorlanabilir; Türkçe sesli giriş desteği eksik kalmaktadır.
4. **Hekim Görüşmesine Hazırlıksızlık ve Gizlilik Kaygısı:** Şikâyet geçmişi dağınık kaldığı için doktora düzenli özet sunmak zorlaşır; sağlık verileri (PHI) yüksek hassasiyet gerektirir.

---

## 2. Projenin Amacı

**Şifayı Kaptım**, bireylerin sağlık şikâyetlerini yazılı veya Türkçe sesli olarak güvenle aktarabilmelerini; yapay zekâ destekli ön bilgilendirme almalarını, **yapay zekâdan bağımsız acil belirti kontrolüyle** kritik durumlarda derhal **Türkiye 112** ve yakındaki sağlık kuruluşlarına yönlendirilmelerini ve doktor görüşmesine yardımcı düzenli şikâyet raporları oluşturabilmelerini sağlayan modern bir dijital sağlık platformu geliştirmeyi amaçlar.

> **Temel Etik İlke:** Uygulama hiçbir zaman bir hekimin veya sağlık kuruluşunun yerini almaz; tıbbi teşhis koymaz, ilaç veya doz reçete etmez. Acil belirti tespitinde yapay zekâ modelinden bağımsız olarak kullanıcıyı derhal **112 Acil Çağrı Merkezi**'ne ve en yakın acil servise yönlendirir.

---

## 3. Hedef Kitle

- **Bireysel Sağlık Takibi Yapan Kullanıcılar:** Şikâyetlerini yazılı veya sesli olarak aktarıp düzenli sağlık ön bilgisi ve doktor raporu oluşturmak isteyen yetişkinler.
- **Kronik Durum veya Düzenli İlaç Takibi Gerektiren Bireyler:** Alerji, kronik durum ve görüşme geçmişini tek panelde saklayıp hekim randevularına hazırlıklı gitmek isteyen kullanıcılar.
- **Hasta Yakınları ve Bakım Verenler:** Acil belirti kontrolüne, yakındaki hastane/sağlık kuruluşu haritasına ve sade, mobil uyumlu arayüze hızlı erişim arayan kişiler.

---

## 4. Çözüm Mimarisi (10 Fazlı Geliştirme Yaklaşımı)

Proje, [ROADMAP/ROADMAP.md](./ROADMAP/ROADMAP.md) doğrultusunda 10 fazlı, güvenli ve modüler bir mimariyle inşa edilmektedir:

- **Analiz, Mimari ve Temel Web Altyapısı (Faz 1 Tamamlandı · Faz 2 Devam Ediyor):** Next.js App Router, React, TypeScript (`strict` mode), Tailwind CSS ve ESLint ile sunucu öncelikli, yüksek performanslı, HTTP güvenlik başlıklarına sahip ön yüz altyapısı ve yönetişim standartları kurulmuştur. Faz 2'nin kalan adımında Supabase temel altyapısı ve GitHub deposu tamamlanacaktır.
- **Veritabanı, Kullanıcı Yönetimi ve Güvenlik (Faz 3 — Planlandı):** Supabase PostgreSQL ve Auth üzerinde kullanıcı bazlı **Row Level Security (RLS)** ile tüm sağlık verileri veritabanı düzeyinde izole edilecektir.
- **Yapay Zekâ Motoru ve Akıllı Sohbet (Faz 4 & Faz 5 — Planlandı):** OpenAI API yalnızca sunucu tarafında, güvenli sistem talimatları, hız sınırlama ve PII minimizasyonuyla çalıştırılacak; akışlı, mobil uyumlu sohbet arayüzü sunulacaktır.
- **Türkçe Sesli Giriş, Acil Kontrol ve Konum Servisi (Faz 6, Faz 7 & Faz 8 — Planlandı):** Web Speech API ile Türkçe sesli giriş ve metin temizleme (Faz 6), önceden belirlenen **8 acil belirti kategorisi** için AI'dan bağımsız deterministik kontrol ve Türkiye `112` yönlendirmesi (Faz 7), açık izinli konum alma ve harita üzerinde yakındaki sağlık kuruluşlarını gösterme (Faz 8) geliştirilecektir.
- **Raporlama, Kullanıcı Paneli, Test ve Vercel Yayını (Faz 9 & Faz 10 — Planlandı):** Doktor görüşmesine yönelik düzenli şikâyet raporları ve geçmiş paneli (Faz 9), ardından fonksiyonel/güvenlik/performans/erişilebilirlik testleri, CI/CD, Vercel yayını ve bakım süreçleri (Faz 10) tamamlanacaktır.

---

## 5. Temel Özellikler

### Mevcut Durum (Faz 1 Tamamlandı · Faz 2 Çekirdek Web Altyapısı Kurulu)
- 10 fazlı analiz, mimari plan, `TECH_STACK.md`, `AGENTS.md` ve `.cursor/rules/` kural sistemi.
- Next.js `16.5.0` App Router + React `19.3.1` + TypeScript `6.0.3` (`strict`) + Tailwind CSS `4.3.5` + ESLint `9.39.5` çalışır temel uygulama.
- HTTP güvenlik başlıkları, `.env.example` şablonu, `.gitignore` koruması ve responsive, açık/koyu tema uyumlu temel bileşenler.

### Planlanan Ürün Özellikleri (Faz 2 Kalan – Faz 10)
- **Supabase Altyapısı, Kimlik Doğrulama ve RLS Güvenliği (Faz 2–3):** Kullanıcı kayıt/giriş, oturum yönetimi ve veritabanı düzeyinde sağlık verisi koruması.
- **Güvenli OpenAI Sağlık Asistanı ve Akıllı Sohbet (Faz 4–5):** Bağlam yönetimli, tıbbi sınırlara bağlı akışlı sohbet ve mesaj geçmişi.
- **Türkçe Sesli Şikâyet Girişi (Faz 6):** Web Speech API (`tr-TR`) ve NLP metin temizleme ile eller serbest giriş.
- **8 Kategorili AI-Bağımsız Acil Durum Kontrolü ve 112 Yönlendirmesi (Faz 7):** LLM kesintisinden etkilenmeyen deterministik acil belirti tespiti.
- **Konum Tabanlı Sağlık Kuruluşu Haritası (Faz 8):** Kullanıcı izniyle yakındaki hastane, acil servis ve sağlık noktalarını bulma.
- **Doktor Görüşmesi Raporları ve Kullanıcı Paneli (Faz 9):** Görüşme geçmişi, yazdırılabilir düzenli şikâyet raporu ve rapor yönetimi.
- **Kapsamlı Test, Performans ve Vercel Canlı Yayını (Faz 10):** Otomatik testler, Core Web Vitals, WCAG 2.1 AA, izleme ve bakım.

---

## 6. Teknik ve Toplumsal Kazanımlar

### Teknik Kazanımlar
- **Güvenlik Odaklı Mühendislik:** Gizli anahtar izolasyonu, RLS, sunucu doğrulaması, AI-bağımsız acil güvenlik kapısı, izin politikası (`Permissions-Policy`) ve CSP/HSTS sıkılaştırmasının bütüncül uygulanması.
- **Sürdürülebilir ve Modüler Mimari:** Strict TypeScript, Server Components önceliği, sıfır gereksiz bağımlılık politikası ve 10 fazlı token dostu dokümantasyon disiplini.
- **Ölçülebilir Kalite:** Performans (Core Web Vitals), erişilebilirlik (WCAG 2.1 AA) ve otomatik test kriterlerinin her fazda zorunlu kabul şartı olarak konumlandırılması.

### Toplumsal Kazanımlar
- **Sağlık Okuryazarlığının Artırılması:** Karmaşık ifadelerin anlaşılır, sakin ve yönlendirici Türkçe ile sunulması.
- **Acil Durumlarda Hızlı Farkındalık:** 8 kritik belirti kategorisinde doğrudan Türkiye `112` ve en yakın sağlık kuruluşu yönlendirmesiyle zaman kaybının azaltılması.
- **Daha Verimli Hekim Görüşmeleri:** Düzenli şikâyet raporları sayesinde hastaların hekimlerine daha net ve eksiksiz bilgi aktarabilmesi.
