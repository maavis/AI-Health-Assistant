# AI-Health-Assistant
# AI Health Assistant
## Proje Tanıtım ve Mimari Dokümantasyonu

### 1. Proje Hakkında

AI Health Assistant, kullanıcıların sağlık şikâyetlerini daha anlaşılır hâle getirmelerine, olası sağlık sorunları hakkında genel bilgi edinmelerine ve sağlık profesyonellerine başvurmadan önce şikâyetlerini düzenli bir şekilde ifade edebilmelerine yardımcı olmak amacıyla geliştirilen yapay zekâ destekli bir sağlık asistanı uygulamasıdır.

Web tabanlı olarak geliştirilen proje, kullanıcıların metin veya ses aracılığıyla sağlık şikâyetlerini paylaşabilmelerini sağlar. Sistem, girilen bilgileri değerlendirerek olası nedenler hakkında genel bilgilendirme sunmayı ve doktor görüşmesinde kullanılabilecek düzenli bir ön değerlendirme raporu oluşturmayı hedefler.

AI Health Assistant bir teşhis veya tedavi sistemi değildir. Kullanıcıya sağlık konusunda destekleyici bilgi sağlamayı ve sağlık hizmetlerine erişim sürecini kolaylaştırmayı amaçlar.

### 2. Problem Tanımı

Sağlık sorunları yaşayan bireyler, yaşadıkları belirtilerin ne anlama gelebileceğini anlamakta ve şikâyetlerini doğru şekilde ifade etmekte zaman zaman güçlük çekebilmektedir.

Özellikle sağlık hizmetlerine başvurmadan önce belirtilerin değerlendirilmesi, hangi sağlık kuruluşuna başvurulacağının belirlenmesi ve doktor görüşmesi için gerekli bilgilerin hazırlanması kullanıcılar açısından zorlayıcı olabilmektedir.

Bu süreçte karşılaşılan temel problemler şunlardır:

- Sağlık belirtileri hakkında güvenilir ve anlaşılır bilgiye ulaşmanın zor olması.
- Kullanıcıların yaşadıkları belirtileri sistematik biçimde ifade edememesi.
- Sağlık kuruluşu seçimi ve sağlık hizmetlerine erişim konusunda bilgi eksikliği.
- Doktor görüşmesi öncesinde şikâyetlerin düzenli bir şekilde hazırlanmasının zaman alması.
- Dijital sağlık çözümlerinin teknik bilgi gerektirmesi veya karmaşık kullanıcı deneyimleri sunması.

AI Health Assistant, bu sorunlara erişilebilir, kullanıcı dostu ve yapay zekâ destekli bir çözüm sunmayı hedeflemektedir.

### 3. Projenin Amacı ve Çözüm Yaklaşımı

Projenin temel amacı, yapay zekâ teknolojilerinden yararlanarak kullanıcıların sağlık şikâyetlerini daha kolay ifade edebilmelerini ve sağlık süreçlerine daha bilinçli şekilde hazırlanabilmelerini sağlamaktır.

Bu doğrultuda geliştirilen sistem:

- Kullanıcılardan metin tabanlı sağlık şikâyetleri alır.
- Sesli giriş aracılığıyla belirtilerin aktarılmasına imkân tanır.
- Yapay zekâ desteğiyle olası nedenler hakkında genel bilgilendirme sunar.
- Doktor görüşmesinde kullanılabilecek düzenli şikâyet raporları oluşturur.
- Kullanıcının konum bilgisi ve konum izni doğrultusunda yakındaki sağlık kuruluşlarını, hastaneleri ve eczaneleri bulmasına yardımcı olur.
- Acil müdahale gerektirebilecek belirtiler için önceden tanımlanmış güvenlik kontrolleri uygular.

Sistem, yapay zekânın sunduğu bilgileri kesin tıbbi teşhis olarak değerlendirmez. Acil durumlarda profesyonel sağlık desteğine başvurulmasını önceliklendirir.

### 4. Sistem Mimarisi ve Kullanılan Teknolojiler

AI Health Assistant, modern web teknolojileri kullanılarak modüler bir mimariyle geliştirilmektedir.

