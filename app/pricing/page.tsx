export default function Pricing() {
  return (
    <main className="container">
      <h1>Pricing</h1>
      <div className="features">
        <div className="card"><h3>Free</h3><p>10 invoices, 1 currency.</p></div>
        <div className="card"><h3>Pro · $12/mo</h3><p>Unlimited invoices, reminders, all currencies.</p></div>
      </div>
      <p style={{ marginTop: 24 }}><a className="btn" href="/signup">Start free</a></p>
    </main>
  );
}
