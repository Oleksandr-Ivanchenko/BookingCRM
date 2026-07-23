"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ServiceDraft = {
  title: string;
  price: string;
  duration: string;
  homeVisit: boolean;
};

type AvailabilityDraft = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

const DAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

export default function ProviderProfileSetup() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [profession, setProfession] = useState("");

  const [services, setServices] = useState<ServiceDraft[]>([]);
  const [draftService, setDraftService] = useState<ServiceDraft>({
    title: "",
    price: "",
    duration: "60",
    homeVisit: false,
  });

  const [windows, setWindows] = useState<AvailabilityDraft[]>([]);
  const [draftWindow, setDraftWindow] = useState<AvailabilityDraft>({
    dayOfWeek: 1,
    startTime: "09:00",
    endTime: "18:00",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function addService() {
    if (!draftService.title || !draftService.price) return;
    setServices((prev) => [...prev, draftService]);
    setDraftService({ title: "", price: "", duration: "60", homeVisit: false });
  }

  function removeService(index: number) {
    setServices((prev) => prev.filter((_, i) => i !== index));
  }

  function addWindow() {
    setWindows((prev) => [...prev, draftWindow]);
  }

  function removeWindow(index: number) {
    setWindows((prev) => prev.filter((_, i) => i !== index));
  }

  async function submitAll() {
    setIsSubmitting(true);
    setMessage(null);

    const response = await fetch("/api/profile/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profession,
        services: services.map((s) => ({
          ...s,
          price: Number(s.price),
          duration: Number(s.duration),
        })),
        availability: windows,
      }),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setMessage(data.error ?? "Не удалось сохранить профиль.");
      return;
    }

    setMessage("Профиль сохранён.");
    router.push("/dashboard/provider");
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10 text-white">
      <div className="mb-6 flex gap-2 text-sm">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className={`flex-1 rounded-full py-2 text-center ${
              step === n ? "bg-sky-500 text-slate-950" : "bg-slate-800 text-slate-400"
            }`}
          >
            Шаг {n}
          </div>
        ))}
      </div>

      {step === 1 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="text-xl font-semibold">Ваша профессия</h2>
          <input
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            placeholder="Например: массажист, мастер маникюра"
            className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
          />
          <button
            disabled={!profession.trim()}
            onClick={() => setStep(2)}
            className="mt-6 w-full rounded-xl bg-sky-500 px-4 py-3 font-medium text-slate-950 disabled:opacity-50"
          >
            Далее
          </button>
        </section>
      )}

      {step === 2 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="text-xl font-semibold">Ваши услуги</h2>

          <div className="mt-4 space-y-3">
            {services.map((s, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="text-sm text-slate-400">
                    {s.price} грн · {s.duration} мин {s.homeVisit ? "· выезд на дом" : ""}
                  </p>
                </div>
                <button onClick={() => removeService(i)} className="text-sm text-red-400">
                  Удалить
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <input
              placeholder="Название услуги"
              value={draftService.title}
              onChange={(e) => setDraftService({ ...draftService, title: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            />
            <input
              placeholder="Цена"
              type="number"
              value={draftService.price}
              onChange={(e) => setDraftService({ ...draftService, price: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            />
            <input
              placeholder="Длительность (мин)"
              type="number"
              value={draftService.duration}
              onChange={(e) => setDraftService({ ...draftService, duration: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            />
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={draftService.homeVisit}
                onChange={(e) => setDraftService({ ...draftService, homeVisit: e.target.checked })}
              />
              Выезд на дом
            </label>
          </div>

          <button onClick={addService} className="mt-4 rounded-xl border border-slate-700 px-4 py-2 text-sm">
            + Добавить услугу
          </button>

          <div className="mt-6 flex gap-3">
            <button onClick={() => setStep(1)} className="flex-1 rounded-xl border border-slate-700 px-4 py-3">
              Назад
            </button>
            <button
              disabled={services.length === 0}
              onClick={() => setStep(3)}
              className="flex-1 rounded-xl bg-sky-500 px-4 py-3 font-medium text-slate-950 disabled:opacity-50"
            >
              Далее
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="text-xl font-semibold">Окна доступности</h2>

          <div className="mt-4 space-y-3">
            {windows.map((w, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
                <p>{DAYS[w.dayOfWeek]}: {w.startTime}–{w.endTime}</p>
                <button onClick={() => removeWindow(i)} className="text-sm text-red-400">
                  Удалить
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <select
              value={draftWindow.dayOfWeek}
              onChange={(e) => setDraftWindow({ ...draftWindow, dayOfWeek: Number(e.target.value) })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            >
              {DAYS.map((d, i) => (
                <option key={i} value={i}>{d}</option>
              ))}
            </select>
            <input
              type="time"
              value={draftWindow.startTime}
              onChange={(e) => setDraftWindow({ ...draftWindow, startTime: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            />
            <input
              type="time"
              value={draftWindow.endTime}
              onChange={(e) => setDraftWindow({ ...draftWindow, endTime: e.target.value })}
              className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
            />
          </div>

          <button onClick={addWindow} className="mt-4 rounded-xl border border-slate-700 px-4 py-2 text-sm">
            + Добавить окно
          </button>

          {message && <p className="mt-4 rounded-xl border border-slate-700 bg-slate-950/80 p-3 text-sm">{message}</p>}

          <div className="mt-6 flex gap-3">
            <button onClick={() => setStep(2)} className="flex-1 rounded-xl border border-slate-700 px-4 py-3">
              Назад
            </button>
            <button
              disabled={windows.length === 0 || isSubmitting}
              onClick={submitAll}
              className="flex-1 rounded-xl bg-sky-500 px-4 py-3 font-medium text-slate-950 disabled:opacity-50"
            >
              {isSubmitting ? "Сохраняем..." : "Сохранить профиль"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
