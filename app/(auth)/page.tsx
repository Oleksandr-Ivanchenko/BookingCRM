
import Link from 'next/link';

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Booking CRM</p>
        <h1 className="mt-3 text-3xl font-semibold">Welcome</h1>
        <p className="mt-3 text-sm text-slate-300">Use the demo flow to register, sign in, and manage bookings with protected routes.</p>
        <div className="mt-8 flex flex-col gap-3">
          <Link href="/login" className="rounded-xl bg-sky-500 px-4 py-3 text-center font-medium text-slate-950 transition hover:bg-sky-400">Login</Link>
          <Link href="/register" className="rounded-xl border border-slate-700 px-4 py-3 text-center font-medium text-slate-100 transition hover:bg-slate-800">Register</Link>
        </div>
      </div>
    </div>
  );
}
