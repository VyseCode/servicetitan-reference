"use client";

import { useMemo, useState } from "react";
import { CardHeading, EmptyState, LoadingState, PageHeader, money, StatusPill } from "@/components/ui";
import { requestJson, useApiData, useNotice } from "@/lib/client";
import type { EstimateRecord } from "@/lib/types";

export default function EstimatesPage() {
  const { data: estimates, loading, error, reload } = useApiData<EstimateRecord[]>("/api/estimates");
  const { notify, notice } = useNotice();
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");

  const pending = useMemo(() => (estimates ?? []).filter((item) => item.status === "Draft" || item.status === "Sent"), [estimates]);
  const pendingValue = pending.reduce((total, item) => total + item.amount, 0);

  async function setStatus(estimate: EstimateRecord, status: "Sent" | "Approved" | "Declined") {
    setBusy(estimate.estimateNumber);
    setActionError("");
    try {
      await requestJson(`/api/estimates/${estimate.estimateNumber}/status`, "PATCH", { status });
      notify(`${estimate.estimateNumber} marked ${status.toLowerCase()}.`);
      reload();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not update estimate.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="page-wrap">
      <PageHeader eyebrow="Sales and options" title="Estimates" subtitle="Prepare service options and track local approval status." action={<button className="btn" type="button" onClick={reload}>↻ Refresh</button>} />
      {actionError ? <div className="error-banner card" role="alert">{actionError}</div> : null}
      <div className="stat-grid estimate-stats">
        <div className="card stat-card"><div className="stat-label">Open estimates</div><div className="stat-value">{pending.length}</div><div className="stat-note">Draft or sent for review</div></div>
        <div className="card stat-card"><div className="stat-label">Open opportunity</div><div className="stat-value">{money(pendingValue)}</div><div className="stat-note">Illustrative estimate value</div></div>
        <div className="card stat-card"><div className="stat-label">Approved this period</div><div className="stat-value">{estimates?.filter((item) => item.status === "Approved").length ?? "—"}</div><div className="stat-note">Demo records only</div></div>
        <div className="card stat-card"><div className="stat-label">Typical validity</div><div className="stat-value">14 days</div><div className="stat-note">Local configuration example</div></div>
      </div>
      <section className="card estimate-list">
        <CardHeading title="Estimate pipeline" action={<span className="muted small">{estimates?.length ?? 0} records</span>} />
        {error ? <div className="error-banner">{error} Run <code>npm run seed</code> to load demo records.</div> : null}
        {loading || !estimates ? <LoadingState /> : estimates.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Estimate</th><th>Customer / option</th><th>Job</th><th>Amount</th><th>Valid until</th><th>Status</th><th>Line items</th><th>Workflow</th></tr></thead>
              <tbody>
                {estimates.map((estimate) => (
                  <tr key={estimate.estimateNumber}>
                    <td><strong className="number-strong">{estimate.estimateNumber}</strong><div className="table-subtext">{estimate.note}</div></td>
                    <td><strong>{estimate.customerName}</strong><div className="table-subtext">{estimate.title}</div></td>
                    <td>{estimate.jobNumber || <span className="muted">Not linked</span>}</td>
                    <td><strong>{money(estimate.amount)}</strong></td>
                    <td>{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(estimate.validUntil))}</td>
                    <td><StatusPill status={estimate.status} /></td>
                    <td>
                      <details className="line-items">
                        <summary>{estimate.lineItems.length} items</summary>
                        <div className="line-items-popover">{estimate.lineItems.map((item, index) => <div className="line-item-row" key={`${estimate.estimateNumber}-${index}`}><span>{item.description} × {item.quantity}</span><strong>{money(item.unitPrice * item.quantity)}</strong></div>)}</div>
                      </details>
                    </td>
                    <td>
                      {estimate.status === "Draft" ? <button className="table-action" disabled={busy === estimate.estimateNumber} onClick={() => void setStatus(estimate, "Sent")} type="button">{busy === estimate.estimateNumber ? "…" : "Mark sent"}</button> : null}
                      {estimate.status === "Sent" ? <div className="action-pair"><button className="table-action" disabled={busy === estimate.estimateNumber} onClick={() => void setStatus(estimate, "Approved")} type="button">Approve</button><button className="table-action decline-action" disabled={busy === estimate.estimateNumber} onClick={() => void setStatus(estimate, "Declined")} type="button">Decline</button></div> : null}
                      {!["Draft", "Sent"].includes(estimate.status) ? <span className="muted small">—</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No estimates yet" detail="Estimate records will appear here when added." />}
      </section>
      <div className="demo-footnote">Approval and delivery states are simulated. No estimates are emailed and no financial commitments are created.</div>
      {notice}
    </div>
  );
}
