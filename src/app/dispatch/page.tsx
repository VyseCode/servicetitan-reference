"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, EmptyState, LoadingState, PageHeader, money, StatusPill } from "@/components/ui";
import { requestJson, useApiData, useNotice } from "@/lib/client";
import type { JobRecord, TechnicianRecord } from "@/lib/types";

function nextAction(status: JobRecord["status"]) {
  if (status === "scheduled") return { label: "Dispatch", target: "dispatched" as const };
  if (status === "dispatched") return { label: "Start job", target: "in-progress" as const };
  if (status === "in-progress") return { label: "Complete", target: "completed" as const };
  if (status === "on-hold") return { label: "Resume", target: "scheduled" as const };
  return null;
}

const timeLabel = (value: string) =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(value));

export default function DispatchPage() {
  const { data: jobs, loading: jobsLoading, error: jobsError, reload: reloadJobs } = useApiData<JobRecord[]>("/api/jobs");
  const { data: technicians, reload: reloadTechnicians } = useApiData<TechnicianRecord[]>("/api/technicians");
  const { notify, notice } = useNotice();
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");

  const refresh = () => {
    reloadJobs();
    reloadTechnicians();
  };

  async function changeStatus(job: JobRecord, status: JobRecord["status"]) {
    setBusy(job.jobNumber);
    setActionError("");
    try {
      await requestJson(`/api/jobs/${job.jobNumber}/status`, "PATCH", { status });
      notify(`${job.jobNumber} moved to ${status.replace("-", " ")}.`);
      refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not update job.");
    } finally {
      setBusy("");
    }
  }

  async function reassign(job: JobRecord, technicianCode: string) {
    const technician = technicians?.find((person) => person.technicianCode === technicianCode);
    if (!technician) return;
    setBusy(job.jobNumber);
    setActionError("");
    try {
      await requestJson(`/api/jobs/${job.jobNumber}/dispatch`, "PATCH", {
        technicianCode,
        scheduledAt: job.scheduledAt,
      });
      notify(`${job.jobNumber} assigned to ${technician.name}.`);
      refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not assign technician.");
    } finally {
      setBusy("");
    }
  }

  const activeJobs = jobs?.filter((job) => job.status !== "cancelled") ?? [];

  return (
    <div className="page-wrap">
      <PageHeader
        eyebrow="Field operations"
        title="Dispatch board"
        subtitle="Balance today’s calls across the field team and keep every job moving."
        action={<Link className="btn btn-primary" href="/jobs?action=new">＋ Create job</Link>}
      />
      {actionError ? <div className="error-banner card" role="alert">{actionError}</div> : null}
      <div className="dispatch-toolbar card">
        <div className="dispatch-toolbar-left">
          <div className="date-switch"><button type="button" aria-label="Previous day">‹</button><strong>Today, Dec 5</strong><button type="button" aria-label="Next day">›</button></div>
          <span className="toolbar-divider" />
          <span className="muted small">{activeJobs.length} scheduled jobs</span>
        </div>
        <div className="dispatch-toolbar-right">
          <span className="dispatch-legend"><i className="legend-dot scheduled" /> Scheduled</span>
          <span className="dispatch-legend"><i className="legend-dot active" /> In progress</span>
          <button className="btn btn-quiet" onClick={refresh} type="button">↻ Refresh</button>
        </div>
      </div>
      {jobsError ? <div className="error-banner card">{jobsError} Run <code>npm run seed</code> after starting MongoDB.</div> : null}
      {jobsLoading || !jobs || !technicians ? (
        <div className="card"><LoadingState label="Loading dispatch schedule…" /></div>
      ) : (
        <div className="dispatch-board">
          {technicians.map((technician) => {
            const assigned = activeJobs
              .filter((job) => job.technicianCode === technician.technicianCode)
              .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
            const available = technician.status === "Available";
            return (
              <section className="dispatch-lane card" key={technician.technicianCode}>
                <header className="lane-header">
                  <Avatar initials={technician.initials} color={technician.color} size={31} />
                  <div className="lane-identity">
                    <strong>{technician.name}</strong>
                    <span>{technician.team}</span>
                  </div>
                  <span className={`lane-state ${available ? "available" : technician.status === "On job" ? "busy" : "off-duty"}`} title={technician.status}>
                    <i className="status-dot" />
                  </span>
                </header>
                <div className="lane-load"><span>{assigned.length} jobs</span><span>{technician.utilization}% utilization</span></div>
                <div className="lane-progress"><span style={{ width: `${technician.utilization}%`, background: technician.color }} /></div>
                <div className="lane-jobs">
                  {assigned.map((job) => {
                    const action = nextAction(job.status);
                    return (
                      <article className={`dispatch-job status-border-${job.status}`} key={job.jobNumber}>
                        <div className="dispatch-job-top">
                          <span>{timeLabel(job.scheduledAt)}</span>
                          <StatusPill status={job.status} />
                        </div>
                        <div className="dispatch-job-customer">{job.customerName}</div>
                        <div className="dispatch-job-summary">{job.summary}</div>
                        <div className="dispatch-job-meta"><span>{job.jobNumber}</span><span>{money(job.amount)}</span></div>
                        <div className="dispatch-job-controls">
                          <select
                            aria-label={`Assign ${job.jobNumber}`}
                            className="dispatch-select"
                            value={job.technicianCode}
                            disabled={busy === job.jobNumber || job.status === "completed"}
                            onChange={(event) => void reassign(job, event.target.value)}
                          >
                            {technicians.map((person) => <option key={person.technicianCode} value={person.technicianCode}>{person.name}</option>)}
                          </select>
                          {action ? (
                            <button
                              className={`job-action${action.target === "completed" ? " complete" : ""}`}
                              type="button"
                              disabled={busy === job.jobNumber}
                              onClick={() => void changeStatus(job, action.target)}
                            >
                              {busy === job.jobNumber ? "Saving…" : action.label}
                            </button>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                  {assigned.length === 0 ? <EmptyState title="No jobs assigned" detail="Assign a job from its schedule card." /> : null}
                </div>
              </section>
            );
          })}
        </div>
      )}
      <div className="dispatch-note">Dispatch and status changes are simulated locally. No technician tracking, customer calls, or notifications are connected.</div>
      {notice}
    </div>
  );
}
