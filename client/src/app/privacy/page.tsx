import Link from 'next/link';

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-orange-600 dark:text-orange-400">ShortEdge Legal</p>
            <h1 className="text-2xl font-black tracking-tight mt-1">Privacy Policy</h1>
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
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">1. Information We Collect</h2>
          <p>
            ShortEdge collects your name, mobile phone number, optional email address, delivery/pickup addresses,
            live GPS coordinates (only when you enable location services for SOS dispatches, deliveries, or partner tracking),
            and KYC/verification photos uploaded by partners or during dispatch audits.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-extrabold text-slate-900">2. How We Use Your Data</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Matching you with nearby emergency runners, service professionals, and local stores.</li>
            <li>Sending OTP verification codes, order updates, and masked in-app chat messages.</li>
            <li>Processing wallet top-ups, escrow payments, and partner payouts through authorized payment gateways.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-extrabold text-slate-900">3. Device Permissions</h2>
          <p>
            Location, camera, microphone, and notification permissions are used strictly for emergency dispatch coordinates,
            delivery/fuel-receipt proof photos, voice search, and live order alerts. You can revoke permissions anytime in device settings.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-extrabold text-slate-900">4. Account &amp; Data Deletion</h2>
          <p>
            You may permanently delete your account and scrub personal identifiers directly inside the app under
            <strong> Account → Delete Account</strong>. Active bookings or orders must be completed or cancelled first.
            Transaction records required for statutory accounting are anonymized upon deletion.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="text-base font-extrabold text-slate-900">5. Contact</h2>
          <p>
            For privacy or data requests, reach out via the in-app support chat or email{' '}
            <span className="font-semibold">support@shortedge.in</span>.
          </p>
        </section>
      </div>
    </main>
  );
}