**Frontend ve Uygulama Altyapısı**
- Next.js: Web uygulamasının geliştirilmesi ve sayfa yönlendirmelerinin yönetilmesi.
- React: Kullanıcı arayüzünün bileşen tabanlı oluşturulması.
- TypeScript: Daha güvenilir ve sürdürülebilir kod geliştirme süreci.

**Backend ve Veritabanı**
- Supabase: Kullanıcı kimlik doğrulama işlemleri, veritabanı ve kullanıcı verilerinin yönetimi.
- Next.js API Routes: İstemci ve sunucu arasındaki uygulama servislerinin yürütülmesi.

**Yapay Zekâ Entegrasyonu**
- OpenAI API: Kullanıcı şikâyetlerinin değerlendirilmesi ve genel bilgilendirme yanıtlarının oluşturulması.
- Güvenli sunucu tarafı API iletişimi: API anahtarlarının istemci tarafında açığa çıkmasını önleme.
- Deterministik güvenlik kontrolleri: Belirli acil durum belirtilerinin yapay zekâdan bağımsız olarak kontrol edilmesi.

**Ses ve Konum Teknolojileri**
- Web Speech API: Tarayıcı üzerinden Türkçe sesli giriş desteği.
- Geolocation API: Kullanıcının izniyle konum bilgisinin alınması.
- Harita ve konum servisleri: Yakındaki sağlık kuruluşlarının bulunmasına yönelik altyapı.

**Geliştirme ve Dağıtım**
- Antigravity IDE: Geliştirme ortamı ve kod üretim süreci.
- GitHub: Kaynak kod yönetimi ve sürüm takibi.
- Vercel: Web uygulamasının dağıtımı ve barındırılması.

### 5. Temel Sistem Modülleri

**5.1. Kullanıcı Yönetimi**

Supabase Authentication altyapısıyla kullanıcı kayıt, giriş ve oturum yönetimi gerçekleştirilir. Kullanıcıya özel sayfalar kimlik doğrulama kontrolleriyle korunur.

**5.2. Yapay Zekâ Destekli Sağlık Asistanı**

Kullanıcıların sağlık şikâyetlerini doğal dilde aktarabildiği sohbet modülüdür. OpenAI API üzerinden alınan yanıtlarla olası nedenler hakkında genel bilgilendirme sağlanır.

**5.3. Sesli Şikâyet Girişi**

Web Speech API kullanılarak kullanıcıların Türkçe sesli anlatımlarının metne dönüştürülmesi amaçlanır. Böylece klavye kullanmak istemeyen kullanıcılar da sistemi kullanabilir.

**5.4. Doktor Görüşmesi İçin Rapor Oluşturma**

Kullanıcının paylaştığı şikâyetleri düzenli bir rapora dönüştüren modüldür. Oluşturulan rapor, doktor görüşmesi sırasında kullanılabilecek yardımcı bir belge niteliğindedir ve tıbbi teşhis içermez.

**5.5. Sağlık Kuruluşu Bulma**

Konum servislerinden yararlanılarak kullanıcının çevresindeki hastanelerin, sağlık ocaklarının ve eczanelerin bulunmasına yönelik modüldür.

**5.6. Güvenlik ve Acil Durum Kontrolleri**

Önceden tanımlanmış sekiz acil belirti kategorisini değerlendiren deterministik bir kontrol mekanizması bulunmaktadır. Belirli riskli ifadeler tespit edildiğinde kullanıcıya 112 Acil Çağrı Merkezi'ne başvurması yönünde uyarı verilir.

**5.7. Kullanıcı Geçmişi ve Raporlar**

Kullanıcının geçmiş etkileşimlerine ve oluşturduğu raporlara erişebilmesini sağlayan, kimlik doğrulama ile korunan modüllerdir.

### 6. Hedef Kitle

AI Health Assistant, sağlık sorunları hakkında ön bilgi edinmek ve sağlık hizmetlerine daha hazırlıklı şekilde başvurmak isteyen geniş bir kullanıcı kitlesine hitap etmektedir.

Başlıca hedef kullanıcı grupları:

- Sağlık şikâyetlerini anlamlandırmak isteyen bireyler.
- Doktor görüşmesi öncesinde belirtilerini düzenlemek isteyen kullanıcılar.
- Sağlık kuruluşlarına erişim konusunda desteğe ihtiyaç duyan kişiler.
- Sesli komutlarla işlem yapmayı tercih eden kullanıcılar.
- Dijital sağlık uygulamalarından yararlanmak isteyen teknoloji kullanıcıları.

