import Link from 'next/link';

export default function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold text-slate-100">Booking CRM</Link>
        <nav className="flex gap-4 text-sm text-slate-300">
          <Link href="/" className="transition hover:text-white">Dashboard</Link>
          <Link href="/login" className="transition hover:text-white">Login</Link>
          <Link href="/register" className="transition hover:text-white">Register</Link>
        </nav>
      </div>
    </header>
  );
}