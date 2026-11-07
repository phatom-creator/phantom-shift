import { NextRequest, NextResponse } from 'next/server';
import { createVariableShift } from '@/lib/sideshift-client';
import { parseSideShiftError } from '@/lib/validator';
import type { CreateVariableShiftRequest } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body: CreateVariableShiftRequest = await req.json();

    if (!body.depositCoin || !body.depositNetwork || !body.settleCoin || !body.settleNetwork || !body.settleAddress) {
      return NextResponse.json(
        { error: 'Campos de moedas, redes e settleAddress são obrigatórios.' },
        { status: 400 }
      );
    }

    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const userIp = forwarded ? forwarded.split(',')[0].trim() : (realIp || undefined);

    const shift = await createVariableShift(body, userIp);
    return NextResponse.json(shift);
  } catch (error: any) {
    console.error('API Error /variable:', error);
    const friendlyError = parseSideShiftError(error?.message || error);
    return NextResponse.json(
      { error: friendlyError },
      { status: 400 }
    );
  }
}
