import { NextRequest, NextResponse } from 'next/server';
import { createFixedShift } from '@/lib/sideshift-client';
import { parseSideShiftError } from '@/lib/validator';
import type { CreateFixedShiftRequest } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body: CreateFixedShiftRequest = await req.json();

    if (!body.quoteId || !body.settleAddress) {
      return NextResponse.json(
        { error: 'quoteId e settleAddress são obrigatórios.' },
        { status: 400 }
      );
    }

    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const userIp = forwarded ? forwarded.split(',')[0].trim() : (realIp || undefined);

    const shift = await createFixedShift(body, userIp);
    return NextResponse.json(shift);
  } catch (error: any) {
    console.error('API Error /fixed:', error);
    const friendlyError = parseSideShiftError(error?.message || error);
    return NextResponse.json(
      { error: friendlyError },
      { status: 400 }
    );
  }
}
