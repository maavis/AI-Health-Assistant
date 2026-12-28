import Link from "next/link";
import {
  BloodPressureLineChart,
  CircularProgressGauge,
  SingleMetricTrendChart,
  WeeklyAdherenceBarChart,
} from "@/components/health/HealthCharts";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/Badge";
import {
  BotanicalSprigIllustration,
  HeartVitalsIllustration,
  MedicationGlyph,
  PharmacyCrossIllustration,
} from "@/components/ui/BotanicalIllustrations";
import { Card } from "@/components/ui/Card";
import { loadHomeDashboardData } from "@/lib/home/overview";
import type { MedicationTimeSlot } from "@/types/database";

const TIME_SLOTS: readonly {
  readonly id: MedicationTimeSlot;
  readonly label: string;
  readonly hours: string;
  readonly surface: string;
}[] = [
  {
    id: "morning",
    label: "Sabah",
    hours: "06:00 – 11:00",
    surface: "border-[#dfd4be] bg-[#fbf7ee]",
  },
  {
    id: "noon",
    label: "Öğle",
    hours: "11:00 – 16:00",
    surface: "border-[#c8d6c1] bg-[#edf2ea]",
  },
  {
    id: "evening",
    label: "Akşam",
    hours: "16:00 – 21:00",
    surface: "border-[#e4cbc3] bg-[#f6ebe7]",
  },
  {
    id: "night",
    label: "Gece",
    hours: "21:00 – 00:00",
    surface: "border-[#d8d0df] bg-[#f3f0f6]",
  },
];

