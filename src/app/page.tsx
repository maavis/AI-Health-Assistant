import Image from "next/image";
import Link from "next/link";
import {
  HeroBottomLeftLeaves,
  HeroHeartCrossEmblem,
} from "@/components/home/HomeBotanicalArt";
import { HomeDisclaimerBar } from "@/components/home/HomeDisclaimerBar";
import { HomeHealthStatusCard } from "@/components/home/HomeHealthStatusCard";
import {
  CalendarCardIcon,
  DoubleLeafHeaderIcon,
  QuickActionIcon,
  TiltedPillCardIcon,
} from "@/components/home/HomeIcons";
import { HomeNearbyFacilitiesCard } from "@/components/home/HomeNearbyFacilitiesCard";
import { HomeNotificationsCard } from "@/components/home/HomeNotificationsCard";
import { HomeShell } from "@/components/home/HomeShell";
import { loadHomeDashboardData } from "@/lib/home/overview";

interface QuickActionItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon:
    | "assistant"
    | "voice"
    | "medications"
    | "measurements"
    | "doctor"
    | "notifications"
    | "reports"
    | "pharmacies";
  readonly cardClass: string;
}

const QUICK_ACTIONS: readonly QuickActionItem[] = [
  {
    id: "assistant",
    label: "Sağlık Asistanı",
    href: "/chat",
    icon: "assistant",
    cardClass: "border-[#d6e3cf] bg-[#e6efe0] hover:bg-[#dce8d4]",
  },
  {
    id: "voice",
    label: "Sesli Şikâyet Anlatımı",
    href: "/chat?voice=1",
    icon: "voice",
    cardClass: "border-[#d3e0eb] bg-[#e5edf3] hover:bg-[#dae6ef]",
  },
  {
    id: "medications",
    label: "İlaç Takibi",
    href: "/medications",
    icon: "medications",
    cardClass: "border-[#efd7bf] bg-[#fae9d7] hover:bg-[#f6dfc8]",
  },
  {
    id: "measurements",
    label: "Sağlık Ölçümleri",
    href: "/health-status",
    icon: "measurements",
    cardClass: "border-[#d7e4ce] bg-[#e7efe1] hover:bg-[#dde8d5]",
  },
  {
    id: "doctor",
    label: "Doktor Görüşmesi",
    href: "/consultations",
    icon: "doctor",
    cardClass: "border-[#d4e0ea] bg-[#e6edf4] hover:bg-[#dbe5ef]",
  },
  {
    id: "notifications",
    label: "Bildirimler",
    href: "/notifications",
    icon: "notifications",
    cardClass: "border-[#eed5be] bg-[#fae7d7] hover:bg-[#f5dcc6]",
  },
  {
    id: "reports",
    label: "Raporlar",
    href: "/dashboard",
    icon: "reports",
    cardClass: "border-[#cfe0d6] bg-[#e3ede7] hover:bg-[#d7e5dd]",
  },
  {
    id: "pharmacies",
    label: "Eczaneler",
    href: "/services?tab=pharmacy",
    icon: "pharmacies",
    cardClass: "border-[#d6e4ce] bg-[#e7efe2] hover:bg-[#dce7d5]",
  },
];

