"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from './components/Header';

type UserPayload = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function Home() {
  const [user, setUser] = useState<UserPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
      setLoading(false);
    }
    void loadUser();
  }, []);

  return (
    <>
      <Header />
      <div className="mx-auto max-w-4xl px-6 py-16 text-white">
        {loading ? null : user ? (
          <>
            <h1 className="text-3xl font-semibold">С возвращением, {user.name}</h1>
            <p className="mt-2 text-slate-400">Выберите, куда хотите перейти.</p>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <Link
                href="/dashboard/provider"
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 transition hover:border-sky-500"
              >
                <h2 className="text-xl font-semibold">Кабинет исполнителя</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Настройте профессию, услуги и окна доступности. Смотрите записи клиентов.
                </p>
              </Link>

              <Link
                href="/book"
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 transition hover:border-sky-500"
              >
                <h2 className="text-xl font-semibold">Записаться к мастеру</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Выберите мастера, услугу и свободное время для записи.
                </p>
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-semibold">Booking CRM</h1>
            <p className="mt-2 text-slate-400">Войдите или зарегистрируйтесь, чтобы продолжить.</p>
          </>
        )}
      </div>
    </>
  );
}
