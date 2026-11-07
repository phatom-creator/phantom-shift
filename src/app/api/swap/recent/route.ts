import { NextResponse } from 'next/server';
import { fetchRecentShifts } from '@/lib/sideshift-client';

export async function GET() {
  try {
    const shifts = await fetchRecentShifts();
    return NextResponse.json(shifts, {
      headers: {
        'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30',
      },
    });
  } catch (error: any) {
    console.error('API Error /recent:', error);
    return NextResponse.json([], { status: 200 });
  }
}
