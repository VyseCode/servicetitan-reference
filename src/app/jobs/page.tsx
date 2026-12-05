"use client";

import { useMemo, useState } from "react";
import { Avatar, EmptyState, LoadingState, PageHeader, money, StatusPill } from "@/components/ui";
import { requestJson, useApiData, useNotice } from "@/lib/client";
import type { CustomerRecord, JobRecord, TechnicianRecord } from "@/lib/types";

const nextStates: Partial<Record<JobRecord["status"], { label: string; status: JobRecord["status"] }>> = {
  scheduled: { label: "Dispatch", status: "dispatched" },
  dispatched: { label: "Start", status: "in-progress" },
  "in-progress": { label: "Complete", status: "completed" },
  "on-hold": { label: "Resume", status: "scheduled" },
};

function NewJobForm({
  customers,
  technicians,
  onCreated,
  onClose,
}: {
  customers: CustomerRecord[];
  technicians: TechnicianRecord[];
  onCreated: () => void;
  onClose: () => void;
}) {
  const [customerCode, setCustomerCode] = useState(customers[0]?.customerCode ?? "");
  const [serviceType, setServiceType] = useState("HVAC repair");
  const [summary, setSummary] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [technicianCode, setTechnicianCode] = useState("");
  const [priority, setPriority] = useState<JobRecord["priority"]>("Normal");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await requestJson("/api/jobs", "POST", {
        customerCode,
        serviceType,
        summary,
        scheduledAt: new Date(scheduledAt).toISOString(),
        technicianCode,
        priority,
      });
      onCreated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create job.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="new-job-title">
        <div className="modal-head"><div><div className="eyebrow">Service workflow</div><h2 id="new-job-title">Create a job</h2></div><button className="modal-close" onClick={onClose} type="button" aria-label="Close dialog">×</button></div>
        <form className="modal-form" onSubmit={(event) => void submit(event)}>
          <label>Customer<select required value={customerCode} onChange={(event) => setCustomerCode(event.target.value)}>{customers.map((customer) => <option key={customer.customerCode} value={customer.customerCode}>{customer.name} · {customer.customerCode}</option>)}</select></label>
          <label>Service type<select value={serviceType} onChange={(event) => setServiceType(event.target.value)}><option>HVAC repair</option><option>Preventive maintenance</option><option>Plumbing</option><option>Electrical</option><option>Inspection</option><option>Installation</option></select></label>
          <label className="form-wide">Job summary<input required minLength={5} maxLength={180} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Briefly describe the service request" /></label>
          <label>Appointment time<input required type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} /></label>
          <label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as JobRecord["priority"])}><option>Low</option><option>Normal</option><option>High</option><option>Urgent</option></select></label>
          <label className="form-wide">Assign technician (optional)<select value={technicianCode} onChange={(event) => setTechnicianCode(event.target.value)}><option value="">Unassigned</option>{technicians.map((technician) => <option key={technician.technicianCode} value={technician.technicianCode}>{technician.name} · {technician.team}</option>)}</select></label>
          <div className="form-note form-wide">This creates a local demo job only. It will not contact the customer or dispatch a real technician.</div>
          {error ? <div className="error-text form-wide" role="alert">{error}</div> : null}
          <div className="modal-actions form-wide"><button className="btn" type="button" onClick={onClose}>Cancel</button><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Creating…" : "Create job"}</button></div>
        </form>
      </section>
    </div>
  );
}

export default function JobsPage() {
  const { data: jobs, loading, error, reload } = useApiData<JobRecord[]>("/api/jobs");
  const { data: customers } = useApiData<CustomerRecord[]>("/api/customers");
  const { data: technicians } = useApiData<TechnicianRecord[]>("/api/technicians");
  const { notify, notice } = useNotice();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");

  const filtered = useMemo(() => (jobs ?? []).filter((job) => {
    const text = `${job.jobNumber} ${job.customerName} ${job.serviceType} ${job.summary} ${job.technicianName}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (status === "all" || job.status === status);
  }), [jobs, search, status]);

  async function update(job: JobRecord) {
    const next = nextStates[job.status];
    if (!next) return;
    setBusy(job.jobNumber);
    setActionError("");
    try {
      await requestJson(`/api/jobs/${job.jobNumber}/status`, "PATCH", { status: next.status });
      notify(`${job.jobNumber} updated.`);
      reload();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not update job.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="page-wrap">
      <PageHeader
        eyebrow="Field operations"
        title="Jobs"
        subtitle="Manage service calls from scheduling through completion."
        action={<button className="btn btn-primary" onClick={() => setShowNew(true)} type="button">＋ Create job</button>}
      />
      {actionError ? <div className="error-banner card" role="alert">{actionError}</div> : null}
      <section className="card">
        <div className="section-head jobs-toolbar">
          <div><h2 className="card-title">Service calls</h2><span className="muted small">{filtered.length} jobs</span></div>
          <div className="filter-row">
            <input aria-label="Search jobs" className="search-field" placeholder="Search jobs or customers" value={search} onChange={(event) => setSearch(event.target.value)} />
            <select aria-label="Filter by status" className="select-field" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">All statuses</option><option value="scheduled">Scheduled</option><option value="dispatched">Dispatched</option><option value="in-progress">In progress</option><option value="completed">Completed</option><option value="on-hold">On hold</option><option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        {error ? <div className="error-banner">{error} Run <code>npm run seed</code> to load demo records.</div> : null}
        {loading || !jobs ? <LoadingState /> : filtered.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Job</th><th>Customer / property</th><th>Appointment</th><th>Service</th><th>Technician</th><th>Status</th><th>Amount</th><th>Next step</th></tr></thead>
              <tbody>
                {filtered.map((job) => (
                  <tr key={job.jobNumber}>
                    <td><strong className="number-strong">{job.jobNumber}</strong><div className="table-subtext">{job.priority} priority</div></td>
                    <td><strong>{job.customerName}</strong><div className="table-subtext">{job.address}</div></td>
                    <td>{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(job.scheduledAt))}<div className="table-subtext">{new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(job.scheduledAt))} · {job.durationMinutes} min</div></td>
                    <td>{job.serviceType}<div className="table-subtext">{job.summary}</div></td>
                    <td>{job.technicianName ? <div className="person-cell"><Avatar initials={job.technicianInitials} color={job.technicianColor} size={23} /><span>{job.technicianName}</span></div> : <span className="muted">Unassigned</span>}</td>
                    <td><StatusPill status={job.status} /></td>
                    <td>{money(job.amount)}</td>
                    <td>{nextStates[job.status] ? <button className="table-action" disabled={busy === job.jobNumber} onClick={() => void update(job)} type="button">{busy === job.jobNumber ? "…" : nextStates[job.status]?.label}</button> : <span className="muted small">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No jobs match" detail="Try changing your search or status filter." />}
      </section>
      <div className="demo-footnote">All jobs are simulated and use fictional records. Status changes only update this local database.</div>
      {showNew && customers && technicians ? <NewJobForm customers={customers} technicians={technicians} onClose={() => setShowNew(false)} onCreated={() => { setShowNew(false); reload(); notify("Job created and added to the local schedule."); }} /> : null}
      {showNew && (!customers || !technicians) ? <div className="modal-backdrop"><div className="modal-card"><LoadingState label="Loading customers and technicians…" /></div></div> : null}
      {notice}
    </div>
  );
}
