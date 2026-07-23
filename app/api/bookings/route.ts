import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const bookings = await prisma.booking.findMany({
    where: {
      OR: [{ ownerId: user.id }, { clientId: user.id }],
    },
    orderBy: { startAt: 'asc' },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      client: { select: { id: true, name: true, email: true } },
      service: { select: { id: true, title: true, price: true, duration: true } },
    },
  });

  return NextResponse.json({ bookings });
}

export async function POST(request: Request) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const serviceId = String(body?.serviceId ?? '').trim();
  const startAt = new Date(body?.startAt);

  if (!serviceId || Number.isNaN(startAt.getTime())) {
    return NextResponse.json({ error: 'Service and a valid start time are required.' }, { status: 400 });
  }

  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    include: { owner: { select: { id: true, name: true, email: true } } },
  });

  if (!service) {
    return NextResponse.json({ error: 'Service not found.' }, { status: 404 });
  }

  const endAt = new Date(startAt.getTime() + service.duration * 60_000);

  if (endAt <= startAt) {
    return NextResponse.json({ error: 'Invalid time range.' }, { status: 400 });
  }

  const overlapping = await prisma.booking.findFirst({
    where: {
      ownerId: service.ownerId,
      status: 'CONFIRMED',
      startAt: { lt: endAt },
      endAt: { gt: startAt },
    },
  });

  if (overlapping) {
    return NextResponse.json({ error: 'Time slot is already booked.' }, { status: 409 });
  }

  const booking = await prisma.booking.create({
    data: {
      startAt,
      endAt,
      serviceId: service.id,
      ownerId: service.ownerId,
      clientId: user.id,
    },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      client: { select: { id: true, name: true, email: true } },
      service: { select: { id: true, title: true, price: true, duration: true } },
    },
  });

  await prisma.notification.create({
    data: {
      type: 'NEW_BOOKING',
      message: `${user.name} записался на «${service.title}» на ${startAt.toLocaleString('ru-RU')}`,
      userId: service.ownerId,
      bookingId: booking.id,
    },
  });

  return NextResponse.json({ booking });
}
