import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const bookings = await prisma.booking.findMany({
    where: { ownerId: user.id },
    orderBy: { startAt: 'asc' },
    include: {
      owner: { select: { id: true, name: true, email: true } },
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
  const guestName = String(body?.guestName ?? '').trim();
  const guestEmail = String(body?.guestEmail ?? '').trim().toLowerCase();
  const startAt = new Date(body?.startAt);
  const endAt = new Date(body?.endAt);

  if (!guestName || !guestEmail || Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
    return NextResponse.json({ error: 'Guest details and valid dates are required.' }, { status: 400 });
  }

  if (endAt <= startAt) {
    return NextResponse.json({ error: 'End time must be after start time.' }, { status: 400 });
  }

  const overlapping = await prisma.booking.findFirst({
    where: {
      ownerId: user.id,
      OR: [
        {
          startAt: { lt: endAt },
          endAt: { gt: startAt },
        },
      ],
    },
  });

  if (overlapping) {
    return NextResponse.json({ error: 'Time slot is already booked.' }, { status: 409 });
  }

  const booking = await prisma.booking.create({
    data: {
      guestName,
      guestEmail,
      startAt,
      endAt,
      ownerId: user.id,
    },
    include: {
      owner: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json({ booking });
}
