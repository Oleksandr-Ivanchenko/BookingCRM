import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const serviceId = searchParams.get('serviceId');
  const dateParam = searchParams.get('date');

  if (!serviceId || !dateParam) {
    return NextResponse.json({ error: 'serviceId and date are required.' }, { status: 400 });
  }

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) {
    return NextResponse.json({ error: 'Service not found.' }, { status: 404 });
  }

  const date = new Date(dateParam + 'T00:00:00');
  if (Number.isNaN(date.getTime())) {
    return NextResponse.json({ error: 'Invalid date.' }, { status: 400 });
  }

  const dayOfWeek = date.getDay();

  const windows = await prisma.availabilityWindow.findMany({
    where: { ownerId: service.ownerId, dayOfWeek },
  });

  if (windows.length === 0) {
    return NextResponse.json({ slots: [] });
  }

  const dayStart = new Date(date);
  const dayEnd = new Date(date);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const existingBookings = await prisma.booking.findMany({
    where: {
      ownerId: service.ownerId,
      status: 'CONFIRMED',
      startAt: { gte: dayStart, lt: dayEnd },
    },
    select: { startAt: true, endAt: true },
  });

  const slots: { startAt: string; endAt: string }[] = [];
  const durationMs = service.duration * 60_000;

  for (const w of windows) {
    const [startH, startM] = w.startTime.split(':').map(Number);
    const [endH, endM] = w.endTime.split(':').map(Number);

    const windowStart = new Date(date);
    windowStart.setHours(startH, startM, 0, 0);

    const windowEnd = new Date(date);
    windowEnd.setHours(endH, endM, 0, 0);

    let cursor = new Date(windowStart);

    while (cursor.getTime() + durationMs <= windowEnd.getTime()) {
      const slotStart = new Date(cursor);
      const slotEnd = new Date(cursor.getTime() + durationMs);

      const isPast = slotStart.getTime() < Date.now();

      const overlaps = existingBookings.some(
        (b) => slotStart < b.endAt && slotEnd > b.startAt
      );

      if (!overlaps && !isPast) {
        slots.push({ startAt: slotStart.toISOString(), endAt: slotEnd.toISOString() });
      }

      cursor = new Date(cursor.getTime() + durationMs);
    }
  }

  return NextResponse.json({ slots });
}
