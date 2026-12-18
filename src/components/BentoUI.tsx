import { useId, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Cpu, MemoryStick, HardDrive, Network } from "lucide-react";
import type { NodeBasicInfo } from "@/contexts/NodeListContext";
import type { LiveData } from "@/types/LiveData";
import { useNodeList } from "@/contexts/NodeListContext";
import { useLiveData } from "@/contexts/LiveDataContext";
import { formatBytes } from "@/utils/unitHelper";
import { computeTrafficQuotaUsed } from "@/utils/trafficQuota";
import { aggregateKpi } from "@/utils/bentoMetrics";

export type RingTone = "gold" | "mint" | "lavender" | "coral";

function formatQuotaPercent(pct: number): string {
  const safe = Number.isFinite(pct) ? Math.max(0, pct) : 0;
  return `${safe < 10 ? safe.toFixed(1) : Math.round(safe)}%`;
}

type RingGaugeProps = {
  value: number;
  label: string;
  display?: string;
  sublabel?: string;
  tone: RingTone;
  size?: number;
  loading?: boolean;
  hideLabel?: boolean;
};

/** Bento UI ring gauge with track, rounded gradient arc and deep brown center value. */
export function RingGauge({
  value,
  label,
  display,
  sublabel,
  tone,
  size = 118,
  loading = false,
  hideLabel = false,
}: RingGaugeProps) {
  const gid = useId().replace(/:/g, "");
  const stroke = size >= 120 ? 13 : size >= 96 ? 11.5 : 9.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  const offset = circumference * (1 - (loading ? 0 : safeValue / 100));
  const shown = loading ? "—" : display ?? `${Math.round(safeValue)}%`;
  const long = shown.length > 6;
  const ariaLabel = [label, shown, sublabel && sublabel !== "—" ? sublabel : ""].filter(Boolean).join(": ");

  return (
    <div
      className={`bento-ring bento-ring-${tone} ${size >= 100 ? "bento-ring-lg" : "bento-ring-sm"}`}
      role="img"
      aria-label={ariaLabel}
      style={{ maxWidth: "100%" }}
    >
      <div className="bento-ring-svg-wrap" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <defs>
            <linearGradient id={`bt-g-${gid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={`var(--bt-${tone}-ring-soft)`} />
              <stop offset="100%" stopColor={`var(--bt-${tone}-ring)`} />
            </linearGradient>
          </defs>
          <circle
            className="bento-ring-track"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
          />
          <circle
            className="bento-ring-arc"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#bt-g-${gid})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div className="bento-ring-center">
          <span className={`bento-ring-value${long ? " is-long" : ""}`}>{shown}</span>
        </div>
      </div>
      {!hideLabel && <div className="bento-ring-label">{label}</div>}
      {sublabel && <div className="bento-ring-sublabel">{sublabel}</div>}
    </div>
  );
}

/** Overview KPI row: four large Bento UI ring gauges (CPU / Memory / Disk / Traffic). */
export function BentoKpiRings({
  nodes,
  liveData,
  onlineSet,
  loading = false,
  unavailable = false,
}: {
  nodes: NodeBasicInfo[];
  liveData: LiveData;
  onlineSet: ReadonlySet<string>;
  loading?: boolean;
  unavailable?: boolean;
}) {
  const { t } = useTranslation();
  const stats = useMemo(
    () => aggregateKpi(nodes, liveData, onlineSet),
    [nodes, liveData, onlineSet],
  );
  const pending = loading || unavailable;
  const dash = (value: string) => (pending ? "—" : value);
  const hasQuota = stats.trafficLimit > 0;
  const cpuSub = pending
    ? "—"
    : `${stats.onlineCount}/${stats.totalCount} ${t("nodeCard.online")}`;
  const trafficDisplay = pending || stats.onlineCount === 0
    ? "—"
    : hasQuota
      ? formatQuotaPercent(stats.trafficPercent ?? 0)
      : formatBytes(stats.trafficTotal);
  const trafficSub = pending || stats.onlineCount === 0
    ? "—"
    : hasQuota
      ? `${formatBytes(stats.quotaUsed)} / ${formatBytes(stats.trafficLimit)}`
      : "—";
  const cards = [
    {
      key: "cpu",
      tone: "gold" as const,
      icon: <Cpu size={18} />,
      title: "CPU",
      value: stats.cpu,
      display: dash(stats.cpuSamples > 0 ? `${Math.round(stats.cpu)}%` : "—"),
      sub: cpuSub,
    },
    {
      key: "memory",
      tone: "mint" as const,
      icon: <MemoryStick size={18} />,
      title: t("nodeCard.ram"),
      value: stats.memory,
      display: dash(stats.memTotal > 0 ? `${Math.round(stats.memory)}%` : "—"),
      sub: dash(stats.memTotal > 0 ? `${formatBytes(stats.memUsed)} / ${formatBytes(stats.memTotal)}` : "—"),
    },
    {
      key: "disk",
      tone: "lavender" as const,
      icon: <HardDrive size={18} />,
      title: t("nodeCard.disk"),
      value: stats.disk,
      display: dash(stats.diskTotal > 0 ? `${Math.round(stats.disk)}%` : "—"),
      sub: dash(stats.diskTotal > 0 ? `${formatBytes(stats.diskUsed)} / ${formatBytes(stats.diskTotal)}` : "—"),
    },
    {
      key: "traffic",
      tone: "coral" as const,
      icon: <Network size={18} />,
      title: t("nodeCard.totalTraffic"),
      value: stats.trafficPercent ?? 0,
      display: trafficDisplay,
      sub: trafficSub,
    },
  ];

  return (
    <section
      className={`bento-kpi-rings${pending ? " is-loading" : ""}`}
      aria-label={t("bento.resourceOverview")}
    >
      {cards.map((card, index) => (
        <article className={`bento-card bento-kpi-card tone-${card.tone}${index === 0 || index === 3 ? " is-wide" : ""}`} key={card.key}>
          <div className="bento-kpi-head">
            <span className={`bento-icon-chip chip-${card.tone}`} aria-hidden="true">
              {card.icon}
            </span>
            <h2 className="bento-kpi-title">{card.title}</h2>
          </div>
          <RingGauge
            value={card.value}
            label={card.title}
            display={card.display}
            sublabel={card.sub}
            tone={card.tone}
            size={index === 0 ? 150 : index === 3 ? 100 : 80}
            loading={pending}
            hideLabel
          />
        </article>
      ))}
    </section>
  );
}

/** Compact three-ring cluster rendered inside each node card. */
export function BentoNodeGauges({
  cpu,
  memory,
  disk,
  loading = false,
  memoryDetail,
  diskDetail,
}: {
  cpu: number;
  memory: number;
  disk: number;
  loading?: boolean;
  memoryDetail?: string;
  diskDetail?: string;
}) {
  const { t } = useTranslation();
  const clampPct = (value: number) =>
    Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  return (
    <div className="bento-node-gauges">
      <div className="bento-node-gauge">
        <RingGauge value={cpu} label={t("admin.nodeDetail.cpu")} tone="gold" size={64} loading={loading} />
        <span className="bento-node-gauge-bar bar-gold" aria-hidden="true">
          <span style={{ width: `${loading ? 0 : clampPct(cpu)}%` }} />
        </span>
      </div>
      <div className="bento-node-gauge">
        <RingGauge value={memory} label={t("nodeCard.ram")} tone="mint" size={64} loading={loading} />
        <span className="bento-node-gauge-bar bar-mint" aria-hidden="true">
          <span style={{ width: `${loading ? 0 : clampPct(memory)}%` }} />
        </span>
        {!loading && memoryDetail && <span className="bento-node-gauge-sub">{memoryDetail}</span>}
      </div>
      <div className="bento-node-gauge">
        <RingGauge value={disk} label={t("nodeCard.disk")} tone="lavender" size={64} loading={loading} />
        <span className="bento-node-gauge-bar bar-lavender" aria-hidden="true">
          <span style={{ width: `${loading ? 0 : clampPct(disk)}%` }} />
        </span>
        {!loading && diskDetail && <span className="bento-node-gauge-sub">{diskDetail}</span>}
      </div>
    </div>
  );
}

/** Detail page: four large ring gauges fed by the live record for one node. */
export function BentoDetailGauges({ uuid }: { uuid: string }) {
  const { t } = useTranslation();
  const { nodeList } = useNodeList();
  const { live_data } = useLiveData();
  const node = useMemo(
    () => nodeList?.find((n) => n.uuid === uuid),
    [nodeList, uuid],
  );
  const rec = live_data?.data?.data?.[uuid];
  const loading = !live_data;
  const memPct = node && node.mem_total > 0 && rec ? (rec.ram.used / node.mem_total) * 100 : 0;
  const diskPct = node && node.disk_total > 0 && rec ? (rec.disk.used / node.disk_total) * 100 : 0;
  const trafficUp = Number(rec?.network?.totalUp) || 0;
  const trafficDown = Number(rec?.network?.totalDown) || 0;
  const trafficTotal = trafficUp + trafficDown;
  const hasQuota = Boolean(node && Number.isFinite(node.traffic_limit) && node.traffic_limit > 0);
  const quotaUsed = hasQuota && node
    ? computeTrafficQuotaUsed(trafficUp, trafficDown, node.traffic_limit_type ?? "sum")
    : 0;
  const trafficPct = hasQuota && node ? (quotaUsed / node.traffic_limit) * 100 : null;
  const trafficSub = node && rec
    ? hasQuota && node
      ? `${formatBytes(quotaUsed)} / ${formatBytes(node.traffic_limit)}`
      : `↑ ${formatBytes(trafficUp)}  ↓ ${formatBytes(trafficDown)}`
    : undefined;

  return (
    <section className="bento-card bento-detail-gauges" aria-label={t("bento.nodeResourceUsage")}>
      <div className="bento-detail-gauge-item">
        <RingGauge
          value={rec?.cpu?.usage ?? 0}
          label="CPU"
          tone="gold"
          size={128}
          loading={loading || !rec}
        />
      </div>
      <div className="bento-detail-gauge-item">
        <RingGauge
          value={memPct}
          label={t("nodeCard.ram")}
          sublabel={node && rec ? `${formatBytes(rec.ram.used)} / ${formatBytes(node.mem_total)}` : undefined}
          tone="mint"
          size={128}
          loading={loading || !rec}
        />
      </div>
      <div className="bento-detail-gauge-item">
        <RingGauge
          value={diskPct}
          label={t("nodeCard.disk")}
          sublabel={node && rec ? `${formatBytes(rec.disk.used)} / ${formatBytes(node.disk_total)}` : undefined}
          tone="lavender"
          size={128}
          loading={loading || !rec}
        />
      </div>
      <div className="bento-detail-gauge-item">
        <RingGauge
          value={trafficPct ?? 0}
          label={t("nodeCard.totalTraffic")}
          display={trafficPct === null ? formatBytes(trafficTotal) : formatQuotaPercent(trafficPct)}
          sublabel={trafficSub}
          tone="coral"
          size={128}
          loading={loading || !rec}
        />
      </div>
    </section>
  );
}
