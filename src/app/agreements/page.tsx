"use client";

import { useState } from "react";
import { CardHeading, EmptyState, LoadingState, PageHeader, money, StatusPill } from "@/components/ui";
import { requestJson, useApiData, useNotice } from "@/lib/client";
import type { AgreementRecord } from "@/lib/types";

export default function AgreementsPage() {
  const { data: agreements, loading, error, reload } = useApiData<AgreementRecord[]>("/api/agreements");
  const { notify, notice } = useNotice();
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");
  const active = agreements?.filter((agreement) => agreement.status === "Active").length ?? 0;
  const renewalDue = agreements?.filter((agreement) => agreement.status === "Renewal due").length ?? 0;
  const annualValue = agreements?.filter((agreement) => agreement.status === "Active").reduce((sum, agreement) => sum + agreement.annualValue, 0) ?? 0;

  async function renew(agreement: AgreementRecord) {
    setBusy(agreement.agreementNumber);
    setActionError("");
    try {
      await requestJson(`/api/agreements/${agreement.agreementNumber}/renew`, "PATCH", {});
      notify(`${agreement.agreementNumber} renewal simulated.`);
      reload();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not renew agreement.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="page-wrap">
      <PageHeader eyebrow="Recurring service" title="Service agreements" subtitle="Keep planned maintenance visits and renewal dates in view." action={<button className="btn" type="button" onClick={reload}>↻ Refresh</button>} />
      {actionError ? <div className="error-banner card" role="alert">{actionError}</div> : null}
      <div className="stat-grid">
        <div className="card stat-card"><div className="stat-label">Active agreements</div><div className="stat-value">{active}</div><div className="stat-note">Across demo properties</div></div>
        <div className="card stat-card"><div className="stat-label">Renewals due</div><div className="stat-value">{renewalDue}</div><div className="stat-note">Next 30 days · demo data</div></div>
        <div className="card stat-card"><div className="stat-label">Annual agreement value</div><div className="stat-value">{money(annualValue)}</div><div className="stat-note">Illustrative contract value</div></div>
        <div className="card stat-card"><div className="stat-label">Included visits</div><div className="stat-value">{agreements?.reduce((sum, row) => sum + row.visitsPerYear, 0) ?? "—"}</div><div className="stat-note">Scheduled service opportunities</div></div>
      </div>
      <section className="card agreement-register">
        <CardHeading title="Agreement portfolio" action={<span className="muted small">{agreements?.length ?? 0} agreements</span>} />
        {error ? <div className="error-banner">{error} Run <code>npm run seed</code> to load demo records.</div> : null}
        {loading || !agreements ? <LoadingState /> : agreements.length ? (
          <div className="agreement-list">
            {agreements.map((agreement) => {
              const progress = Math.min(100, Math.round((agreement.visitsCompleted / agreement.visitsPerYear) * 100));
              return (
                <article className="agreement-row" key={agreement.agreementNumber}>
                  <div className="agreement-main">
                    <div className="agreement-title-line"><strong>{agreement.plan}</strong><StatusPill status={agreement.status} /></div>
                    <div className="agreement-customer">{agreement.customerName}<span>{agreement.propertyLabel}</span></div>
                    <div className="agreement-code">{agreement.agreementNumber} · renews {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(agreement.renewalDate))}</div>
                    <div className="agreement-benefits">{agreement.benefits.map((benefit) => <span key={benefit}>{benefit}</span>)}</div>
                  </div>
                  <div className="agreement-visits">
                    <div className="agreement-visit-header"><span>Visits used</span><strong>{agreement.visitsCompleted} / {agreement.visitsPerYear}</strong></div>
                    <div className="agreement-progress"><span style={{ width: `${progress}%` }} /></div>
                    <div className="agreement-visit-caption">Annual value <strong>{money(agreement.annualValue)}</strong></div>
                  </div>
                  <div className="agreement-action">
                    {agreement.status !== "Active" ? <button className="btn btn-small" disabled={busy === agreement.agreementNumber} onClick={() => void renew(agreement)} type="button">{busy === agreement.agreementNumber ? "Saving…" : "Simulate renewal"}</button> : <span className="muted small">Plan active</span>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : <EmptyState title="No agreements" detail="Service agreement records will appear here." />}
      </section>
      <div className="demo-footnote">Renewal actions only update local demo metadata. No contracts, billing, or customer messages are sent.</div>
      {notice}
    </div>
  );
}