export default async function HomePage() {
  const data = await loadHomeDashboardData();

  const medicationReminderPrimary = !data.isAuthenticated
    ? "İlaç takibini başlatın"
    : data.adherence.dailyScheduled === 0
      ? "Planlı hatırlatıcı yok"
      : data.remainingRemindersCount > 0
        ? `${data.remainingRemindersCount} hatırlatmanız var`
        : "Bugünkü dozlar tamam";

  const medicationReminderSubtitle = !data.isAuthenticated
    ? "Kayıtlarınız için giriş yapın"
    : data.adherence.dailyScheduled > 0
      ? `${data.adherence.dailyTaken}/${data.adherence.dailyScheduled} doz alındı`
      : "İlaç eklemek için dokunun";

  return (
    <HomeShell
      isAuthenticated={data.isAuthenticated}
      displayName={data.displayName}
      email={data.email}
      greetingPrefix={data.greetingPrefix}
      unreadNotificationCount={data.unreadNotificationCount}
      recentNotifications={data.recentNotifications}
    >
      {/* ROW 1: HERO WELCOME CARD (LEFT) + DATE & MEDICATION REMINDER CARDS (RIGHT) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_292px]">
        {/* Main Hero Banner */}
        <section
          aria-labelledby="hero-brand-heading"
          className="relative overflow-hidden rounded-[24px] border border-[#d8e1cd] bg-gradient-to-r from-[#e5ecda] via-[#f1eee1] to-[#dce6d1] shadow-[0_3px_14px_rgba(62,76,52,0.06)]"
        >
          {/* Decorative bottom-left painterly leaves */}
          <HeroBottomLeftLeaves className="pointer-events-none absolute -bottom-3 -left-3 h-40 w-48 opacity-95" />

          <div className="relative z-10 grid min-h-[248px] grid-cols-1 items-center gap-4 px-5 py-6 sm:px-7 md:grid-cols-[132px_1fr] md:pr-[258px] lg:grid-cols-[148px_1fr] lg:pr-[278px]">
            {/* Left Heart + Cross Emblem */}
            <div className="hidden items-center justify-center md:flex">
              <HeroHeartCrossEmblem className="h-36 w-36 lg:h-40 lg:w-40" />
            </div>

            {/* Center Brand Typography + Primary CTA */}
            <div className="relative z-10 space-y-2.5 text-left">
              <h1
                id="hero-brand-heading"
                className="font-heading text-[36px] leading-[1.06] font-bold tracking-tight italic text-[#364f2f] sm:text-[42px] lg:text-[46px]"
              >
                Şifayı Kaptım
              </h1>
              <p className="font-heading text-[18px] leading-snug italic text-[#364431] sm:text-[21px]">
                Sağlığınız için akıllı bir yardımcı...
              </p>
              <p className="text-[14.5px] leading-relaxed text-[#3d4237] sm:text-[15px]">
                Şikâyetlerinizi daha iyi ifade edin,
                <br className="hidden sm:inline" /> sağlık bilgilerine ulaşın
                ve her zaman güvende olun.
              </p>
              <div className="pt-1.5">
                <Link
                  href="/chat"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#46613e] px-6 py-2.5 text-[14.5px] font-semibold text-white shadow-[0_3px_10px_rgba(58,82,51,0.22)] transition-colors hover:bg-[#385031] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#385031]"
                >
                  <span>Yapay Zekâ Asistanını Başlat</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right-side Robot Doctor Artwork — below text on mobile, seamlessly blended flush right on md+ */}
          <div className="pointer-events-none relative mx-auto -mt-2 h-[220px] w-[240px] sm:h-[235px] sm:w-[260px] md:absolute md:inset-y-0 md:right-0 md:mt-0 md:h-full md:w-[272px] lg:w-[294px]">
            <Image
              src="/images/robot-doctor.jpg"
              alt="Stetoskoplu ve kalp amblemli sevimli beyaz sağlık asistanı robot illüstrasyonu"
              width={400}
              height={400}
              priority
              className="h-full w-full rounded-t-3xl object-cover object-top [mask-image:linear-gradient(to_bottom,transparent_0%,black_16%,black_100%)] md:rounded-none md:[mask-image:linear-gradient(to_right,transparent_0%,black_26%,black_100%)]"
            />
          </div>
        </section>

        {/* Right Stacked Utility Cards: Today's Date + Medication Reminders */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
          {/* Today's Date Card */}
          <Link
            href="/medications"
            className="group flex items-center justify-between gap-3 rounded-[22px] border border-[#dfe5d4] bg-[#eff2e7] px-5 py-4 shadow-[0_2px_8px_rgba(62,56,44,0.03)] transition-colors hover:border-[#cad5bc] hover:bg-[#e8eddd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#dce8d4]">
                <CalendarCardIcon className="h-7 w-7" />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium text-[#56544b]">
                  Bugünün Tarihi
                </p>
                <p className="mt-0.5 truncate text-[19px] leading-snug font-bold text-[#25231e]">
                  {data.todayDateLabel}
                </p>
                <p className="text-[13px] font-medium text-[#535047]">
                  {data.todayWeekdayLabel}
                </p>
              </div>
            </div>
            <span
              aria-hidden="true"
              className="text-lg font-semibold text-[#5b5950] transition-transform group-hover:translate-x-0.5"
            >
              ›
            </span>
          </Link>

          {/* Medication Reminders Card */}
          <Link
            href="/medications"
            className="group flex items-center justify-between gap-3 rounded-[22px] border border-[#ecd3c8] bg-[#faeae2] px-5 py-4 shadow-[0_2px_8px_rgba(166,49,39,0.035)] transition-colors hover:border-[#e2bfb1] hover:bg-[#f6e2d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a82f25]"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f4d5cb]">
                <TiltedPillCardIcon className="h-8 w-8" />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium text-[#5e4c45]">
                  İlaç Hatırlatıcıları
                </p>
                <p className="mt-0.5 truncate text-[17.5px] leading-snug font-bold text-[#2a231f]">
                  {medicationReminderPrimary}
                </p>
                <p className="truncate text-[12px] font-medium text-[#604c45]">
                  {medicationReminderSubtitle}
                </p>
              </div>
            </div>
            <span
              aria-hidden="true"
              className="text-lg font-semibold text-[#6e554d] transition-transform group-hover:translate-x-0.5"
            >
              ›
            </span>
          </Link>
        </div>
      </div>

      {/* ROW 2: HIZLI İŞLEMLER (8 QUICK ACTION CARDS) */}
      <section aria-labelledby="quick-actions-heading" className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <DoubleLeafHeaderIcon className="mt-0.5 h-6 w-6 shrink-0" />
            <div>
              <h2
                id="quick-actions-heading"
                className="font-heading text-[22px] leading-tight font-semibold text-[#2d2a24]"
              >
                Hızlı İşlemler
              </h2>
              <p className="text-[13px] text-[#5c564b]">
                En çok kullandığınız özelliklere hızlıca erişin
              </p>
            </div>
          </div>

          <Link
            href="/services"
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#3c5035] transition-colors hover:text-[#283723] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
          >
            <span>Tümünü Gör</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.id}
              href={action.href}
              className={`group flex min-h-[112px] flex-col items-center justify-center gap-2.5 rounded-[18px] border px-2.5 py-3.5 text-center shadow-[0_1px_4px_rgba(45,42,36,0.03)] transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844] motion-reduce:hover:translate-y-0 ${action.cardClass}`}
            >
              <span className="transition-transform group-hover:scale-105 motion-reduce:group-hover:scale-100">
                <QuickActionIcon kind={action.icon} />
              </span>
              <span className="text-[13px] leading-tight font-semibold text-[#2d2a24]">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ROW 3: HEALTH STATUS CHART + NEARBY HEALTH SERVICES + RECENT NOTIFICATIONS */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.52fr_1fr_1.06fr]">
        <HomeHealthStatusCard
          isAuthenticated={data.isAuthenticated}
          trend={data.sevenDayTrend}
        />

        <HomeNearbyFacilitiesCard />

        <HomeNotificationsCard
          isAuthenticated={data.isAuthenticated}
          unreadCount={data.unreadNotificationCount}
          notifications={data.recentNotifications}
        />
      </div>

      {/* ROW 4: FULL-WIDTH BOTTOM MEDICAL DISCLAIMER BANNER */}
      <HomeDisclaimerBar />
    </HomeShell>
  );
}
