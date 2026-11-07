import { NextResponse } from 'next/server';
import { fetchRecentShifts } from '@/lib/sideshift-client';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const shifts = await fetchRecentShifts();
    return NextResponse.json(shifts, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error: any) {
    console.error('API Error /recent:', error);
    return NextResponse.json([], { status: 200 });
  }
}
