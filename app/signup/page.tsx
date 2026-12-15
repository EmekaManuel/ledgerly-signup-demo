import SignupForm from "@/components/signup/SignupForm";
import styles from "@/components/signup/signup.module.css";

export const metadata = { title: "Create your Ledgerly account" };

export default function SignupPage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Create your account</h1>
      <p className={styles.intro}>
        Join 40,000 freelancers who use Ledgerly to send invoices, track time and get paid faster. Setting up takes a
        couple of minutes. We&apos;ll use these details to personalise your invoices and your dashboard.
      </p>
      <ul className={styles.benefits}>
        <li>Branded invoices with your logo and colours</li>
        <li>Automatic reminders for overdue payments</li>
        <li>Multi-currency payments and reports</li>
        <li>Free for your first 10 invoices, no card needed</li>
      </ul>
      <SignupForm />
    </main>
  );
}
