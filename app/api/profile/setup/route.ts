import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const professionName = String(body?.profession ?? '').trim();
  const services = Array.isArray(body?.services) ? body.services : [];
  const availability = Array.isArray(body?.availability) ? body.availability : [];

  if (!professionName || services.length === 0 || availability.length === 0) {
    return NextResponse.json(
      { error: 'Profession, at least one service, and at least one availability window are required.' },
      { status: 400 }
    );
  }

  for (const s of services) {
    if (!s.title || typeof s.price !== 'number' || typeof s.duration !== 'number' || s.price <= 0 || s.duration <= 0) {
      return NextResponse.json({ error: 'Invalid service data.' }, { status: 400 });
    }
  }

  for (const w of availability) {
    if (
      typeof w.dayOfWeek !== 'number' || w.dayOfWeek < 0 || w.dayOfWeek > 6 ||
      !w.startTime || !w.endTime
    ) {
      return NextResponse.json({ error: 'Invalid availability window.' }, { status: 400 });
    }
  }

  const result = await prisma.$transaction(async (tx) => {
    const profession = await tx.profession.upsert({
      where: { name: professionName },
      update: {},
      create: { name: professionName },
    });

    await tx.user.update({
      where: { id: user.id },
      data: { professionId: profession.id },
    });

    await tx.service.deleteMany({ where: { ownerId: user.id } });
    await tx.availabilityWindow.deleteMany({ where: { ownerId: user.id } });

    await tx.service.createMany({
      data: services.map((s: { title: string; description?: string; price: number; duration: number; homeVisit?: boolean }) => ({
        title: s.title,
        description: s.description ?? null,
        price: s.price,
        duration: s.duration,
        homeVisit: Boolean(s.homeVisit),
        ownerId: user.id,
      })),
    });

    await tx.availabilityWindow.createMany({
      data: availability.map((w: { dayOfWeek: number; startTime: string; endTime: string }) => ({
        dayOfWeek: w.dayOfWeek,
        startTime: w.startTime,
        endTime: w.endTime,
        ownerId: user.id,
      })),
    });

    return profession;
  });

  return NextResponse.json({ success: true, profession: result });
}
