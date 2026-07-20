"use client";

import { useEffect, useState } from 'react';

type UserPayload = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type Booking = {
  id: string;
  guestName: string;
  guestEmail: string;
  startAt: string;
  endAt: string;
  owner: { id: string; name: string; email: string };
};

export default function BookingDashboard() {
  const [user, setUser] = useState<UserPayload | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadData() {
    const meResponse = await fetch('/api/auth/me');
    const meData = await meResponse.json();
    if (meResponse.ok) {
      setUser(meData.user);
    }

    const bookingsResponse = await fetch('/api/bookings');
    if (bookingsResponse.ok) {
      const bookingsData = await bookingsResponse.json();
      setBookings(bookingsData.bookings ?? []);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
  async function checkDb() {
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      console.log('✅ База данных работает! Количество броней:', data.bookings?.length);
    } catch (error) {
      console.error('❌ Ошибка подключения к БД:', error);
    }
    }

    checkDb();
    }, []);

  async function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsSubmitting(true);

    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestName, guestEmail, startAt, endAt }),
    });

    const data = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setMessage(data.error ?? 'Failed to create booking.');
      return;
    }

    setMessage(`Booking created for ${data.booking.guestName}.`);
    setGuestName('');
    setGuestEmail('');
    setStartAt('');
    setEndAt('');
    await loadData();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        <header className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-400">Booking CRM</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold">Hello, {user?.name ?? 'there'}</h1>
              <p className="mt-2 text-sm text-slate-300">Create bookings and keep the calendar protected from overlaps.</p>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300">
              <p><span className="font-semibold text-slate-100">Role</span>: {user?.role ?? 'USER'}</p>
              <p><span className="font-semibold text-slate-100">Email</span>: {user?.email ?? '—'}</p>
            </div>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <form onSubmit={submitBooking} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl">
            <h2 className="text-xl font-semibold">New booking</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="text-sm text-slate-300">
                <span className="mb-2 block">Guest name</span>
                <input value={guestName} onChange={(event) => setGuestName(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100" required />
              </label>
              <label className="text-sm text-slate-300">
                <span className="mb-2 block">Guest email</span>
                <input type="email" value={guestEmail} onChange={(event) => setGuestEmail(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100" required />
              </label>
              <label className="text-sm text-slate-300">
                <span className="mb-2 block">Start</span>
                <input
                    type="datetime-local"
                    value={startAt}
                    onChange={(event) => setStartAt(event.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:bg-slate-800"
                    required
                />
               </label>
              <label className="text-sm text-slate-300">
                <span className="mb-2 block">End</span>
                <input
                    type="datetime-local"
                    value={endAt}
                    onChange={(event) => setEndAt(event.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 focus:bg-slate-800"
                    required
                />
              </label>
            </div>
            {message && <p className="mt-4 rounded-xl border border-slate-700 bg-slate-950/80 p-3 text-sm text-slate-300">{message}</p>}
            <button type="submit" disabled={isSubmitting} className="mt-6 w-full rounded-xl bg-sky-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-sky-400 disabled:opacity-60">
              {isSubmitting ? 'Creating booking...' : 'Create booking'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl">
            <h2 className="text-xl font-semibold">Your bookings</h2>
            <div className="mt-6 space-y-3">
              {bookings.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 p-4 text-sm text-slate-400">No bookings yet.</p>
              ) : bookings.map((booking) => (
                <div key={booking.id} className="rounded-xl border border-slate-700 bg-slate-950/80 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-slate-100">{booking.guestName}</p>
                    <p className="text-xs uppercase tracking-[0.25em] text-sky-400">Booked</p>
                  </div>
                  <p className="mt-2 text-sm text-slate-400">{booking.guestEmail}</p>
                  <p className="mt-2 text-sm text-slate-300">{new Date(booking.startAt).toLocaleString()} — {new Date(booking.endAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
