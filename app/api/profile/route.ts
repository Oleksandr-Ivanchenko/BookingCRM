import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      profession: { select: { id: true, name: true } },
      services: { orderBy: { createdAt: 'asc' } },
      availability: { orderBy: { dayOfWeek: 'asc' } },
    },
  });

  return NextResponse.json({ profile });
}
