export default function Tour() {
  return (
    <main className="container">
      <h1>Take a look around</h1>
      <p>This is what your dashboard will look like once you have an account: invoices, clients and payments in one place.</p>
      <div className="features">
        <div className="card"><h3>Invoices</h3><p>3 paid · 1 overdue (sample)</p></div>
        <div className="card"><h3>Clients</h3><p>Okafor Studio, Lopez Design (sample)</p></div>
      </div>
      <p style={{ marginTop: 24 }}>Ready to send your own? <a href="/signup">Create your free account</a></p>
    </main>
  );
}
