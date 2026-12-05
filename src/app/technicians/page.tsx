"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar, EmptyState, LoadingState, PageHeader, StatusPill } from "@/components/ui";
import { useApiData } from "@/lib/client";
import type { JobRecord, TechnicianRecord } from "@/lib/types";

export default function TechniciansPage() {
  const { data: technicians, loading, error } = useApiData<TechnicianRecord[]>("/api/technicians");
  const { data: jobs } = useApiData<JobRecord[]>("/api/jobs");
  const [view, setView] = useState<"team" | "schedule">("team");
  const active = technicians?.filter((person) => person.status !== "Off duty").length ?? 0;
  const avgUtilization = technicians?.length ? Math.round(technicians.reduce((sum, person) => sum + person.utilization, 0) / technicians.length) : 0;
  const jobsByTech = useMemo(() => {
    const groups = new Map<string, JobRecord[]>();
    (jobs ?? []).filter((job) => job.status !== "cancelled").forEach((job) => {
      groups.set(job.technicianCode, [...(groups.get(job.technicianCode) ?? []), job]);
    });
    return groups;
  }, [jobs]);

  return (
    <div className="page-wrap">
      <PageHeader eyebrow="Field team" title="Technicians" subtitle="Review team availability, skills, workload, and daily appointments." action={<Link className="btn btn-primary" href="/dispatch">Open dispatch board →</Link>} />
      <div className="stat-grid">
        <div className="card stat-card"><div className="stat-label">Technicians on roster</div><div className="stat-value">{technicians?.length ?? "—"}</div><div className="stat-note">Across demo service teams</div></div>
        <div className="card stat-card"><div className="stat-label">Available in field</div><div className="stat-value">{active}</div><div className="stat-note">Available or working today</div></div>
        <div className="card stat-card"><div className="stat-label">Average utilization</div><div className="stat-value">{avgUtilization}%</div><div className="stat-note">Illustrative capacity planning</div></div>
        <div className="card stat-card"><div className="stat-label">Jobs scheduled</div><div className="stat-value">{jobs?.filter((job) => job.status !== "cancelled").length ?? "—"}</div><div className="stat-note">All statuses · today</div></div>
      </div>
      <div className="view-tabs" role="tablist" aria-label="Technician views">
        <button className={view === "team" ? "view-tab active" : "view-tab"} onClick={() => setView("team")} role="tab" aria-selected={view === "team"} type="button">Team overview</button>
        <button className={view === "schedule" ? "view-tab active" : "view-tab"} onClick={() => setView("schedule")} role="tab" aria-selected={view === "schedule"} type="button">Daily schedule</button>
      </div>
      {error ? <div className="error-banner card">{error} Run <code>npm run seed</code> to load demo records.</div> : null}
      {loading || !technicians ? <div className="card"><LoadingState /></div> : view === "team" ? (
        <div className="technician-grid">
          {technicians.map((technician) => {
            const assigned = jobsByTech.get(technician.technicianCode) ?? [];
            return (
              <article className="card technician-card" key={technician.technicianCode}>
                <div className="technician-card-head"><Avatar initials={technician.initials} color={technician.color} size={39} /><div className="technician-person"><strong>{technician.name}</strong><span>{technician.role}</span></div><i className={`technician-state ${technician.status === "Available" ? "available" : technician.status === "On job" ? "busy" : "off-duty"}`} title={technician.status} /></div>
                <div className="technician-team-line"><span>{technician.team}</span><StatusPill status={technician.status} /></div>
                <div className="skill-list">{technician.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                <div className="utilization-heading"><span>Daily utilization</span><strong>{technician.utilization}%</strong></div>
                <div className="utilization-bar"><span style={{ width: `${technician.utilization}%`, background: technician.color }} /></div>
                <div className="technician-footer"><span>{assigned.length} scheduled job{assigned.length === 1 ? "" : "s"}</span><span>{technician.phone}</span></div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="card schedule-view">
          <div className="section-head"><div><h2 className="card-title">Saturday, December 5</h2><span className="muted small">Technician schedule · local time</span></div><span className="muted small">{jobs?.filter((job) => job.status !== "cancelled").length ?? 0} job appointments</span></div>
          {jobs ? technicians.map((technician) => {
            const assignments = (jobsByTech.get(technician.technicianCode) ?? []).sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
            return (
              <div className="schedule-row" key={technician.technicianCode}>
                <div className="schedule-person"><Avatar initials={technician.initials} color={technician.color} /><div><strong>{technician.name}</strong><span>{technician.team}</span></div></div>
                <div className="schedule-appointments">
                  {assignments.length ? assignments.map((job) => (
                    <div className="schedule-appointment" key={job.jobNumber} style={{ borderLeftColor: technician.color }}>
                      <strong>{new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(job.scheduledAt))}</strong><span>{job.customerName}</span><small>{job.serviceType}</small><StatusPill status={job.status} />
                    </div>
                  )) : <span className="muted small">No appointments assigned</span>}
                </div>
              </div>
            );
          }) : <EmptyState title="Schedule unavailable" detail="Job schedules have not loaded." />}
        </section>
      )}
      <div className="demo-footnote">Technician status and utilization are seeded examples. No GPS, calls, notifications, or real dispatch integrations are connected.</div>
    </div>
  );
}
