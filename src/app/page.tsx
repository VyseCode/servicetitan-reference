export default function HomePage() {
  return (
    <div className="page-wrap">
      <div className="page-head">
        <div>
          <div className="eyebrow">Saturday, December 5, 2026</div>
          <h1 className="page-title">Field operations overview</h1>
          <p className="page-subtitle">A clear view of today’s service work, team, and customer commitments.</p>
        </div>
        <button className="btn btn-primary" type="button">＋ New job</button>
      </div>
      <div className="card loading">Local field service workspace is ready.</div>
    </div>
  );
}
