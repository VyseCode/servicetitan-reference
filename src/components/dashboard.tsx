"use client";

import Link from "next/link";
import { useApiData } from "@/lib/client";
import type { OverviewData } from "@/lib/types";
import { Avatar, CardHeading, EmptyState, LoadingState, PageHeader, relativeTime, StatCard, StatusPill } from "@/components/ui";

const shortTime = (value: string) =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(value));

export function DashboardPage() {
  const { data, loading, error, reload } = useApiData<OverviewData>("/api/overview");
  const jobs = data?.jobs.filter((job) => job.status !== "cancelled") ?? [];

  return (
    <div className="page-wrap">
      <PageHeader
        eyebrow="Saturday · December 5, 2026"
        title="Good morning, Alex"
        subtitle="Here’s what’s happening across your field service operation today."
        action={
          <div className="filter-row">
            <button className="btn" onClick={reload} type="button" aria-label="Refresh dashboard">↻ <span className="hide-mobile">Refresh</span></button>
            <Link className="btn btn-primary" href="/jobs?action=new">＋ New job</Link>
          </div>
        }
      />
      {error ? <div className="card error-banner">{error} Make sure MongoDB is running and run <code>npm run seed</code>.</div> : null}
      {loading || !data ? (
        <div className="stat-grid" aria-label="Loading dashboard">
          {[1, 2, 3, 4].map((item) => <div className="skeleton" key={item} />)}
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <StatCard label="Jobs scheduled today" value={String(data.metrics.jobsToday)} note="Across all service teams" trend="+2" icon="▣" />
            <StatCard label="In progress" value={String(data.metrics.inProgress)} note="Technicians currently on site" icon="◷" />
            <StatCard label="Completed today" value={String(data.metrics.completed)} note="Work orders closed" trend="+1" icon="✓" />
            <StatCard label="Revenue booked" value={`$${(data.metrics.revenueBooked / 1000).toFixed(1)}k`} note="Scheduled job value · demo" icon="⌁" />
          </div>
          <div className="dashboard-grid">
            <section className="card today-card">
              <CardHeading
                title="Today’s dispatch"
                action={<Link className="text-link" href="/dispatch">Open board <span aria-hidden="true">→</span></Link>}
              />
              <div className="dispatch-list">
                {jobs.slice(0, 7).map((job) => (
                  <Link className="dispatch-row" href="/jobs" key={job.jobNumber}>
                    <div className="dispatch-time">{shortTime(job.scheduledAt)}</div>
                    <div className="dispatch-rule" />
                    <Avatar initials={job.technicianInitials || "—"} color={job.technicianColor} />
                    <div className="dispatch-detail">
                      <div className="dispatch-customer">{job.customerName}<span className="dispatch-number">{job.jobNumber}</span></div>
                      <div className="dispatch-description">{job.serviceType} · {job.summary}</div>
                    </div>
                    <StatusPill status={job.status} />
                  </Link>
                ))}
                {jobs.length === 0 ? <EmptyState title="No jobs scheduled" detail="Create a service call to start your day." /> : null}
              </div>
            </section>
            <div className="dashboard-side">
              <section className="card team-card">
                <CardHeading title="Technicians" action={<Link className="text-link" href="/technicians">View team →</Link>} />
                <div className="team-list">
                  {data.technicians.map((technician) => (
                    <div className="team-row" key={technician.technicianCode}>
                      <Avatar initials={technician.initials} color={technician.color} />
                      <div className="team-person">
                        <div className="team-name">{technician.name}</div>
                        <div className="team-role">{technician.team}</div>
                      </div>
                      <span className={`team-status ${technician.status === "On job" ? "busy" : technician.status === "Available" ? "available" : "off-duty"}`}>
                        <span className="status-dot" />{technician.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
              <section className="card activity-card">
                <CardHeading title="Recent activity" action={<span className="activity-count">{data.activities.length} updates</span>} />
                <div className="activity-list">
                  {data.activities.slice(0, 5).map((activity) => (
                    <div className="activity-row" key={activity._id}>
                      <span className={`activity-icon activity-${activity.kind}`}>{activity.kind === "job" ? "▣" : activity.kind === "estimate" ? "⌁" : activity.kind === "inventory" ? "▧" : "◇"}</span>
                      <div className="activity-body">
                        <div className="activity-title">{activity.title}</div>
                        <div className="activity-detail">{activity.detail}</div>
                        <div className="activity-time">{activity.actor} · {relativeTime(activity.occurredAt)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
          <div className="quick-metrics">
            <Link className="quick-metric" href="/estimates"><span className="quick-icon">⌁</span><span><strong>{data.metrics.openEstimates}</strong><small>Open estimates</small></span><span className="quick-arrow">→</span></Link>
            <Link className="quick-metric" href="/agreements"><span className="quick-icon purple">◇</span><span><strong>{data.metrics.activeAgreements}</strong><small>Active agreements</small></span><span className="quick-arrow">→</span></Link>
            <Link className="quick-metric" href="/inventory"><span className="quick-icon amber">▧</span><span><strong>{data.metrics.inventoryAlerts}</strong><small>Low-stock alerts</small></span><span className="quick-arrow">→</span></Link>
          </div>
        </>
      )}
      {data && !loading && <div className="demo-footnote">All customer, technician, and financial information shown here is fictional demo data.</div>}
    </div>
  );
}
