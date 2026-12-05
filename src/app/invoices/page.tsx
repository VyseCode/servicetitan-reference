"use client";

import { CardHeading, EmptyState, LoadingState, PageHeader, money, StatusPill } from "@/components/ui";
import { useApiData } from "@/lib/client";
import type { InvoiceRecord } from "@/lib/types";

export default function InvoicesPage() {
  const { data: invoices, loading, error } = useApiData<InvoiceRecord[]>("/api/invoices");
  const open = invoices?.filter((invoice) => invoice.status !== "Paid") ?? [];
  const overdue = invoices?.filter((invoice) => invoice.status === "Overdue") ?? [];
  const outstanding = open.reduce((total, invoice) => total + invoice.amount, 0);

  return (
    <div className="page-wrap">
      <PageHeader eyebrow="Accounts receivable" title="Invoices" subtitle="Review invoice status, due dates, and reference metadata." action={<button className="btn" type="button" onClick={() => window.location.reload()}>↻ Refresh</button>} />
      <div className="stat-grid">
        <div className="card stat-card"><div className="stat-label">Outstanding balance</div><div className="stat-value">{money(outstanding)}</div><div className="stat-note">Open invoice demo total</div></div>
        <div className="card stat-card"><div className="stat-label">Open invoices</div><div className="stat-value">{open.length}</div><div className="stat-note">Awaiting local reconciliation</div></div>
        <div className="card stat-card"><div className="stat-label">Past due</div><div className="stat-value">{overdue.length}</div><div className="stat-note">Requires fictional follow-up</div></div>
        <div className="card stat-card"><div className="stat-label">Payment activity</div><div className="stat-value">Metadata only</div><div className="stat-note">No payment processing enabled</div></div>
      </div>
      <section className="card invoice-list">
        <CardHeading title="Invoice register" action={<span className="muted small">{invoices?.length ?? 0} records</span>} />
        {error ? <div className="error-banner">{error} Run <code>npm run seed</code> to load demo records.</div> : null}
        {loading || !invoices ? <LoadingState /> : invoices.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Invoice</th><th>Customer</th><th>Job</th><th>Issued</th><th>Due</th><th>Amount</th><th>Status</th><th>Metadata</th></tr></thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.invoiceNumber}>
                    <td><strong className="number-strong">{invoice.invoiceNumber}</strong><div className="table-subtext">{invoice.paymentMethod}</div></td>
                    <td><strong>{invoice.customerName}</strong><div className="table-subtext">{invoice.customerCode}</div></td>
                    <td>{invoice.jobNumber}</td>
                    <td>{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(invoice.issuedAt))}</td>
                    <td>{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(invoice.dueAt))}</td>
                    <td><strong>{money(invoice.amount)}</strong></td>
                    <td><StatusPill status={invoice.status} /></td>
                    <td><details className="line-items"><summary>Details</summary><div className="line-items-popover invoice-meta">{Object.entries(invoice.metadata ?? {}).map(([key, value]) => <div className="line-item-row" key={key}><span>{key}</span><strong>{value}</strong></div>)}</div></details></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No invoices" detail="Invoice records will appear here." />}
      </section>
      <div className="demo-footnote">Invoice and payment records are fictional references only. No charges, refunds, or payment-provider requests can be made.</div>
    </div>
  );
}