function formatDateTr(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default async function HomePage() {
  const data = await loadHomeDashboardData();

  const todayTakenSet = new Set(
    data.todayMedicationLogs
      .filter((log) => log.status === "taken")
      .map((log) => `${log.medication_id}:${log.time_slot}`),
  );

  const greetingName = data.displayName ? `, ${data.displayName}` : "";
  const waterGoalMl = 2000;
  const waterPercent = Math.min(
    100,
    Math.round((data.todayWaterMl / waterGoalMl) * 100),
  );

  return (
    <div className="py-8 sm:py-12">
      <Container className="max-w-6xl space-y-12">
        {/* 1. BÜYÜK VE ESTETİK KARŞILAMA ALANI */}
        <section
          aria-labelledby="welcome-heading"
          className="relative overflow-hidden rounded-[2.25rem] border border-[#dcd2c0] bg-gradient-to-br from-[#fffdf9] via-[#f7f3ea] to-[#ede5d8] p-6 shadow-sm sm:p-10"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="active">Şifayı Kaptım · Sağlığın hep yanında.</Badge>
                <Badge variant="neutral">Sade · Sıcak · Büyük Yazılı</Badge>
              </div>
              <h1
                id="welcome-heading"
                className="font-heading text-3xl leading-tight font-semibold tracking-tight text-[#2e2b25] sm:text-4xl lg:text-[2.8rem]"
              >
                Merhaba{greetingName},{" "}
                <em className="italic text-[#53684c]">
                  bugün kendinizi nasıl hissediyorsunuz?
                </em>
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[#403d35] sm:text-lg">
                Günlük ilaç saatlerinizi takip edin, sağlık ölçümlerinizi
                anlaşılır grafiklerle izleyin, nöbetçi ve yakın eczaneleri
                bulun, doktor görüşmenize düzenli raporlarla hazırlanın.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/medications"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-[#687c60] px-6 py-3 text-base font-semibold text-white shadow-xs transition-colors hover:bg-[#52644b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#687c60]"
                >
                  İlaç Saatlerimi Aç
                </Link>
                <Link
                  href="/health-status"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[#cfc4b0] bg-[#fffdf9] px-6 py-3 text-base font-semibold text-[#2e2b25] transition-colors hover:bg-[#ede5d8]"
                >
                  Sağlık Grafiklerim
                </Link>
                <Link
                  href="/chat"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[#c6d3be] bg-[#edf2ea] px-5 py-3 text-base font-semibold text-[#3c5035] transition-colors hover:bg-[#e1eadc]"
                >
                  AI Asistanla Konuş
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-[#e0d6c5] bg-[#fffdf9]/90 p-5 shadow-2xs">
                <div className="space-y-1">
                  <p className="text-xs font-bold tracking-wide text-[#687c60] uppercase">
                    Bugünün Tarih Özeti
                  </p>
                  <p className="font-heading text-xl font-semibold text-[#2e2b25]">
                    {formatDateTr(data.todayIso)}
                  </p>
                  <p className="text-sm text-[#645e53]">
                    Üst menüdeki <strong>A / A+ / A++</strong> ile yazıları
                    dilediğiniz zaman büyütebilirsiniz.
                  </p>
                </div>
                <BotanicalSprigIllustration className="hidden h-24 w-24 shrink-0 sm:block" />
              </div>

              <div className="rounded-3xl border border-[#e3b5b0] bg-[#fdf2f0] p-5">
                <p className="text-sm font-bold tracking-wide text-[#8a261f] uppercase">
                  Acil Sağlık Durumunda
                </p>
                <p className="mt-1.5 text-base leading-relaxed text-[#5c2520]">
                  Göğüs ağrısı, nefes darlığı, bayılma veya felç şüphesi varsa
                  hemen <strong>112</strong>&apos;yi arayın.
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  <a
                    href="tel:112"
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-2xl bg-[#a62b23] px-4 py-2.5 text-base font-bold text-white hover:bg-[#8c231c]"
                  >
                    112&apos;yi Ara
                  </a>
                  <Link
                    href="/facilities?category=emergency"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d9a6a0] bg-white px-4 py-2.5 text-sm font-semibold text-[#8a261f] hover:bg-[#fae4e1]"
                  >
                    Acil Servisler
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. GÜNLÜK SAĞLIK ÖZETİ */}
        <section aria-labelledby="daily-summary-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="daily-summary-heading"
                className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
              >
                Günlük <em className="italic">Sağlık Özeti</em>
              </h2>
              <p className="text-base text-[#645e53]">
                Günün temel göstergelerine tek bakışta ulaşın.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/medications"
              className="rounded-3xl border border-[#c6d3be] bg-[#edf2ea] p-5 transition-colors hover:border-[#687c60]"
            >
              <p className="text-sm font-bold text-[#4a5e43]">
                Bugünkü İlaç İlerlemesi
              </p>
              <p className="font-heading mt-2 text-3xl font-bold text-[#2e2b25]">
                %{data.adherence.dailyPercent}
              </p>
              <p className="mt-1 text-sm text-[#56664f]">
                {data.isAuthenticated
                  ? `${data.adherence.dailyTaken} / ${data.adherence.dailyScheduled} öğün alındı`
                  : "Takip için giriş yapın"}
              </p>
            </Link>

            <Link
              href="/health-status"
              className="rounded-3xl border border-[#e3c8be] bg-[#f6ebe7] p-5 transition-colors hover:border-[#b07b6c]"
            >
              <p className="text-sm font-bold text-[#78483c]">
                Son Tansiyon Ölçümü
              </p>
              <p className="font-heading mt-2 text-3xl font-bold text-[#2e2b25]">
                {data.latestBloodPressureLabel ?? "—"}
              </p>
              <p className="mt-1 text-sm text-[#6b4d44]">
                {data.isAuthenticated
                  ? "Ölçüm ekle veya grafiği gör"
                  : "Kişisel verileriniz için giriş yapın"}
              </p>
            </Link>

            <Link
              href="/health-status"
              className="rounded-3xl border border-[#dcd2c0] bg-[#ede5d8] p-5 transition-colors hover:border-[#8f846f]"
            >
              <p className="text-sm font-bold text-[#524b3f]">
                Bugünkü Su Tüketimi
              </p>
              <p className="font-heading mt-2 text-3xl font-bold text-[#2e2b25]">
                {data.todayWaterMl} mL
              </p>
              <p className="mt-1 text-sm text-[#645e53]">
                Günlük örnek hedef %{waterPercent}
              </p>
            </Link>

            <Link
              href="/dashboard"
              className="rounded-3xl border border-[#dfd5c5] bg-[#fffdf9] p-5 transition-colors hover:border-[#687c60]"
            >
              <p className="text-sm font-bold text-[#4f6148]">
                Sağlık Raporlarım
              </p>
              <p className="font-heading mt-2 text-3xl font-bold text-[#2e2b25]">
                {data.totalReportCount}
              </p>
              <p className="mt-1 text-sm text-[#645e53]">
                Yazdırılabilir hekim özeti
              </p>
            </Link>
          </div>
        </section>

        {/* 3. BUGÜNKÜ İLAÇ SAATLERİM */}
        <section
          aria-labelledby="today-meds-heading"
          className="space-y-5 rounded-[2rem] border border-[#dcd2c0] bg-[#ede5d8] p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <Badge variant="active">Sabah · Öğle · Akşam · Gece</Badge>
              <h2
                id="today-meds-heading"
                className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
              >
                Bugünkü <em className="italic">İlaç Saatlerim</em>
              </h2>
              <p className="max-w-2xl text-base text-[#403d35]">
                Doktorunuzun belirlediği dozları günün dönemlerine göre takip
                edin; aldığınız ilaçları tek dokunuşla işaretleyin.
              </p>
            </div>
            <Link
              href="/medications"
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
            >
              İlaçlarımı İşaretle
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TIME_SLOTS.map((slot) => {
              const slotMeds = data.activeMedications.filter((m) =>
                m.schedule_slots.includes(slot.id),
              );
              const takenCount = slotMeds.filter((m) =>
                todayTakenSet.has(`${m.id}:${slot.id}`),
              ).length;

              return (
                <div
                  key={slot.id}
                  className={`flex flex-col justify-between gap-3 rounded-3xl border p-5 shadow-2xs ${slot.surface}`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#dfd5c5]/80 pb-2.5">
                    <h3 className="font-heading text-xl font-semibold text-[#2e2b25]">
                      {slot.label}
                    </h3>
                    <span className="text-xs font-semibold text-[#645e53]">
                      {slot.hours}
                    </span>
                  </div>

                  {!data.isAuthenticated ? (
                    <p className="text-sm leading-relaxed text-[#5c5549]">
                      Kişisel ilaç saatlerinizi görmek için hesabınıza giriş
                      yapın.
                    </p>
                  ) : slotMeds.length === 0 ? (
                    <p className="text-sm text-[#645e53]">
                      Bu saat için planlı ilaç yok.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <Badge variant="active">
                        {takenCount} / {slotMeds.length} alındı
                      </Badge>
                      <ul className="space-y-2">
                        {slotMeds.slice(0, 3).map((med) => (
                          <li
                            key={med.id}
                            className="flex items-center gap-2.5 text-sm text-[#2e2b25]"
                          >
                            <MedicationGlyph
                              iconType={med.icon_type}
                              className="h-8 w-8"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold">
                                {med.name}
                              </p>
                              <p className="truncate text-xs text-[#645e53]">
                                {med.dosage}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. İLAÇ KULLANIM İLERLEMEM & TESLİMAT TAKİBİ (DEMO) */}
        <section
          aria-labelledby="med-progress-heading"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <Card className="space-y-5 border-[#c8d6c1] bg-[#edf2ea] lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge variant="active">Günlük & Haftalık İstatistik</Badge>
                <h2
                  id="med-progress-heading"
                  className="font-heading mt-1.5 text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
                >
                  İlaç Kullanım <em className="italic">İlerlemem</em>
                </h2>
              </div>
              <Link
                href="/medications"
                className="text-sm font-bold text-[#4f6148] underline underline-offset-4 hover:text-[#2e2b25]"
              >
                Aylık Çizelgeye Git →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5">
                <CircularProgressGauge
                  percent={data.adherence.dailyPercent}
                  valueLabel={`%${data.adherence.dailyPercent}`}
                  subtitle={`Haftalık ortalama: %${data.adherence.weeklyPercent}`}
                  ariaLabel={`Günlük ilaç kullanım ilerlemesi yüzde ${data.adherence.dailyPercent}`}
                />
              </div>
              <div className="rounded-2xl border border-[#d6e0d0] bg-[#fffdf9] p-4 sm:col-span-7">
                <p className="mb-1 text-sm font-bold text-[#2e2b25]">
                  Son 7 Günlük Başarı Çizelgesi
                </p>
                <WeeklyAdherenceBarChart
                  points={data.adherence.weeklyPoints}
                />
              </div>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-5 border-[#dfc2b8] bg-[#f6ebe7] lg:col-span-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="planned">DEMO SİMÜLASYON</Badge>
                <Badge variant="neutral">Mevzuat Uyumlu Hazırlık</Badge>
              </div>
              <h2 className="font-heading text-2xl font-semibold text-[#2e2b25]">
                Teslimat Takibi <em className="italic">(Demo)</em>
              </h2>
              <p className="text-base leading-relaxed text-[#403d35]">
                Gelecekte hukuki ve operasyonel onay alınması hâlinde
                etkinleştirilebilecek teslimat takip arayüzünü örnek aşamalar
                ve şematik rota üzerinde inceleyin.
              </p>
              <p className="rounded-2xl border border-[#e2c6bc] bg-[#fffdf9]/90 p-3.5 text-sm text-[#5e3d35]">
                <strong>Hukuki Not:</strong> Gerçek ilaç siparişi, reçete
                yönlendirme veya kurye dağıtımı yapılmaz; yalnızca DEMO
                simülasyonudur.
              </p>
            </div>
            <Link
              href="/delivery"
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
            >
              Demo Teslimat Ekranını İncele
            </Link>
          </Card>
        </section>

        {/* 5. SAĞLIK DURUMUMDAN ÖNE ÇIKAN GRAFİKLER */}
        <section
          aria-labelledby="health-charts-heading"
          className="space-y-5 rounded-[2rem] border border-[#dcd2c0] bg-[#fffdf9] p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <HeartVitalsIllustration className="hidden h-16 w-16 shrink-0 sm:block" />
              <div className="space-y-1">
                <Badge variant="active">Kişisel Ölçüm Grafikleri</Badge>
                <h2
                  id="health-charts-heading"
                  className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
                >
                  Sağlık Durumumdan <em className="italic">Öne Çıkan Grafikler</em>
                </h2>
                <p className="text-base text-[#645e53]">
                  Tansiyon, kilo, kan şekeri, nabız, uyku, su tüketimi ve
                  yürüyüş kayıtlarınızı görsel grafiklerle takip edin.
                </p>
              </div>
            </div>

            <Link
              href="/health-status"
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
            >
              Tüm Ölçümlerim & Kayıt Ekle
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-2 rounded-3xl border border-[#e4dbcd] bg-[#f7f3ea] p-5 lg:col-span-5">
              <p className="font-heading text-lg font-semibold text-[#2e2b25]">
                Tansiyon Çizgi Grafiği
              </p>
              <BloodPressureLineChart data={data.bloodPressureSeries} />
            </div>

            <div className="space-y-2 rounded-3xl border border-[#e4dbcd] bg-[#f9f3ef] p-5 lg:col-span-4">
              <p className="font-heading text-lg font-semibold text-[#2e2b25]">
                Kilo Trend Grafiği
              </p>
              <SingleMetricTrendChart
                data={data.weightSeries}
                label="Kilo"
                unit="kg"
                strokeColor="#8F5D52"
                fillColor="#E8CFC7"
              />
            </div>

            <div className="flex flex-col items-center justify-center rounded-3xl border border-[#d2ddcd] bg-[#edf2ea] p-5 lg:col-span-3">
              <p className="font-heading mb-2 text-lg font-semibold text-[#2e2b25]">
                Günlük Su Takibi
              </p>
              <CircularProgressGauge
                percent={waterPercent}
                valueLabel={`${data.todayWaterMl} mL`}
                subtitle={`Hedef: ${waterGoalMl} mL`}
                ariaLabel={`Günlük su tüketimi ${data.todayWaterMl} mililitre`}
              />
            </div>
          </div>

          <p className="text-xs text-[#645e53]">
            Grafikler yalnızca sizin girdiğiniz verilerden oluşur; tıbbi teşhis
            veya tedavi önerisi yerine geçmez.
          </p>
        </section>

        {/* 6. NÖBETÇİ ECZANELER (AYRI VE KOLAY BULUNABİLİR BÖLÜM) */}
        <section
          aria-labelledby="duty-pharmacy-heading"
          className="rounded-[2rem] border-2 border-[#dfc2b8] bg-gradient-to-r from-[#f6ebe7] via-[#f7f3ea] to-[#ede5d8] p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <PharmacyCrossIllustration className="h-16 w-16 shrink-0" />
              <div className="max-w-2xl space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="planned">Ayrı Nöbetçi Eczane Bölümü</Badge>
                  <Badge variant="neutral">İl / İlçe & Konum Seçimi</Badge>
                </div>
                <h2
                  id="duty-pharmacy-heading"
                  className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
                >
                  Nöbetçi <em className="italic">Eczaneler</em>
                </h2>
                <p className="text-base leading-relaxed text-[#403d35]">
                  Bulunduğunuz ili ve ilçeyi seçerek nöbetçi eczane kaynağına
                  hızla ulaşın. Doğrulanmış canlı nöbetçi kaynağı bulunmadığında
                  tahmini bilgi gösterilmez; doğrudan resmî e-Devlet/TİTCK
                  sorgulamasına yönlendirilirsiniz.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/duty-pharmacies"
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-[#687c60] px-6 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
              >
                Nöbetçi Eczaneleri Aç
              </Link>
              <a
                href="https://www.turkiye.gov.tr/saglik-titck-nobetci-eczane-sorgulama"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[#d5cab7] bg-[#fffdf9] px-5 py-3 text-base font-semibold text-[#403d35] hover:bg-[#ede5d8]"
              >
                Resmî e-Devlet Sorgula
              </a>
            </div>
          </div>
        </section>

        {/* 7. YAKINIMDAKİ ECZANELER & 8. YAKINIMDAKİ AİLE SAĞLIĞI MERKEZLERİ */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 7. YAKINIMDAKİ ECZANELER */}
          <section
            aria-labelledby="nearby-pharmacies-heading"
            className="flex flex-col justify-between gap-5 rounded-[2rem] border border-[#e3c8be] bg-[#f6ebe7] p-6 sm:p-8"
          >
            <div className="space-y-3">
              <Badge variant="active">Canlı OpenStreetMap Haritası</Badge>
              <h2
                id="nearby-pharmacies-heading"
                className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
              >
                Yakınımdaki <em className="italic">Eczaneler</em>
              </h2>
              <p className="text-base leading-relaxed text-[#403d35]">
                Açık konum izninizle veya manuel il/ilçe seçerek yakınınızdaki
                eczanelerin adını, açık adresini, telefonunu ve mesafesini
                haritada görüntüleyin; tek tıkla yol tarifi alın.
              </p>
            </div>
            <div>
              <Link
                href="/services?tab=pharmacy"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
              >
                Yakın Eczaneleri Haritada Gör
              </Link>
            </div>
          </section>

          {/* 8. YAKINIMDAKİ AİLE SAĞLIĞI MERKEZLERİ */}
          <section
            aria-labelledby="nearby-asm-heading"
            className="flex flex-col justify-between gap-5 rounded-[2rem] border border-[#dcd2c0] bg-[#ede5d8] p-6 sm:p-8"
          >
            <div className="space-y-3">
              <Badge variant="neutral">Sağlık Ocakları & Kendi Merkeziniz</Badge>
              <h2
                id="nearby-asm-heading"
                className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
              >
                Yakınımdaki <em className="italic">Aile Sağlığı Merkezleri</em>
              </h2>
              <p className="text-base leading-relaxed text-[#403d35]">
                Çevrenizdeki aile sağlığı merkezlerini listeleyin, harita
                üzerinde inceleyin ve kendi bağlı olduğunuz aile sağlığı
                merkezini favoriniz olarak kaydedin.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/services?tab=family_health"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
              >
                Sağlık Ocaklarını Gör
              </Link>
              <Link
                href="/services?tab=doctors"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#cfc4b0] bg-[#fffdf9] px-5 py-3 text-base font-semibold text-[#403d35] hover:bg-[#f7f3ea]"
              >
                Doktorlar & MHRS 182
              </Link>
            </div>
          </section>
        </div>

        {/* 9. DOKTOR GÖRÜŞMELERİ */}
        <section
          aria-labelledby="doctor-consult-heading"
          className="rounded-[2rem] border border-[#dcd2c0] bg-[#fffdf9] p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="planned">Talep & Hazırlık Altyapısı</Badge>
                <Badge variant="neutral">Görüntülü / Sesli · Yazılı</Badge>
              </div>
              <h2
                id="doctor-consult-heading"
                className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
              >
                Doktor <em className="italic">Görüşmeleri</em>
              </h2>
              <p className="text-base leading-relaxed text-[#403d35]">
                Acil olmayan rutin kontrollerinizde görüntülü/sesli veya yazılı
                görüşme talebi hazırlayıp kayıtlı sağlık raporunuzu ekleyin.{" "}
                <strong>
                  Canlı tele-tıp bağlantısı gerçek kurum entegrasyonu sonrası
                  aktifleşecektir; acil durumlarda 112&apos;yi arayın.
                </strong>
              </p>
            </div>
            <Link
              href="/consultations"
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
            >
              Görüşme Talebi Hazırla
            </Link>
          </div>
        </section>

        {/* 10. AI SAĞLIK ASİSTANIM (ZEYTİN YEŞİLİ VURGULU KARAKTERLİ BÖLÜM) */}
        <section
          aria-labelledby="ai-assistant-heading"
          className="rounded-[2rem] border border-[#52644b] bg-[#4f6148] p-6 text-[#f7f3ea] shadow-sm sm:p-9"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-[#a3b49a]/60 bg-[#687c60] px-3 py-1 text-xs font-semibold text-[#f7f3ea]">
                  Türkçe Yazılı & Sesli Giriş
                </span>
                <span className="inline-flex items-center rounded-full border border-[#e8cfc7]/60 bg-[#625049]/50 px-3 py-1 text-xs font-semibold text-[#f7f3ea]">
                  8 Kategorili 112 Acil Kontrolü
                </span>
              </div>
              <h2
                id="ai-assistant-heading"
                className="font-heading text-2xl font-semibold text-[#fffdf9] sm:text-3xl"
              >
                AI Sağlık <em className="italic text-[#e8cfc7]">Asistanım</em>
              </h2>
              <p className="text-base leading-relaxed text-[#ece6da] sm:text-lg">
                Şikâyetlerinizi doğal Türkçe ile yazarak veya mikrofona
                konuşarak paylaşın. Asistanımız genel bilgilendirme sunar,
                şikâyetlerinizi düzenler ve doktor görüşmesine hazırlık raporu
                oluşturmanıza destek olur.
              </p>
              <p className="text-sm text-[#d9d2c4]">
                Not: Yapay zekâ tıbbi teşhis koymaz, ilaç dozu belirlemez ve
                doktor muayenesinin yerini almaz.
              </p>
            </div>

            <div className="shrink-0">
              <Link
                href="/chat"
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-[#f7f3ea] px-6 py-3 text-base font-bold text-[#2e2b25] shadow-xs transition-colors hover:bg-[#ede5d8]"
              >
                Sohbete Başla
              </Link>
            </div>
          </div>
        </section>

        {/* 11. SAĞLIK RAPORLARIM */}
        <section
          aria-labelledby="health-reports-heading"
          className="rounded-[2rem] border border-[#dcd2c0] bg-[#fbf8f1] p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <Badge variant="neutral">Yazdırılabilir & PDF</Badge>
              <h2
                id="health-reports-heading"
                className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
              >
                Sağlık <em className="italic">Raporlarım</em>
              </h2>
              <p className="max-w-2xl text-base text-[#403d35]">
                Doktor muayenesi öncesinde şikâyetlerinizi, süresini ve
                kullandığınız ilaçları düzenli bir özet hâline getirip yazdırın.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/reports/new"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
              >
                + Yeni Rapor Oluştur
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d5cab7] bg-white px-5 py-3 text-base font-semibold text-[#403d35] hover:bg-[#ede5d8]"
              >
                Tüm Raporlarım ({data.totalReportCount})
              </Link>
            </div>
          </div>

          {data.isAuthenticated && data.recentReports.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {data.recentReports.map((report) => (
                <Link
                  key={report.id}
                  href={`/reports/${report.id}`}
                  className="block rounded-2xl border border-[#dcd2c0] bg-white p-5 transition-colors hover:border-[#687c60]"
                >
                  <p className="text-xs font-semibold text-[#645e53]">
                    {formatDateTr(report.created_at)}
                  </p>
                  <h3 className="font-heading mt-1 text-lg font-semibold text-[#2e2b25]">
                    {report.title}
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-[#53684c]">
                    Detayı Aç / Yazdır →
                  </p>
                </Link>
              ))}
            </div>
          ) : null}
        </section>

        {/* 12. SON AKTİVİTELERİM */}
        <section
          aria-labelledby="recent-activities-heading"
          className="space-y-4"
        >
          <div>
            <h2
              id="recent-activities-heading"
              className="font-heading text-2xl font-semibold text-[#2e2b25] sm:text-3xl"
            >
              Son <em className="italic">Aktivitelerim</em>
            </h2>
            <p className="text-base text-[#645e53]">
              Son sağlık ölçümleriniz, ilaç işaretleriniz, sohbetleriniz ve
              raporlarınız.
            </p>
          </div>

          <Card className="bg-[#fffdf9] p-6">
            {!data.isAuthenticated ? (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-lg font-semibold text-[#2e2b25]">
                    Kişisel sağlık geçmişinizi görmek için giriş yapın
                  </p>
                  <p className="text-base text-[#645e53]">
                    Tüm ölçüm, ilaç, sohbet ve rapor verileriniz yalnızca kendi
                    oturumunuzda (RLS korumalı) saklanır.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/login"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#687c60] px-5 py-3 text-base font-semibold text-white hover:bg-[#52644b]"
                  >
                    Giriş Yap
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#d5cab7] bg-[#fffdf9] px-5 py-3 text-base font-semibold text-[#403d35] hover:bg-[#ede5d8]"
                  >
                    Hesap Oluştur
                  </Link>
                </div>
              </div>
            ) : data.recentActivities.length === 0 ? (
              <p className="text-base text-[#645e53]">
                Henüz kayıtlı aktiviteniz bulunmuyor. İlk sağlık ölçümünüzü
                ekleyerek, ilacınızı işaretleyerek veya AI asistanla sohbet
                ederek başlayabilirsiniz.
              </p>
            ) : (
              <ul className="divide-y divide-[#ebe3d4]">
                {data.recentActivities.map((activity) => (
                  <li
                    key={activity.id}
                    className="flex flex-col justify-between gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div>
                      <Link
                        href={activity.href}
                        className="text-base font-bold text-[#2e2b25] hover:text-[#53684c] hover:underline"
                      >
                        {activity.title}
                      </Link>
                      <p className="text-sm text-[#645e53]">
                        {activity.subtitle}
                      </p>
                    </div>
                    <span className="text-sm text-[#645e53]">
                      {formatDateTr(activity.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
      </Container>
    </div>
  );
}
