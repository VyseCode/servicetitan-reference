"use client";

import { useMemo, useState } from "react";
import { Avatar, CardHeading, EmptyState, LoadingState, PageHeader, money } from "@/components/ui";
import { useApiData } from "@/lib/client";
import type { CustomerRecord } from "@/lib/types";

export default function CustomersPage() {
  const { data: customers, loading, error } = useApiData<CustomerRecord[]>("/api/customers");
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("all");
  const [selected, setSelected] = useState<CustomerRecord | null>(null);

  const filtered = useMemo(() => (customers ?? []).filter((customer) => {
    const text = `${customer.name} ${customer.customerCode} ${customer.email} ${customer.properties.map((property) => property.street).join(" ")}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (segment === "all" || customer.segment === segment);
  }), [customers, search, segment]);

  return (
    <div className="page-wrap">
      <PageHeader eyebrow="Customer management" title="Customers" subtitle="Browse fictional accounts, service locations, and account summaries." action={<div className="customer-count">{customers?.length ?? 0} demo accounts</div>} />
      <section className="card customer-register">
        <div className="section-head">
          <div className="register-title"><CardHeading title="Customer directory" action={<span className="muted small">{filtered.length} shown</span>} /></div>
          <div className="filter-row"><input className="search-field" aria-label="Search customers" placeholder="Search name or property" value={search} onChange={(event) => setSearch(event.target.value)} /><select className="select-field" aria-label="Filter by customer type" value={segment} onChange={(event) => setSegment(event.target.value)}><option value="all">All account types</option><option value="Residential">Residential</option><option value="Commercial">Commercial</option></select></div>
        </div>
        {error ? <div className="error-banner">{error} Run <code>npm run seed</code> to load demo records.</div> : null}
        {loading || !customers ? <LoadingState /> : filtered.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Customer</th><th>Account type</th><th>Properties</th><th>Contact</th><th>Open balance</th><th>Lifetime value</th><th>Profile</th></tr></thead>
              <tbody>
                {filtered.map((customer, index) => (
                  <tr key={customer.customerCode}>
                    <td><div className="person-cell"><Avatar initials={customer.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()} color={["#5b8def", "#36a58a", "#8b72cf", "#e89a45"][index % 4]} size={29} /><span><strong>{customer.name}</strong><small className="table-subtext">{customer.customerCode}</small></span></div></td>
                    <td><span className={`segment-badge ${customer.segment.toLowerCase()}`}>{customer.segment}</span></td>
                    <td>{customer.properties.length} location{customer.properties.length === 1 ? "" : "s"}<div className="table-subtext">{customer.properties[0]?.city}, {customer.properties[0]?.state}</div></td>
                    <td>{customer.phone}<div className="table-subtext">{customer.email}</div></td>
                    <td>{customer.balance ? <strong>{money(customer.balance)}</strong> : <span className="muted">—</span>}</td>
                    <td>{money(customer.lifetimeValue)}</td>
                    <td><button className="table-action" onClick={() => setSelected(customer)} type="button">View profile</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No customers match" detail="Try changing your search or account type." />}
      </section>
      <div className="demo-footnote">All customer profiles and contact details are fictional. Email addresses use the reserved example.test domain.</div>
      {selected ? (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section className="modal-card customer-profile" role="dialog" aria-modal="true" aria-labelledby="profile-title">
            <div className="modal-head"><div><div className="eyebrow">{selected.customerCode} · {selected.segment}</div><h2 id="profile-title">{selected.name}</h2></div><button className="modal-close" onClick={() => setSelected(null)} type="button" aria-label="Close dialog">×</button></div>
            <div className="profile-content">
              <div className="profile-contact"><div><span className="profile-label">Phone</span><strong>{selected.phone}</strong></div><div><span className="profile-label">Email</span><strong>{selected.email}</strong></div></div>
              <div className="profile-stats"><div><span>Open balance</span><strong>{money(selected.balance)}</strong></div><div><span>Lifetime value</span><strong>{money(selected.lifetimeValue)}</strong></div></div>
              <h3 className="profile-section-title">Service properties</h3>
              {selected.properties.map((property) => <div className="property-card" key={`${property.street}-${property.postalCode}`}><div className="property-top"><strong>{property.label}</strong><span>{property.kind}</span></div><div>{property.street}</div><div>{property.city}, {property.state} {property.postalCode}</div>{property.isPrimary ? <span className="property-primary">Primary location</span> : null}</div>)}
              <h3 className="profile-section-title">Account notes</h3><p className="profile-notes">{selected.notes}</p>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
