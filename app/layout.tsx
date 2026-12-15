import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "Ledgerly: invoices for freelancers" };
export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <a className="logo" href="/">Ledgerly</a>
          <nav className="nav">
            <a className="hide-sm" href="/pricing">Pricing</a>
            <a href="/login">Log in</a>
          </nav>
        </header>
        {children}
        <footer className="footer">Ledgerly is a demo product for Mil Futuros. All data is fake.</footer>
      </body>
    </html>
  );
}
