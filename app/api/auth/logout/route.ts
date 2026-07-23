import { NextResponse } from 'next/server';
import { getAuthCookieOptions } from '@/lib/auth';

export async function POST() {
  const response = NextResponse.json({ success: true });

  response.cookies.set({
    ...getAuthCookieOptions(),
    value: '',
    maxAge: 0,
  });

  return response;
}
