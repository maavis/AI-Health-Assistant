import type { DailyAdherencePoint } from "@/lib/medications/service";
import type { HealthMeasurementRow } from "@/types/database";

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(5, 10);
  }
}

export function CircularProgressGauge({
  percent,
  valueLabel,
  subtitle,
  ariaLabel,
  accentColor = "#4C7D46",
  trackColor = "#E6DEC9",
}: {
  readonly percent: number;
  readonly valueLabel: string;
  readonly subtitle: string;
  readonly ariaLabel: string;
  readonly accentColor?: string;
  readonly trackColor?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="relative flex h-36 w-36 items-center justify-center">
        <svg
          role="img"
          aria-label={ariaLabel}
          viewBox="0 0 128 128"
          className="h-full w-full -rotate-90"
        >
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth="12"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={accentColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-2">
          <span className="font-heading text-2xl font-bold text-[#2e2b25]">
            {valueLabel}
          </span>
          <span className="text-xs font-semibold text-[#645e53]">
            %{clamped}
          </span>
        </div>
      </div>
      <p className="text-sm font-medium text-[#5c5549]">{subtitle}</p>
    </div>
  );
}

export function BloodPressureLineChart({
  data,
}: {
  readonly data: readonly HealthMeasurementRow[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex min-h-[190px] items-center justify-center rounded-2xl border border-dashed border-[#d6cbb7] bg-[#f7f3ea] p-5 text-center text-sm text-[#645e53]">
        Tansiyon çizgi grafiği, kendi girdiğiniz ölçümler eklendikçe burada
        oluşur.
      </div>
    );
  }

  const width = 460;
  const height = 190;
  const padX = 38;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const allVals = data.flatMap((d) =>
    d.value_secondary !== null
      ? [d.value_primary, d.value_secondary]
      : [d.value_primary],
  );
  const minVal = Math.max(40, Math.floor(Math.min(...allVals) - 10));
  const maxVal = Math.ceil(Math.max(...allVals) + 10);
  const range = Math.max(10, maxVal - minVal);

  const getX = (idx: number) =>
    data.length === 1
      ? padX + innerW / 2
      : padX + (idx / (data.length - 1)) * innerW;
  const getY = (val: number) =>
    padY + innerH - ((val - minVal) / range) * innerH;

  const sysPoints = data
    .map((d, i) => `${getX(i).toFixed(1)},${getY(d.value_primary).toFixed(1)}`)
    .join(" ");
  const diaPoints = data
    .map(
      (d, i) =>
        `${getX(i).toFixed(1)},${getY(d.value_secondary ?? d.value_primary).toFixed(1)}`,
    )
    .join(" ");

  return (
    <div className="space-y-2">
      <svg
        role="img"
        aria-label={`Tansiyon çizgi grafiği, ${data.length} ölçüm`}
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padY + innerH * ratio;
          const labelVal = Math.round(maxVal - range * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#E4DBCC"
                strokeDasharray="4 4"
              />
              <text
                x={padX - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#645E53"
              >
                {labelVal}
              </text>
            </g>
          );
        })}

        {data.length > 1 ? (
          <>
            <polyline
              fill="none"
              stroke="#4C7D46"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={sysPoints}
            />
            <polyline
              fill="none"
              stroke="#B57264"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={diaPoints}
            />
          </>
        ) : null}

        {data.map((d, i) => {
          const x = getX(i);
          const ySys = getY(d.value_primary);
          const yDia = getY(d.value_secondary ?? d.value_primary);
          return (
            <g key={d.id}>
              <circle cx={x} cy={ySys} r="4.5" fill="#4C7D46" stroke="#FFFDF9" strokeWidth="2" />
              <circle cx={x} cy={yDia} r="4.5" fill="#B57264" stroke="#FFFDF9" strokeWidth="2" />
              {i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2) ? (
                <text
                  x={x}
                  y={height - 3}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="#645E53"
                >
                  {formatShortDate(d.measured_at)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#5c5549]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4c7d46]" />
          Büyük Tansiyon (mmHg)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#b57264]" />
          Küçük Tansiyon (mmHg)
        </span>
      </div>
    </div>
  );
}

export function SingleMetricTrendChart({
  data,
  label,
  unit,
  strokeColor = "#4C7D46",
  fillColor = "#77A36E",
}: {
  readonly data: readonly HealthMeasurementRow[];
  readonly label: string;
  readonly unit: string;
  readonly strokeColor?: string;
  readonly fillColor?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="flex min-h-[175px] items-center justify-center rounded-2xl border border-dashed border-[#d6cbb7] bg-[#f7f3ea] p-5 text-center text-sm text-[#645e53]">
        {label} grafiği, ölçüm ekledikçe burada otomatik güncellenir.
      </div>
    );
  }

  const width = 460;
  const height = 175;
  const padX = 42;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const vals = data.map((d) => d.value_primary);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const spread = Math.max(1, maxVal - minVal);
  const yMin = minVal - spread * 0.15;
  const yMax = maxVal + spread * 0.15;
  const range = Math.max(1, yMax - yMin);

  const getX = (idx: number) =>
    data.length === 1
      ? padX + innerW / 2
      : padX + (idx / (data.length - 1)) * innerW;
  const getY = (val: number) =>
    padY + innerH - ((val - yMin) / range) * innerH;

  const linePoints = data
    .map((d, i) => `${getX(i).toFixed(1)},${getY(d.value_primary).toFixed(1)}`)
    .join(" ");

  const areaPath =
    data.length > 1
      ? `M ${getX(0).toFixed(1)},${(padY + innerH).toFixed(1)} L ${data
          .map(
            (d, i) =>
              `${getX(i).toFixed(1)},${getY(d.value_primary).toFixed(1)}`,
          )
          .join(" L ")} L ${getX(data.length - 1).toFixed(1)},${(padY + innerH).toFixed(1)} Z`
      : "";

  return (
    <svg
      role="img"
      aria-label={`${label} trend grafiği (${unit}), ${data.length} ölçüm`}
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full overflow-visible"
    >
      {[0, 0.5, 1].map((ratio) => {
        const y = padY + innerH * ratio;
        const val = yMax - range * ratio;
        return (
          <g key={ratio}>
            <line
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#E4DBCC"
              strokeDasharray="4 4"
            />
            <text
              x={padX - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#645E53"
            >
              {val >= 100 ? Math.round(val) : val.toFixed(1)}
            </text>
          </g>
        );
      })}

      {areaPath ? <path d={areaPath} fill={fillColor} fillOpacity="0.22" /> : null}

      {data.length > 1 ? (
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={linePoints}
        />
      ) : null}

      {data.map((d, i) => {
        const x = getX(i);
        const y = getY(d.value_primary);
        return (
          <g key={d.id}>
            <circle cx={x} cy={y} r="4.5" fill={strokeColor} stroke="#FFFDF9" strokeWidth="2" />
            {i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2) ? (
              <text
                x={x}
                y={height - 3}
                textAnchor="middle"
                fontSize="10.5"
                fill="#645E53"
              >
                {formatShortDate(d.measured_at)}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function WeeklyAdherenceBarChart({
  points,
}: {
  readonly points: readonly DailyAdherencePoint[];
}) {
  return (
    <div
      role="img"
      aria-label="Haftalık ilaç kullanım başarı çizelgesi"
      className="grid grid-cols-7 gap-2 pt-2"
    >
      {points.map((point) => (
        <div
          key={point.dateIso}
          className="flex flex-col items-center gap-1.5"
          title={`${point.dateIso}: %${point.percent} (${point.taken}/${point.scheduled})`}
        >
          <span className="text-xs font-bold tabular-nums text-[#403d35]">
            %{point.percent}
          </span>
          <div className="flex h-24 w-full max-w-[36px] items-end rounded-xl bg-[#e7dfd0] p-1">
            <div
              className="w-full rounded-lg transition-all"
              style={{
                height: `${Math.max(point.percent > 0 ? 12 : 4, point.percent)}%`,
                backgroundColor:
                  point.percent >= 80
                    ? "#687C60"
                    : point.percent >= 40
                      ? "#A3B49A"
                      : "#E8CFC7",
              }}
            />
          </div>
          <span className="text-xs font-semibold text-[#645e53]">
            {point.shortLabel}
          </span>
        </div>
      ))}
    </div>
  );
}

export function MonthlyAdherenceGrid({
  points,
}: {
  readonly points: readonly DailyAdherencePoint[];
}) {
  return (
    <div className="space-y-2">
      <div
        role="img"
        aria-label="Son 30 günlük ilaç kullanım çizelgesi"
        className="grid grid-cols-6 gap-1.5 sm:grid-cols-10"
      >
        {points.map((point) => {
          const bg =
            point.scheduled === 0
              ? "bg-[#ede5d8] text-[#645e53]"
              : point.percent >= 80
                ? "bg-[#4c7d46] text-white"
                : point.percent >= 40
                  ? "bg-[#a3b49a] text-[#2e2b25]"
                  : point.taken > 0
                    ? "bg-[#e8cfc7] text-[#403d35]"
                    : "bg-[#f3ece0] text-[#7a7265]";
          return (
            <div
              key={point.dateIso}
              title={`${point.dateIso}: ${point.taken}/${point.scheduled} (%${point.percent})`}
              className={`flex h-10 flex-col items-center justify-center rounded-xl border border-[#dfd5c5] text-xs font-bold tabular-nums ${bg}`}
            >
              <span>{point.shortLabel}</span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-[#645e53]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#4c7d46]" /> %80+ Tamamlandı
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#a3b49a]" /> %40–79 Kısmi
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#e8cfc7]" /> Az Alındı
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-[#dcd2c0] bg-[#f3ece0]" /> Kayıt Yok
        </span>
      </div>
    </div>
  );
}