Proje, sağlık profesyonellerinin yerine geçmeyi değil, bireylerin sağlık süreçlerinde bilgiye erişimini ve hazırlık aşamasını desteklemeyi amaçlamaktadır.

### 7. Projenin Sağlayacağı Kazanımlar

**Kullanıcı Açısından**
- Sağlık belirtilerini daha düzenli ifade edebilme.
- Sağlık konularında anlaşılır genel bilgilere erişebilme.
- Doktor görüşmelerine daha hazırlıklı katılabilme.
- Yakındaki sağlık kuruluşları hakkında bilgi edinebilme.
- Metin ve sesli giriş gibi farklı etkileşim yöntemlerinden yararlanabilme.

**Teknik Açıdan**
- Yapay zekâ API entegrasyonu konusunda uygulamalı deneyim.
- Next.js ve TypeScript ile modern web uygulaması geliştirme.
- Supabase üzerinden kimlik doğrulama ve veritabanı yönetimi.
- API güvenliği, erişim kontrolü ve istek sınırlandırma uygulamaları.
- Ses tanıma ve konum servislerinin web uygulamasına entegrasyonu.
- Git ve GitHub kullanılarak sürüm kontrolü ve proje yönetimi.

**Toplumsal Açıdan**
- Dijital sağlık okuryazarlığının desteklenmesi.
- Sağlık bilgilerine erişimin kolaylaştırılması.
- Bireylerin sağlık süreçlerine daha bilinçli hazırlanmasına katkı sağlanması.

### 8. Güvenlik, Gizlilik ve Etik Yaklaşım

Sağlık verileri hassas nitelikte olduğundan sistemin geliştirilmesinde kullanıcı gizliliği ve veri güvenliği öncelikli olarak ele alınmaktadır.

Bu kapsamda:

- Kullanıcı hesapları kimlik doğrulama mekanizmasıyla korunur.
- Kullanıcıya özel sayfalara erişim kontrolü uygulanır.
- API anahtarları sunucu tarafında tutulur.
- API isteklerine hız sınırlandırması uygulanır.
- Yapay zekâ isteklerinde `store: false` yaklaşımı kullanılır.
- Sağlık asistanının tıbbi teşhis koymadığı açıkça belirtilir.
- Konum bilgisi yalnızca gerekli izinler sağlandığında kullanılabilir.

Proje, kullanıcıların profesyonel sağlık hizmetlerine başvurmasını engelleyecek veya geciktirecek bir sistem olarak tasarlanmamıştır.

### 9. Projenin Gelecek Hedefleri

AI Health Assistant'ın ilerleyen geliştirme aşamalarında aşağıdaki özelliklerin iyileştirilmesi ve genişletilmesi hedeflenmektedir:

- Yapay zekâ yanıtlarının doğruluğunu ve güvenilirliğini artırmak.
- Türkçe sesli etkileşim deneyimini geliştirmek.
- Doktor görüşmeleri için daha kapsamlı ve düzenli raporlar oluşturmak.
- Sağlık kuruluşlarının konum ve iletişim bilgilerini daha verimli sunmak.
- Kullanıcı deneyimini ve erişilebilirliği iyileştirmek.
- Veri güvenliği ve gizlilik kontrollerini geliştirmek.
- Mobil cihazlarla uyumlu bir kullanım deneyimi sağlamak.

### 10. Sonuç

AI Health Assistant, yapay zekâ ve modern web teknolojilerini bir araya getirerek bireylerin sağlık şikâyetlerini ifade etme, genel sağlık bilgilerine erişme ve sağlık hizmetlerine hazırlanma süreçlerini kolaylaştırmayı hedefleyen bir projedir.

Proje kapsamında geliştirilen kullanıcı yönetimi, yapay zekâ destekli sohbet, sesli giriş, raporlama, konum tabanlı sağlık kuruluşu bulma ve acil durum kontrol mekanizmaları bir bütün olarak ele alınmaktadır.

Temel hedef, yapay zekâyı sağlık profesyonellerinin yerine koymak değil; kullanıcıların sağlık süreçlerinde daha bilinçli, hazırlıklı ve erişilebilir bir dijital deneyim yaşamalarına katkıda bulunmaktır.
