import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const providers = await prisma.user.findMany({
    where: {
      professionId: { not: null },
      services: { some: {} },
    },
    select: {
      id: true,
      name: true,
      profession: { select: { name: true } },
      services: {
        select: { id: true, title: true, price: true, duration: true, homeVisit: true },
      },
    },
  });

  return NextResponse.json({ providers });
}
