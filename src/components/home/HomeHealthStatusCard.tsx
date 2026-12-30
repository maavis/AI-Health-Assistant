import Link from "next/link";
import { HealthChartMiniIcon } from "@/components/home/HomeIcons";
import type { SevenDayHealthTrend } from "@/lib/home/overview";

interface HomeHealthStatusCardProps {
  readonly isAuthenticated: boolean;
  readonly trend: SevenDayHealthTrend;
}

export function HomeHealthStatusCard({
  isAuthenticated,
  trend,
}: HomeHealthStatusCardProps) {
  const numericPoints = trend.points
    .map((pt, index) => ({ ...pt, index }))
    .filter((pt): pt is typeof pt & { readonly value: number } => pt.value !== null);

  const width = 340;
  const height = 148;
  const padX = 18;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const getX = (idx: number) => padX + (idx / 6) * innerW;

  let linePath = "";
  let areaPath = "";
  let plottedNodes: { x: number; y: number; label: string; value: number; dateIso: string }[] = [];

  if (numericPoints.length > 0) {
    const values = numericPoints.map((p) => p.value);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const spread = Math.max(4, maxVal - minVal);
    const yMin = minVal - spread * 0.25;
    const yMax = maxVal + spread * 0.25;
    const range = Math.max(1, yMax - yMin);

    const getY = (val: number) =>
      padTop + innerH - ((val - yMin) / range) * innerH;

    plottedNodes = numericPoints.map((pt) => ({
      x: getX(pt.index),
      y: getY(pt.value),
      label: pt.dayLabel,
      value: pt.value,
      dateIso: pt.dateIso,
    }));

    if (plottedNodes.length > 1) {
      linePath = plottedNodes
        .map((n, i) => `${i === 0 ? "M" : "L"} ${n.x.toFixed(1)} ${n.y.toFixed(1)}`)
        .join(" ");
      const first = plottedNodes[0]!;
      const last = plottedNodes[plottedNodes.length - 1]!;
      const bottomY = padTop + innerH;
      areaPath = `${linePath} L ${last.x.toFixed(1)} ${bottomY.toFixed(1)} L ${first.x.toFixed(1)} ${bottomY.toFixed(1)} Z`;
    }
  }

  return (
    <section
      aria-labelledby="home-health-status-heading"
      className="flex flex-col justify-between rounded-[22px] border border-[#e6dfd0] bg-[#fdfbf6] p-5 shadow-[0_2px_10px_rgba(62,56,44,0.035)]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <HealthChartMiniIcon className="mt-0.5 h-6 w-6 shrink-0" />
          <div>
            <h2
              id="home-health-status-heading"
              className="font-heading text-[19px] leading-snug font-semibold text-[#2d2a24]"
            >
              Sağlık Durumunuz
            </h2>
            <p className="text-[12.5px] text-[#5e584d]">
              Son 7 güne ait genel görünümünüz
            </p>
          </div>
        </div>

        <Link
          href="/health-status"
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#dfd7c7] bg-[#f8f5ee] px-3.5 py-1.5 text-xs font-semibold text-[#2e2b24] transition-colors hover:bg-[#eee7d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
        >
          <span>Detayları Gör</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* Body: Left status card + Right 7-day trend chart */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[152px_1fr] sm:items-stretch">
        {/* Left Sage Summary Sub-box */}
        <div className="flex flex-col items-center justify-center rounded-[18px] border border-[#e1ead8] bg-[#eef3e8] px-3.5 py-4 text-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            fill="none"
            className="h-12 w-12 shrink-0"
          >
            <path
              d="M24 40S8 30 8 18.2C8 12.2 12.6 8 18 8c3.2 0 5.5 1.7 6 4.2.5-2.5 2.8-4.2 6-4.2 5.4 0 10 4.2 10 10.2C40 30 24 40 24 40Z"
              fill="#4E7C48"
            />
            <path
              d="M12.5 23.2h5l2.5-5.8 3.8 10.6 2.8-4.8h8.4"
              stroke="#F7F4EC"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <p className="mt-3 text-[13px] leading-snug font-medium text-[#2c3828]">
            {trend.summaryText}
          </p>

          {trend.latestReadingText ? (
            <p className="mt-1 text-[11.5px] font-semibold text-[#425c39]">
              {trend.latestReadingText}
            </p>
          ) : !isAuthenticated ? (
            <Link
              href="/login?next=/health-status"
              className="mt-2 inline-flex text-xs font-bold text-[#3f5937] underline underline-offset-2 hover:text-[#2c4026]"
            >
              Giriş Yap
            </Link>
          ) : (
            <Link
              href="/health-status"
              className="mt-2 inline-flex text-xs font-bold text-[#3f5937] underline underline-offset-2 hover:text-[#2c4026]"
            >
              Ölçüm Ekle
            </Link>
          )}
        </div>

        {/* Right 7-Day Line Chart Area */}
        <div className="relative flex flex-col justify-between pt-1">
          {trend.hasData ? (
            <div className="mb-1 flex items-center justify-between px-1 text-[11px] font-semibold text-[#55644e]">
              <span>{trend.metricLabel}</span>
              {trend.unit ? <span>({trend.unit})</span> : null}
            </div>
          ) : null}

          <div className="relative w-full">
            <svg
              role="img"
              aria-label={
                trend.hasData
                  ? `Son 7 günlük ${trend.metricLabel} grafiği`
                  : "Son 7 günlük sağlık ölçüm grafiği — henüz kayıtlı ölçüm yok"
              }
              viewBox={`0 0 ${width} ${height}`}
              className="h-auto w-full overflow-visible"
            >
              <defs>
                <linearGradient id="homeHealthAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#77A36E" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#77A36E" stopOpacity="0.03" />
                </linearGradient>
              </defs>

              {/* Horizontal & Vertical soft reference grid */}
              {[0, 0.33, 0.66, 1].map((ratio) => {
                const y = padTop + innerH * ratio;
                return (
                  <line
                    key={`h-${ratio}`}
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="#ECE7DB"
                    strokeWidth="1"
                  />
                );
              })}

              {trend.points.map((pt, i) => {
                const x = getX(i);
                return (
                  <g key={pt.dateIso}>
                    <line
                      x1={x}
                      y1={padTop}
                      x2={x}
                      y2={padTop + innerH}
                      stroke="#F1ECE1"
                      strokeWidth="1"
                    />
                    <text
                      x={x}
                      y={height - 8}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="500"
                      fill="#524C41"
                    >
                      {pt.dayLabel}
                    </text>
                  </g>
                );
              })}

              {/* Plotted real data area & line */}
              {areaPath ? <path d={areaPath} fill="url(#homeHealthAreaGrad)" /> : null}
              {linePath ? (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#4C7D46"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}

              {plottedNodes.map((node) => (
                <g key={node.dateIso}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="4.2"
                    fill="#487842"
                    stroke="#FDFBF6"
                    strokeWidth="2"
                  >
                    <title>
                      {node.label}: {node.value} {trend.unit}
                    </title>
                  </circle>
                </g>
              ))}
            </svg>

            {!trend.hasData ? (
              <div className="pointer-events-none absolute inset-x-3 top-5 bottom-8 flex items-center justify-center">
                <div className="pointer-events-auto rounded-xl border border-[#e3dccd] bg-[#fdfbf6]/95 px-3.5 py-2 text-center shadow-2xs">
                  <p className="text-xs font-medium text-[#524c41]">
                    {isAuthenticated
                      ? "Ölçüm ekledikçe 7 günlük grafiğiniz burada görünür."
                      : "Giriş yaptıktan sonra ölçümleriniz burada çizilir."}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
