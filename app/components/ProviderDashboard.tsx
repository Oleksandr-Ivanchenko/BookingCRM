"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Service = {
  id: string;
  title: string;
  price: string;
  duration: number;
  homeVisit: boolean;
};

type AvailabilityWindow = {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

type Profile = {
  id: string;
  name: string;
  email: string;
  profession: { id: string; name: string } | null;
  services: Service[];
  availability: AvailabilityWindow[];
};

type Booking = {
  id: string;
  startAt: string;
  endAt: string;
  status: string;
  service: { title: string };
  client: { name: string; email: string };
};

const DAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

export default function ProviderDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [profileRes, bookingsRes] = await Promise.all([
        fetch('/api/profile'),
        fetch('/api/bookings'),
      ]);

      if (profileRes.ok) {
        const data = await profileRes.json();
        setProfile(data.profile);
      }

      if (bookingsRes.ok) {
        const data = await bookingsRes.json();
        setBookings(data.bookings ?? []);
      }

      setLoading(false);
    }
    void loadData();
  }, []);

  if (loading) {
    return <div className="mx-auto max-w-4xl px-6 py-10 text-slate-400">Загрузка...</div>;
  }

  const hasProfile = profile?.profession && profile.services.length > 0;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 text-white">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Кабинет исполнителя</h1>
        <Link
          href="/profile/setup"
          className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400"
        >
          {hasProfile ? 'Редактировать профиль' : 'Настроить профиль'}
        </Link>
      </div>

      {!hasProfile ? (
        <div className="rounded-2xl border border-dashed border-slate-700 p-6 text-slate-400">
          Профиль ещё не настроен. Выберите профессию, добавьте услуги и окна доступности, чтобы клиенты могли к вам записаться.
        </div>
      ) : (
        <>
          <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
            <p className="text-sm uppercase tracking-widest text-sky-400">{profile!.profession!.name}</p>

            <h2 className="mt-4 text-lg font-semibold">Услуги</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {profile!.services.map((s) => (
                <div key={s.id} className="rounded-xl border border-slate-700 bg-slate-950 p-4">
                  <p className="font-medium">{s.title}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    {s.price} грн · {s.duration} мин {s.homeVisit ? '· выезд на дом' : ''}
                  </p>
                </div>
              ))}
            </div>

            <h2 className="mt-6 text-lg font-semibold">Окна доступности</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile!.availability.map((w) => (
                <span key={w.id} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-300">
                  {DAYS[w.dayOfWeek]}: {w.startTime}–{w.endTime}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
            <h2 className="text-lg font-semibold">Записи к вам</h2>
            <div className="mt-4 space-y-3">
              {bookings.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 p-4 text-sm text-slate-400">Пока нет записей.</p>
              ) : (
                bookings.map((b) => (
                  <div key={b.id} className="rounded-xl border border-slate-700 bg-slate-950 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{b.service.title}</p>
                      <span className="text-xs uppercase tracking-widest text-sky-400">{b.status}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">{b.client.name} · {b.client.email}</p>
                    <p className="mt-1 text-sm text-slate-300">
                      {new Date(b.startAt).toLocaleString()} — {new Date(b.endAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
