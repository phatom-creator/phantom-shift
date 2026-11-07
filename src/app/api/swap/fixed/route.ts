import { NextRequest, NextResponse } from 'next/server';
import { createFixedShift } from '@/lib/sideshift-client';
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
    const userIp = forwarded ? forwarded.split(',')[0].trim() : undefined;

    const shift = await createFixedShift(body, userIp);
    return NextResponse.json(shift);
  } catch (error: any) {
    console.error('API Error /fixed:', error);
    return NextResponse.json(
      { error: error?.message || 'Erro ao registrar Fixed Shift.' },
      { status: 500 }
    );
  }
}
