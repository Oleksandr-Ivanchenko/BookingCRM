"use client";

import { useEffect, useState } from 'react';

type Service = {
  id: string;
  title: string;
  price: string;
  duration: number;
  homeVisit: boolean;
};

type Provider = {
  id: string;
  name: string;
  profession: { name: string } | null;
  services: Service[];
};

type Slot = { startAt: string; endAt: string };

export default function BookingFlow() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    fetch('/api/providers')
      .then((r) => r.json())
      .then((d) => setProviders(d.providers ?? []));
  }, []);

  useEffect(() => {
    if (step !== 3 || !selectedService) return;
    setLoadingSlots(true);
    fetch(`/api/availability?serviceId=${selectedService.id}&date=${date}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []))
      .finally(() => setLoadingSlots(false));
  }, [step, selectedService, date]);

  async function bookSlot(slot: Slot) {
    if (!selectedService) return;
    setIsBooking(true);
    setMessage(null);

    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId: selectedService.id, startAt: slot.startAt }),
    });

    setIsBooking(false);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data.error ?? 'Не удалось записаться.');
      return;
    }

    setMessage('Вы успешно записаны!');
    setSlots((prev) => prev.filter((s) => s.startAt !== slot.startAt));
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 text-white">
      <div className="mb-6 flex gap-2 text-sm">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className={`flex-1 rounded-full py-2 text-center ${
              step === n ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}
          >
            Шаг {n}
          </div>
        ))}
      </div>

      {step === 1 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="text-xl font-semibold">Выберите мастера</h2>
          <div className="mt-4 space-y-3">
            {providers.length === 0 ? (
              <p className="text-sm text-slate-400">Пока нет доступных мастеров.</p>
            ) : (
              providers.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedProvider(p);
                    setStep(2);
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-left transition hover:border-sky-500"
                >
                  <p className="font-medium">{p.name}</p>
                  <p className="text-sm text-slate-400">{p.profession?.name} · {p.services.length} услуг</p>
                </button>
              ))
            )}
          </div>
        </section>
      )}

      {step === 2 && selectedProvider && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="text-xl font-semibold">Услуги мастера {selectedProvider.name}</h2>
          <div className="mt-4 space-y-3">
            {selectedProvider.services.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedService(s);
                  setStep(3);
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-left transition hover:border-sky-500"
              >
                <p className="font-medium">{s.title}</p>
                <p className="text-sm text-slate-400">
                  {s.price} грн · {s.duration} мин {s.homeVisit ? '· выезд на дом' : ''}
                </p>
              </button>
            ))}
          </div>
          <button onClick={() => setStep(1)} className="mt-6 rounded-xl border border-slate-700 px-4 py-2 text-sm">
            Назад
          </button>
        </section>
      )}

      {step === 3 && selectedService && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="text-xl font-semibold">Выберите свободное время</h2>
          <p className="mt-1 text-sm text-slate-400">{selectedService.title}</p>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-4 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
          />

          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {loadingSlots ? (
              <p className="col-span-full text-sm text-slate-400">Загрузка...</p>
            ) : slots.length === 0 ? (
              <p className="col-span-full text-sm text-slate-400">Нет свободных слотов на эту дату.</p>
            ) : (
              slots.map((slot) => (
                <button
                  key={slot.startAt}
                  disabled={isBooking}
                  onClick={() => bookSlot(slot)}
                  className="rounded-lg border border-slate-700 bg-slate-950 py-2 text-sm transition hover:border-sky-500 disabled:opacity-50"
                >
                  {new Date(slot.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </button>
              ))
            )}
          </div>

          {message && <p className="mt-4 rounded-xl border border-slate-700 bg-slate-950/80 p-3 text-sm">{message}</p>}

          <button onClick={() => setStep(2)} className="mt-6 rounded-xl border border-slate-700 px-4 py-2 text-sm">
            Назад
          </button>
        </section>
      )}
    </div>
  );
}
