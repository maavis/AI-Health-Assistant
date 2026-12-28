# Şifayı Kaptım — Kullanıcı Kılavuzu

**Uygulama Adı:** Şifayı Kaptım *(Proje teknik adı: AI Health Assistant)*  
**Slogan:** *Sağlığın hep yanında.*  
**Belge Türü:** Son Kullanıcı Türkçe Kullanım Kılavuzu

> **Tıbbi Sorumluluk Reddi:** **Şifayı Kaptım** bir **teşhis, tedavi veya reçete sistemi değildir**; hiçbir koşulda bir hekimin ya da sağlık kuruluşunun yerini almaz. Uygulama yalnızca genel sağlık ön bilgilendirmesi sunar, ilaç ve ölçüm takibinizi kolaylaştırır, doktor görüşmesine düzenli raporlarla hazırlanmanıza yardımcı olur ve acil durumlarda **112 Acil Çağrı Merkezi**'ne yönlendirir. Acil sağlık sorunlarında lütfen doğrudan **112**'yi arayın.

---

## İçindekiler

1. [Platforma Genel Bakış ve Özellik Durumu](#1-platforma-genel-bakış-ve-özellik-durumu)
2. [Hesap Oluşturma, Giriş ve Şifre Yenileme](#2-hesap-oluşturma-giriş-ve-şifre-yenileme)
3. [Ana Sayfa, Kullanıcı Paneli, Profil ve Navigasyon](#3-ana-sayfa-kullanıcı-paneli-profil-ve-navigasyon)
4. [AI Sağlık Asistanı Kullanımı](#4-ai-sağlık-asistanı-kullanımı)
5. [Sesli Şikâyet Anlatımı](#5-sesli-şikâyet-anlatımı)
6. [Acil Durum Uyarı ve 112 Yönlendirme Sistemi](#6-acil-durum-uyarı-ve-112-yönlendirme-sistemi)
7. [İlaç Ekleme ve Günlük İlaç Takibi](#7-ilaç-ekleme-ve-günlük-ilaç-takibi)
8. [Sağlık Ölçümleri ve İlaç Hatırlatıcıları](#8-sağlık-ölçümleri-ve-ilaç-hatırlatıcıları)
9. [Doktor Görüşmesi Talebi, Cihaz Hazırlığı ve Bekleme Odası](#9-doktor-görüşmesi-talebi-cihaz-hazırlığı-ve-bekleme-odası)
10. [Bildirim Merkezi ve Üst Menü Bildirim Zili](#10-bildirim-merkezi-ve-üst-menü-bildirim-zili)
11. [Sağlık Raporları Oluşturma, Yönetme ve Yazdırma (PDF)](#11-sağlık-raporları-oluşturma-yönetme-ve-yazdırma-pdf)
12. [Yakınımdaki Sağlık Hizmetleri, Nöbetçi Eczaneler ve Teslimat Takibi](#12-yakınımdaki-sağlık-hizmetleri-nöbetçi-eczaneler-ve-teslimat-takibi)
13. [Gizlilik ve Güvenlik İlkeleri](#13-gizlilik-ve-güvenlik-ilkeleri)
14. [Sık Karşılaşılan Sorunlar ve Çözüm Önerileri](#14-sık-karşılaşılan-sorunlar-ve-çözüm-önerileri)

---

## 1. Platforma Genel Bakış ve Özellik Durumu

**Şifayı Kaptım**, özellikle düzenli ilaç kullanan bireylerin, yaşlı kullanıcıların ve sağlık süreçlerini düzenli takip etmek isteyen hastaların kolaylıkla kullanabilmesi için büyük yazılı, yüksek kontrastlı ve sade Türkçe bir arayüzle tasarlanmıştır.

Aşağıdaki tablo, şu an aktif olarak çalışan özellikler ile harici kurum/mevzuat entegrasyonu bekleyen alanları şeffaf biçimde ayırır:

| Özellik / Ekran | Adres | Mevcut Durum | Açıklama |
| --- | --- | --- | --- |
| **Kayıt, Giriş, Profil & KVKK** | `/register`, `/login`, `/profile` | **Aktif Çalışıyor** | Supabase Auth ve Row Level Security (RLS) ile kullanıcıya özel hesap ve sağlık profili. |
| **AI Sağlık Asistanı** | `/chat` | **Aktif Çalışıyor** | OpenAI destekli genel ön bilgilendirme sohbeti ve oturum geçmişi (`OPENAI_API_KEY` yapılandırıldığında). |
| **Türkçe Sesli Giriş** | `/chat` | **Aktif Çalışıyor** | Web Speech API (`tr-TR`) ile sesli şikâyet anlatımı, metin temizleme ve kullanıcı onaylı gönderim. |
| **8 Kategorili Acil Uyarı & 112** | `/chat`, `/consultations` | **Aktif Çalışıyor** | Yapay zekâdan bağımsız çalışan deterministik acil belirti kontrolü ve `112` yönlendirmesi. |
| **İlaçlarım & Günlük Takip** | `/medications` | **Aktif Çalışıyor** | Doktor/reçete kaynaklı ilaç kaydı, sabah/öğle/akşam/gece işaretleme, günlük/haftalık/aylık çizelge. |
| **Sağlık Ölçümleri & Grafikler** | `/health-status` | **Aktif Çalışıyor** | 8 ölçüm türü için kayıt, 7/30 günlük grafikler ve ilaç hatırlatma ayarları. |
| **Sağlık Raporları & PDF Çıktı** | `/dashboard`, `/reports/new`, `/reports/[id]` | **Aktif Çalışıyor** | Sohbetten taslak oluşturma veya manuel rapor kaydı, arama/filtreleme ve tarayıcıdan yazdırma/PDF. |
| **Yakınımdaki Sağlık Kuruluşları** | `/services`, `/facilities` | **Aktif Çalışıyor** | Açık izinli konum veya manuel il/ilçe seçimiyle canlı OpenStreetMap hastane, ASM ve eczane haritası. |
| **Bildirim Merkezi** | `/notifications` + Üst Menü Zili | **Aktif Çalışıyor** | Uygulama içi bildirim geçmişi, okundu yönetimi ve tercihler. *(Tarayıcı kapalıyken arka plan push için VAPID sunucu yapılandırması gerekir.)* |
| **Doktor Görüşmesi & Bekleme Odası** | `/consultations`, `/consultations/[id]/room`, `/consultations/preview` | **Hazırlık & Altyapı Hazır** | Sesli/görüntülü/yazılı talep kaydı, açık izinli kamera/mikrofon testi ve bekleme odası çalışır. **Canlı hekim bağlantısı** için harici SFU/TURN ve yetkili hekim portalı entegrasyonu gerekir. |
| **Nöbetçi Eczaneler** | `/duty-pharmacies` | **Doğrulanmış Kaynak Bekliyor** | İl/ilçe seçimi ve resmî kaynak yönlendirmeleri bulunur; doğrulanmamış/tahmini nöbetçi eczane listesi **gösterilmez**. |
| **Teslimat Takibi** | `/delivery` | **Açıkça Etiketli DEMO** | Türkiye ilaç mevzuatına uygunluk gereği gerçek ilaç siparişi veya kurye yönlendirmesi **yapılmaz**; yalnızca görsel demo simülasyonu sunulur. |

---

## 2. Hesap Oluşturma, Giriş ve Şifre Yenileme

Kişisel sağlık profiliniz, ilaç kayıtlarınız, ölçümleriniz, sohbet geçmişiniz ve sağlık raporlarınız yalnızca sizin hesabınıza özel olarak saklanır.

### 2.1. Yeni Hesap Oluşturma (`/register`)
1. Üst menüdeki **Giriş Yap** düğmesine tıklayın ve açılan sayfada **Hesap oluşturun** bağlantısını seçin (veya doğrudan `/register` sayfasına gidin).
2. **Ad Soyad**, **E-posta adresi** ve en az 8 karakterli güvenli bir **Parola** girin; parolanızı tekrar alanına yazarak doğrulayın.
3. KVKK bilgilendirme ve açık rıza onay kutusunu okuyup işaretleyin.
4. **Hesap Oluştur** düğmesine tıklayın.
5. E-posta doğrulaması aktifse gelen kutunuza gönderilen doğrulama bağlantısına tıklayarak hesabınızı etkinleştirin.

### 2.2. Hesaba Giriş Yapma (`/login`)
1. Üst menüden **Giriş Yap** düğmesine tıklayın.
2. Kayıtlı e-posta adresinizi ve parolanızı yazıp **Giriş Yap** düğmesine basın.
3. Oturum açılmadan `/chat`, `/dashboard`, `/profile` veya `/reports/new` gibi korumalı bir sayfaya giderseniz sistem sizi otomatik olarak giriş ekranına yönlendirir; giriş sonrasında gitmek istediğiniz sayfaya geri dönersiniz.

### 2.3. Şifre Sıfırlama (`/reset-password`)
1. Giriş ekranındaki **Parolamı unuttum** bağlantısına tıklayın.
2. E-posta adresinizi girip sıfırlama bağlantısı isteyin.
3. E-postanızdaki bağlantıyla açılan `/reset-password/update` ekranında yeni parolanızı belirleyin.

### 2.4. Güvenli Çıkış
- Ortak veya başkalarının erişebileceği bir cihaz kullanıyorsanız işleminiz bittiğinde üst menüdeki **Çıkış Yap** düğmesine tıklayarak oturumunuzu kapatın.

---

## 3. Ana Sayfa, Kullanıcı Paneli, Profil ve Navigasyon

### 3.1. Üst Menü ve Erişilebilirlik Araçları
Her sayfanın üst kısmında şu sabit kontroller bulunur:
- **Şifayı Kaptım Logosu:** Ana sayfaya (`/`) döner.
- **Yazı Boyutu Kontrolleri (`A` / `A+` / `A++`):** Yazıları tek dokunuşla büyüterek okuma kolaylığı sağlar.
- **Bildirim Zili:** Okunmamış bildirim sayısını gösterir; tıklandığında son bildirimleri listeler ve `/notifications` sayfasına yönlendirir.
- **Acil: 112 Düğmesi:** Acil durumlarda doğrudan `112` aramasını başlatır.
- **Ana Gezinme Menüsü:** *Ana Sayfa*, *Sağlık Durumum*, *İlaçlarım*, *Teslimat Takibi*, *Sağlık Hizmetleri*, *Doktor Görüşmesi*, *AI Asistanım* ve *Profilim*.

### 3.2. Ana Sayfa (`/`)
Ana sayfa 12 bölümlü bir dijital sağlık merkezi olarak düzenlenmiştir:
1. Sıcak karşılama alanı, günün tarihi ve hızlı erişim butonları.
2. Günlük sağlık özeti (ilaç uyumu, son tansiyon, su tüketimi, toplam rapor).
3. Bugünkü ilaç saatlerim (Sabah, Öğle, Akşam, Gece).
4. İlaç kullanım ilerleme grafikleri.
5. Sağlık durumumdan öne çıkan tansiyon, kilo ve su tüketimi grafikleri.
6. Nöbetçi eczaneler erişim alanı.
7. Yakınımdaki eczaneler.
8. Yakınımdaki aile sağlığı merkezleri.
9. Online doktor görüşmesi ve bekleme odası erişimi.
10. AI sağlık asistanı hızlı başlangıcı.
11. Son sağlık raporlarım.
12. Son sağlık aktivitelerim.

### 3.3. Kullanıcı Paneli (`/dashboard`) ve Sağlık Profili (`/profile`)
- **Kullanıcı Paneli (`/dashboard`):** Toplam sağlık raporu sayınızı, son oluşturduğunuz raporları, başlık/tarih aramasıyla rapor geçmişinizi ve hızlı sohbet/profil bağlantılarını tek ekranda sunar.
- **Sağlık Profili (`/profile`):** Yaş aralığı, kronik durumlar, alerjiler ve düzenli kullanılan ilaçlar gibi temel bilgileri güvenle saklayabileceğiniz ve istediğinizde onay vererek silebileceğiniz profil ekranıdır.

---

## 4. AI Sağlık Asistanı Kullanımı

AI Sağlık Asistanı (`/chat`), sağlık şikâyetlerinizi doğal Türkçe ile yazarak genel ön bilgilendirme almanıza ve şikâyetlerinizi doktor görüşmesi öncesinde düzenlemenize yardımcı olur.

### Adım Adım Kullanım
1. Üst menüden **AI Asistanım** (`/chat`) sayfasını açın (oturum açılmış olmalıdır).
2. Ekranın üstündeki tıbbi sorumluluk reddi bilgilendirmesini gözden geçirin.
3. Alt kısımdaki metin kutusuna şikâyetinizi sade bir dille yazın (ör. *"İki gündür hafif baş ağrım ve halsizliğim var, doktora giderken nelere dikkat etmeliyim?"*).
4. **Gönder** düğmesine basın (klavyede `Enter` ile gönderebilir, `Shift + Enter` ile yeni satıra geçebilirsiniz).
5. Asistan yanıtı ekranda anlık akışla görünür; sol/üst paneldeki sohbet geçmişinden önceki oturumlarınıza (`/chat/[sessionId]`) tekrar ulaşabilirsiniz.
6. Yeni bir konu için **Yeni Sohbet** düğmesini kullanın.

> **Önemli Sınır:** AI Sağlık Asistanı kesin tıbbi teşhis koymaz, ilaç veya doz önermez ve acil tıbbi müdahale yerine geçmez.

---

## 5. Sesli Şikâyet Anlatımı

Yazmakta zorlandığınızda veya mobilde daha hızlı anlatmak istediğinizde sohbet kutusundaki **Mikrofon** düğmesiyle Türkçe sesli giriş yapabilirsiniz.

### Adım Adım Kullanım
1. `/chat` ekranında metin kutusunun yanındaki **Sesle Anlat / Mikrofon** düğmesine tıklayın.
2. Tarayıcınız mikrofon izni isterse **İzin Ver** seçeneğini onaylayın. *(Uygulama siz tıklamadan mikrofonu asla açmaz.)*
3. Dinleme göstergesi aktif olduğunda şikâyetinizi doğal Türkçe ile konuşarak anlatın.
4. Konuşmayı bitirdiğinizde **Durdur** düğmesine tıklayın.
5. Sistem, konuşmanızı metne dönüştürüp gereksiz tekrar ve dolgu ifadelerini temizleyerek metin kutusuna yerleştirir.
6. **Otomatik Gönderim Yapılmaz:** Metni gözden geçirip gerekirse elinizle düzelttikten sonra **Gönder** düğmesine siz basarsınız.

> **Tarayıcı Desteği:** Web Speech API (`tr-TR`) öncelikle güncel Chrome ve Edge tarayıcılarında desteklenir. Tarayıcınız ses tanımayı desteklemiyorsa uygulama bunu açıkça bildirir ve yazılı sohbet kesintisiz çalışmaya devam eder. Ham ses kaydı sunucuda depolanmaz.

---

## 6. Acil Durum Uyarı ve 112 Yönlendirme Sistemi

Şifayı Kaptım, yapay zekâ modelinden **tamamen bağımsız** çalışan deterministik bir acil belirti kontrol motoruna sahiptir. Bu kontrol hem `/chat` ekranında (yazılı ve sesli girişte) hem de `/consultations` talep formunda anlık çalışır.

### Kontrol Edilen 8 Acil Belirti Kategorisi
1. Göğüs ağrısı / kalp krizi şüphesi
2. Şiddetli nefes darlığı / solunum güçlüğü
3. İnme (felç) belirtileri (yüzde kayma, kol/bacak güçsüzlüğü, ani konuşma bozukluğu)
4. Bilinç kaybı, bayılma, nöbet (havale) veya ağır kafa travması
5. Durdurulamayan şiddetli kanama veya ağır travma
6. Şiddetli alerjik reaksiyon (anafilaksi — dil/dudak/boğaz şişmesi)
7. Zehirlenme, aşırı doz ilaç veya kimyasal/gaz maruziyeti
8. Kendine zarar verme / acil psikolojik kriz

### Acil Uyarı Çıktığında Ne Olur?
- Ekranın üstünde yüksek kontrastlı kırmızı **Acil Durum Uyarı Kartı** görünür.
- Doğrudan arama başlatan **112 Acil Çağrı Merkezi'ni Ara** düğmesi ve en yakın acil servisleri açan **Yakındaki Acil Servisleri Gör** (`/facilities?category=emergency`) bağlantısı sunulur.
- Acil belirti içeren bir metinle online doktor görüşmesi talebi oluşturulması engellenir ve kullanıcı doğrudan `112`'ye yönlendirilir.

> **Kritik Hatırlatma:** Acil durum uyarısının görünmemesi, acil bir tıbbi durum olmadığı anlamına gelmez. Kendinizi aniden kötü hissediyorsanız beklemeden **112**'yi arayın.

---

## 7. İlaç Ekleme ve Günlük İlaç Takibi

**İlaçlarım** (`/medications`) ekranı, doktorunuz tarafından reçete edilen ilaçları düzenli takip etmeniz için 6 sekmeden oluşur: **İlaç Saatlerim**, **İlerleme ve Çizelgeler**, **İlaçlarım**, **Geçmiş Reçetelerim**, **Hatırlatma Ayarları** ve **Kullanım Bilgileri**.

### 7.1. Yeni İlaç Ekleme
1. `/medications` sayfasında **Yeni İlaç Ekle** düğmesine tıklayın.
2. İlaç adını, simge türünü (tablet, kapsül, şurup, damla, sprey, enjeksiyon vb.), kullanım amacını, **doktorunuzun belirlediği dozu** ve kullanım talimatını girin.
3. İlacı alacağınız zaman dilimlerini (**Sabah**, **Öğle**, **Akşam**, **Gece**) ve varsa saatlerini (ör. `08:30, 20:30`) seçin.
4. İsteğe bağlı olarak başlama/bitiş tarihi, reçeteyi yazan doktor adı ve reçete tarihini ekleyin.
5. *"İlaç doz ve kullanım bilgilerinin doktor/reçete kaynağına dayandığını onaylıyorum"* kutusunu işaretleyip **İlacı Kaydet** düğmesine basın.

> **Güvenlik Kuralı:** Yapay zekâ hiçbir zaman ilaç dozu veya kullanım sıklığı oluşturmaz ya da değiştirmez.

### 7.2. Günlük İlaç İşaretleme (Alındı / Alınmadı)
1. **İlaç Saatlerim** sekmesinde ilaçlarınız *Sabah*, *Öğle*, *Akşam* ve *Gece* kartları altında listelenir.
2. İlacınızı içtiğinizde ilgili ilacın yanındaki büyük **Aldım** düğmesine tıklayın; atladıysanız **Alınmadı** olarak işaretleyebilirsiniz.
3. İşaretlemeleriniz anında hesabınıza kaydedilir ve **İlerleme ve Çizelgeler** sekmesindeki günlük yüzde, 7 günlük çubuk grafik ve 30 günlük aylık takip çizelgesine yansır.

### 7.3. İlacı Geçmiş Reçetelere Taşıma veya Silme
- Kullanımı biten bir ilacı **İlaçlarım** sekmesinden **Geçmiş Reçetelere Taşı** ile pasif duruma alabilir veya **Geçmiş Reçetelerim** sekmesinden tekrar aktif edebilirsiniz.
- Bir ilacı kalıcı olarak silmek istediğinizde **Sil** düğmesine bastıktan sonra açılan onay adımında **Evet, Sil** seçeneğini onaylamanız gerekir (yanlışlıkla silmeyi önlemek için).

---

## 8. Sağlık Ölçümleri ve İlaç Hatırlatıcıları

### 8.1. Sağlık Durumum ve Grafikler (`/health-status`)
Kendi ölçtüğünüz ve takip etmek istediğiniz 8 temel sağlık değerini kaydedebilirsiniz:
- **Tansiyon** (Büyük / Küçük — `mmHg`, çizgi grafik)
- **Nabız** (`atım/dk`)
- **Kan Şekeri** (`mg/dL`)
- **Kilo** (`kg`, trend grafiği)
- **Boy** (`cm`)
- **Uyku Süresi** (`saat`)
- **Günlük Su Tüketimi** (`mL`, günlük 2000 mL ilerleme göstergesi)
- **Günlük Hareket / Adım** (`adım`)

**Nasıl Kullanılır?**
1. `/health-status` sayfasındaki **Yeni Ölçüm Kaydet** formundan ölçüm türünü seçin, değeri (tansiyon için büyük ve küçük değeri ayrı ayrı) ve isteğe bağlı notunuzu girip **Ölçümü Kaydet** düğmesine tıklayın.
2. Üst kısımdan **Son 7 Gün** veya **Son 30 Gün** aralığını seçerek grafiklerinizi ve önceki ölçümlerle karşılaştırmanızı inceleyin.
3. Alt bölümdeki geçmiş kayıtlar listesinden hatalı bir ölçümü onay vererek silebilirsiniz.

> **Bilgilendirme:** Grafikler yalnızca sizin girdiğiniz verileri görselleştirir; tıbbi teşhis veya tedavi önerisi niteliği taşımaz.

### 8.2. İlaç Hatırlatma Ayarları (`/medications` → *Hatırlatma Ayarları*)
1. **İlaçlarım** sayfasında **Hatırlatma Ayarları** sekmesini açın.
2. *Sabah*, *Öğle*, *Akşam* ve *Gece* varsayılan hatırlatma saatlerini `SS:DD` biçiminde düzenleyin.
3. Sesli uyarı, yüksek kontrastlı ekran uyarıları ve isteğe bağlı tarayıcı bildirim izni seçeneklerini ayarlayıp **Hatırlatma Ayarlarını Kaydet** düğmesine basın.

---

## 9. Doktor Görüşmesi Talebi, Cihaz Hazırlığı ve Bekleme Odası

**Online Doktor Görüşmesi** (`/consultations`) bölümü, acil olmayan rutin sağlık kontrolleriniz için görüşme talebi hazırlamanızı ve görüşme öncesinde cihazlarınızı test etmenizi sağlar.

> **Önemli Şeffaflık Notu:** Bu bölümde talep oluşturma, açık izinli kamera/mikrofon hazırlığı, bekleme odası ve kısa süreli şifreli oda token altyapısı hazırdır. Ancak şu anda **canlı bir hastane veya hekim tele-tıp ağına bağlantı etkinleştirilmemiştir**. Resmî hastane/aile hekimi randevuları için **MHRS 182** hattını, acil durumlar için **112**'yi kullanın.

### 9.1. Görüşme Talebi Oluşturma (`/consultations`)
1. Üç yöntemden birini seçin: **Görüntülü Görüşme**, **Sesli Görüşme** veya **Yazılı Görüşme**.
2. Görüşme konusunu, tercih ettiğiniz gün/saat aralığını ve doktora iletmek istediğiniz rutin şikâyeti yazın.
3. İsterseniz daha önce oluşturduğunuz bir sağlık raporunu ek belge olarak seçin.
4. Entegrasyon bilgilendirme onay kutusunu işaretleyip **Görüşme Talebini Kaydet** düğmesine basın.

### 9.2. Görüşme Öncesi Kamera ve Mikrofon Hazırlığı (`/consultations/[id]/room` veya `/consultations/preview`)
1. Aktif sesli/görüntülü talebinizin altındaki **Bekleme Odası & Cihaz Hazırlığı** düğmesine tıklayın (veya giriş yapmadan denemek için `/consultations/preview` sayfasını açın).
2. Kamera **asla kendiliğinden açılmaz**. Ekranda *"Doktorunuzla görüntülü görüşmeye hazırlanıyorsunuz. Kameranızı açmak ister misiniz?"* sorusu ve iki büyük seçenek sunulur:
   - **Kamerayı Aç:** Tarayıcıdan açık izin ister; izin verildiğinde yalnızca sizin gördüğünüz canlı kamera önizlemesi ve kamera seçimi açılır.
   - **Kamera Olmadan Devam Et:** Kamerayı kapalı tutarak sesli görüşme hazırlığına geçer.
3. Kamera izni reddedilirse sistem anlaşılır bir açıklama gösterir ve **Sesli Görüşme Olarak Devam Et** seçeneğini sunar.
4. **Mikrofon İzni ve Ses Testi** kartından **Mikrofonu Aç ve Test Et** düğmesine basarak mikrofonunuzu ayrı olarak test edebilir, konuşurken ses seviyesi çubuğunu izleyebilir ve mikrofon cihazını değiştirebilirsiniz.

### 9.3. Bekleme Odası ve Görüşmeyi Sonlandırma
1. Cihaz kontrolü bittiğinde **Bekleme Odasına Geç** düğmesine tıklayın.
2. Bekleme odasında görüşme türü, durum bilgisi ve kamera/mikrofon kısayolları görünür.
3. **Gerçek Durum Kuralı:** **Görüşmeye Katıl** düğmesi yalnızca doktorunuz görüşmeyi gerçekten başlattığında (`live`) aktifleşir; doktor hazır olmadan canlı görüşme başlatılmış gibi gösterilmez.
4. Canlı görüşme ekranında görüşme süresi, bağlantı durumu, mikrofon/kamera aç-kapa, cihaz seçimi ve **"Kayıt Yapılmıyor"** göstergesi yer alır. **Görüşmeyi Sonlandır** düğmesine bastığınızda kamera ve mikrofon akışları anında tamamen durdurulur.

---

## 10. Bildirim Merkezi ve Üst Menü Bildirim Zili

- **Hızlı Erişim (Üst Menü Zili):** Yeni bir bildiriminiz olduğunda zil simgesi üzerinde kırmızı okunmamış sayı rozeti görünür. Zile tıklayarak son bildirimleri görebilir, tıklayarak ilgili sayfaya gidebilir veya **Tümünü oku** seçeneğini kullanabilirsiniz.
- **Bildirim Merkezi (`/notifications`):**
  1. **Tümü** ve **Okunmamış** sekmeleriyle bildirim geçmişinizi filtreleyin.
  2. Tek tek **Okundu İşaretle** veya toplu **Tümünü Okundu İşaretle** düğmelerini kullanın.
  3. Okunmuş bildirimleri temizlemek için **Okunmuşları Temizle** → **Evet, Temizle** onay adımını izleyin.
  4. Sağ paneldeki **Bildirim Tercihlerim** alanından uygulama içi bildirimleri, tarayıcı bildirim iznini, 10 dakika ve 5 dakika öncesi görüşme hatırlatmalarını, yeni mesaj ve randevu değişikliği bildirimlerini açıp kapatarak **Bildirim Tercihlerini Kaydet** düğmesine basın.

> **Gizlilik ve Gerçek Olay Kuralı:** Bildirim metinlerinde hassas sağlık şikâyetleriniz veya ilaç bilgileriniz yer almaz. Doktorun kabul etmediği bir talep için otomatik *"görüşme başladı"* bildirimi gönderilmez.

---

## 11. Sağlık Raporları Oluşturma, Yönetme ve Yazdırma (PDF)

Doktor randevularınıza düzenli bir özetle gitmek için **Sağlık Raporlarım** sistemini kullanabilirsiniz.

### 11.1. Sohbetten Rapor Taslağı Oluşturma
1. `/chat` ekranında şikâyetlerinizi paylaştıktan sonra **Doktor Raporu Oluştur** düğmesine tıklayın.
2. Sistem yalnızca sohbet sırasında paylaştığınız bilgilerden bir rapor taslağı hazırlar (söylemediğiniz bilgileri uydurmaz; tanı veya tedavi eklemez).
3. Taslağı inceleyip dilediğiniz alanları düzenledikten sonra **Raporu Kaydet** düğmesiyle onaylayın (isterseniz **İptal** edebilirsiniz).

### 11.2. Manuel Rapor Oluşturma (`/reports/new`)
- Sohbet etmeden doğrudan `/reports/new` sayfasına giderek başlık, şikâyet özeti, belirtiler, başlangıç süresi, şiddet, sağlık geçmişi, bildirilen ilaçlar ve ek notlar alanlarını doldurup rapor kaydedebilirsiniz.

### 11.3. Rapor Geçmişi, Detay ve PDF / Yazdırma (`/dashboard`, `/reports/[id]`)
1. `/dashboard` sayfasında raporlarınızı en yeniden eskiye doğru görüntüleyin; başlığa göre arama yapın veya tarihe göre filtreleyin.
2. Bir rapora tıklayarak `/reports/[id]` detay sayfasını açın.
3. **Düzenle** ile raporunuzu güncelleyebilir, onay vererek **Sil** işlemi yapabilir veya **Yazdır / PDF Kaydet** düğmesine basarak tarayıcı yazdırma penceresinden doğrudan kâğıda basabilir ya da **PDF olarak kaydet** seçeneğini kullanabilirsiniz. Yazdırma görünümünde menüler ve butonlar otomatik olarak gizlenir.

---

## 12. Yakınımdaki Sağlık Hizmetleri, Nöbetçi Eczaneler ve Teslimat Takibi

### 12.1. Yakınımdaki Sağlık Hizmetleri ve Harita (`/services`, `/facilities`)
1. `/services` sayfasından **Eczaneler**, **Aile Sağlığı Merkezleri** veya `/facilities` üzerinden **Acil Servis / Hastane** araması başlatabilirsiniz.
2. **Konumumu Kullan** düğmesine basarak açık izninizle yakındaki kuruluşları listeleyebilir veya konum paylaşmak istemiyorsanız **İl / İlçe** seçerek manuel arama yapabilirsiniz.
3. Veriler canlı **OpenStreetMap Overpass API** üzerinden alınır; kaynak ve güncelleme zamanı ekranda gösterilir.
4. **Katı Acil Servis Kuralı:** Acil servis olduğu kaynakta doğrulanmamış hiçbir kurum acil servis olarak etiketlenmez.
5. Harita yüklenemezse kuruluş listesi, mesafe ve yol tarifi bağlantıları kesintisiz çalışmaya devam eder.

### 12.2. Nöbetçi Eczaneler (`/duty-pharmacies`)
- İl ve ilçe seçerek bölgenizdeki resmî nöbetçi eczane sorgulama kanallarına ulaşabilirsiniz.
- Gerçek zamanlı ve doğrulanmış bir nöbetçi eczane veri kaynağı bağlı olmadığı sürece sistem **asla tahmini veya uydurma nöbetçi eczane listesi göstermez**.

### 12.3. Teslimat Takibi (`/delivery` — DEMO)
- Bu ekran gelecekte Türkiye'deki ilaç ve eczacılık mevzuatına tam uyumlu bir entegrasyon için hazırlanmış, **açıkça "DEMO SİMÜLASYON" olarak etiketlenmiş** bir önizlemedir.
- Gerçek ilaç siparişi oluşturmaz, reçete toplamaz ve gerçek kurye yönlendirmez.

---

## 13. Gizlilik ve Güvenlik İlkeleri

- **Kullanıcı Veri İzolasyonu (RLS):** Tüm sağlık profilleri, sohbetler, ilaç kayıtları, ölçümler, raporlar, bildirimler ve görüşme odaları PostgreSQL **Row Level Security (RLS)** ile korunur. Hiçbir kullanıcı başka bir kullanıcının sağlık verilerine erişemez.
- **Açık İzin İlkesi:** Mikrofon, kamera, konum ve tarayıcı bildirimleri yalnızca sizin açık tıklamanızla istenir; çıkışta veya görüşme bitiminde medya akışları tamamen kapatılır.
- **Görüşme Kaydı Kapalıdır:** Doktor görüşme odaları varsayılan olarak kayıt kapalı (`recording_enabled = false`) çalışır.
- **Hassas Veri Koruması:** Sağlık verileri (PHI) sistem loglarına, bildirim metinlerine veya URL parametrelerine yazılmaz; AI ve veritabanı anahtarları yalnızca sunucu tarafında tutulur.
- **Tıbbi Etik Sınır:** Uygulama teşhis koymaz, ilaç reçete etmez ve her ekranda acil durumlar için `112` erişimini görünür tutar.

---

## 14. Sık Karşılaşılan Sorunlar ve Çözüm Önerileri

| Sorun | Olası Neden | Çözüm Önerisi |
| --- | --- | --- |
| **Kayıt olurken e-posta hatası alıyorum** | Geçersiz e-posta biçimi veya kısa sürede çok fazla doğrulama e-postası isteği (oran sınırı). | Geçerli bir e-posta adresi kullanın; kısa sürede birden fazla deneme yaptıysanız birkaç dakika bekleyip tekrar deneyin. |
| **Yazılar küçük görünüyor** | Varsayılan metin boyutu seçilidir. | Üst menüdeki **A+** veya **A++** düğmesine tıklayarak tüm sitedeki yazıları anında büyütebilirsiniz. |
| **Sesli giriş düğmesi çalışmıyor veya görünmüyor** | Tarayıcı Web Speech API desteklemiyor ya da mikrofon izni engellenmiş. | Güncel Chrome veya Edge kullanın, tarayıcı adres çubuğundan mikrofon iznini açın; dilerseniz yazılı girişle devam edebilirsiniz. |
| **Kameram açılmıyor** | Tarayıcı kamera izni reddedilmiş veya başka bir uygulama kamerayı kullanıyor. | Tarayıcı site ayarlarından kamera izni verin veya ekrandaki **Sesli Görüşme Olarak Devam Et** seçeneğiyle kamera olmadan katılın. |
| **Bekleme odasında "Görüşmeye Katıl" düğmesi pasif** | Doktorunuz görüşmeyi henüz başlatmamış veya canlı tele-tıp kurumu entegrasyonu aktif değil. | Bu normal güvenlik davranışıdır; düğme yalnızca doktor görüşmeyi gerçekten başlattığında (`live`) aktifleşir. |
| **Yakındaki sağlık kuruluşları konumu alamıyor** | Tarayıcı konum izni kapalı. | Konum izni vermeden sayfadaki **İl ve İlçe** seçicisini kullanarak arama yapabilirsiniz. |
| **Harita görünmüyor** | Ağ bağlantısı veya harita katmanı geçici olarak yüklenemedi. | Kuruluşların adı, adresi, mesafesi ve yol tarifi bağlantıları haritanın altındaki listede çalışmaya devam eder. |
| **İlaç hatırlatıcıları veya sağlık ölçümleri kaydedilemiyor** | Veritabanı şema önbelleği henüz güncellenmemiş olabilir (`PGRST205`). | Yönetici, Supabase SQL Editor üzerinde `NOTIFY pgrst, 'reload schema';` komutunu çalıştırıp sayfayı yenilemelidir. |
| **AI Asistan yanıt vermiyor** | Sunucuda `OPENAI_API_KEY` tanımlı değil veya kısa süreli hız sınırı dolmuş. | Bir dakika bekleyip tekrar deneyin; sorun sürerse sistem yöneticisinin sunucu ortam değişkenlerini kontrol etmesi gerekir. |

---

*İlgili belgeler: [README.md](./README.md) · [ROADMAP.md](./ROADMAP/ROADMAP.md) · [GEREKSINIM_ANALIZI.md](./docs/GEREKSINIM_ANALIZI.md)*
