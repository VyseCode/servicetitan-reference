"use client";

import { useMemo, useState } from "react";
import { CardHeading, EmptyState, LoadingState, PageHeader, preciseMoney } from "@/components/ui";
import { requestJson, useApiData, useNotice } from "@/lib/client";
import type { InventoryRecord } from "@/lib/types";

function StockAdjustment({
  item,
  onClose,
  onUpdated,
}: {
  item: InventoryRecord;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [delta, setDelta] = useState("1");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await requestJson(`/api/inventory/${encodeURIComponent(item.sku)}/adjust`, "PATCH", {
        delta: Number(delta),
        reason,
      });
      onUpdated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not adjust stock.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal-card stock-modal" role="dialog" aria-modal="true" aria-labelledby="stock-title">
        <div className="modal-head"><div><div className="eyebrow">Warehouse control</div><h2 id="stock-title">Adjust inventory</h2><p className="modal-subtitle">{item.name} · {item.sku}</p></div><button className="modal-close" onClick={onClose} type="button" aria-label="Close dialog">×</button></div>
        <form className="modal-form" onSubmit={(event) => void submit(event)}>
          <label>Quantity change<input required type="number" step="1" min="-500" max="500" value={delta} onChange={(event) => setDelta(event.target.value)} /><span className="field-hint">Use a positive number to receive stock or negative to record usage.</span></label>
          <label>Reason<input required minLength={3} maxLength={120} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. Restock received" /></label>
          <div className="form-note form-wide">Current on hand: <strong>{item.onHand}</strong> · Allocated: <strong>{item.allocated}</strong></div>
          {error ? <div className="error-text form-wide" role="alert">{error}</div> : null}
          <div className="modal-actions form-wide"><button className="btn" type="button" onClick={onClose}>Cancel</button><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save adjustment"}</button></div>
        </form>
      </section>
    </div>
  );
}

export default function InventoryPage() {
  const { data: items, loading, error, reload } = useApiData<InventoryRecord[]>("/api/inventory");
  const { notify, notice } = useNotice();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<InventoryRecord | null>(null);

  const categories = [...new Set((items ?? []).map((item) => item.category))].sort();
  const filtered = useMemo(() => (items ?? []).filter((item) => {
    const matchesText = `${item.sku} ${item.name} ${item.location}`.toLowerCase().includes(search.toLowerCase());
    return matchesText && (category === "all" || item.category === category);
  }), [items, search, category]);
  const lowStock = items?.filter((item) => item.onHand <= item.reorderPoint).length ?? 0;
  const stockValue = items?.reduce((sum, item) => sum + item.onHand * item.unitCost, 0) ?? 0;

  return (
    <div className="page-wrap">
      <PageHeader eyebrow="Parts and materials" title="Inventory" subtitle="Monitor van and warehouse stock levels with auditable local adjustments." action={<button className="btn" type="button" onClick={reload}>↻ Refresh</button>} />
      <div className="stat-grid">
        <div className="card stat-card"><div className="stat-label">Tracked SKUs</div><div className="stat-value">{items?.length ?? "—"}</div><div className="stat-note">Across demo locations</div></div>
        <div className="card stat-card"><div className="stat-label">Reorder alerts</div><div className="stat-value">{lowStock}</div><div className="stat-note">At or below reorder point</div></div>
        <div className="card stat-card"><div className="stat-label">Units on hand</div><div className="stat-value">{items?.reduce((sum, item) => sum + item.onHand, 0) ?? "—"}</div><div className="stat-note">Allocated units shown separately</div></div>
        <div className="card stat-card"><div className="stat-label">Illustrative stock value</div><div className="stat-value">{preciseMoney(stockValue)}</div><div className="stat-note">At recorded demo unit cost</div></div>
      </div>
      <section className="card inventory-register">
        <div className="section-head inventory-toolbar">
          <div><CardHeading title="Stock register" action={<span className="muted small">{filtered.length} items</span>} /></div>
          <div className="filter-row"><input className="search-field" aria-label="Search inventory" placeholder="Search SKU or item" value={search} onChange={(event) => setSearch(event.target.value)} /><select className="select-field" aria-label="Filter inventory by category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((value) => <option key={value}>{value}</option>)}</select></div>
        </div>
        {error ? <div className="error-banner">{error} Run <code>npm run seed</code> to load demo records.</div> : null}
        {loading || !items ? <LoadingState /> : filtered.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>SKU / item</th><th>Category</th><th>Location</th><th>On hand</th><th>Allocated</th><th>Available</th><th>Reorder point</th><th>Unit cost</th><th>Action</th></tr></thead>
              <tbody>
                {filtered.map((item) => {
                  const low = item.onHand <= item.reorderPoint;
                  return (
                    <tr key={item.sku}>
                      <td><strong className="number-strong">{item.name}</strong><div className="table-subtext">{item.sku}</div></td>
                      <td>{item.category}</td><td>{item.location}</td>
                      <td><strong>{item.onHand}</strong>{low ? <span className="low-stock-label">Low</span> : null}</td>
                      <td>{item.allocated}</td><td>{Math.max(0, item.onHand - item.allocated)}</td><td>{item.reorderPoint}</td><td>{preciseMoney(item.unitCost)}</td>
                      <td><button className="table-action" onClick={() => setSelected(item)} type="button">Adjust</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No inventory matches" detail="Try changing your search or category filter." />}
      </section>
      <div className="demo-footnote">Inventory quantities are illustrative. Adjustments update only this MongoDB demo, with no supplier ordering or external stock synchronization.</div>
      {selected ? <StockAdjustment item={selected} onClose={() => setSelected(null)} onUpdated={() => { const name = selected.name; setSelected(null); reload(); notify(`${name} stock updated.`); }} /> : null}
      {notice}
    </div>
  );
}
