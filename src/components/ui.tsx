import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const className = status.toLowerCase().replaceAll(" ", "-");
  return (
    <span className={`pill status-${className}`}>
      <span className="pill-dot" />
      {status.replaceAll("-", " ")}
    </span>
  );
}

export function StatCard({
  label,
  value,
  note,
  trend,
  icon,
}: {
  label: string;
  value: string;
  note: string;
  trend?: string;
  icon: string;
}) {
  return (
    <div className="card stat-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="stat-label">{label}</span>
        <span style={{ color: "#b1bac1", fontSize: 15 }} aria-hidden="true">{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">
        {trend ? <span className="trend-up">{trend}</span> : null}
        <span>{note}</span>
      </div>
    </div>
  );
}

export function LoadingState({ label = "Loading records…" }: { label?: string }) {
  return <div className="loading" role="status">{label}</div>;
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="empty-state">
      <div style={{ marginBottom: 8, color: "#525d66", fontWeight: 650 }}>{title}</div>
      <div className="small">{detail}</div>
    </div>
  );
}

export function Avatar({
  initials,
  color = "#7a8a99",
  size = 27,
}: {
  initials: string;
  color?: string;
  size?: number;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-grid",
        width: size,
        height: size,
        flexShrink: 0,
        placeItems: "center",
        borderRadius: "50%",
        background: `${color}1c`,
        color,
        fontSize: size < 30 ? 9 : 11,
        fontWeight: 700,
      }}
    >
      {initials}
    </span>
  );
}

export function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function preciseMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

export function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function relativeTime(value: string) {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function CardHeading({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-head">
      <h2 className="card-title">{title}</h2>
      {action}
    </div>
  );
}
