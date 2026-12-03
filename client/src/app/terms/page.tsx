import Link from 'next/link';

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-orange-600 dark:text-orange-400">ShortEdge Legal</p>
            <h1 className="text-2xl font-black tracking-tight mt-1">Terms of Service</h1>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-orange-600 text-white text-xs font-bold hover:bg-slate-800 dark:hover:bg-orange-500"
          >
            Back to App
          </Link>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">Last updated: December 3, 2026</p>

        <section className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">1. Platform Role</h2>
          <p>
            ShortEdge connects customers with independent hyperlocal service partners, roadside assistance runners,
            and local merchants. Partners are responsible for service quality, licensing, and safety compliance.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-extrabold text-slate-900">2. Emergency &amp; Dispatch Safety</h2>
          <p>
            For life-threatening medical, fire, or crime emergencies, always contact official emergency services (112) first.
            ShortEdge roadside, fuel-runner, and pharmacy dispatches require accurate pickup coordinates and 4-digit OTP verification.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-extrabold text-slate-900">3. Payments, Wallet &amp; Refunds</h2>
          <p>
            Digital payments are processed via authorized payment gateways. Refunds for cancelled or unfulfilled dispatches
            are settled back to your ShortEdge wallet or original payment source according to partner cancellation rules.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-extrabold text-slate-900">4. Acceptable Use</h2>
          <p>
            Users and partners must provide truthful phone numbers, addresses, and KYC records. Fraudulent SOS requests,
            abusive messages, or tampered payment callbacks may result in immediate account suspension.
          </p>
        </section>
      </div>
    </main>
  );
}
