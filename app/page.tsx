export default function Home() {
  return (
    <main className="container">
      <section className="hero">
        <h1>Invoices that get you paid faster.</h1>
        <p>Ledgerly helps freelancers send branded invoices, track time and reconcile payments automatically. Free for your first 10 invoices.</p>
        <a className="btn" href="/signup">Start free</a>
      </section>
      <section className="features">
        <div className="card"><h3>Send in a minute</h3><p>Pick a client, add line items, send. Ledgerly remembers the rest.</p></div>
        <div className="card"><h3>Automatic reminders</h3><p>Polite nudges go out when an invoice is overdue, so you don&apos;t have to.</p></div>
        <div className="card"><h3>Know what&apos;s coming</h3><p>See paid, pending and overdue at a glance, in any currency.</p></div>
      </section>
    </main>
  );
}
