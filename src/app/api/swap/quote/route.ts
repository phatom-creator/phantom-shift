import { NextRequest, NextResponse } from 'next/server';
import { createQuote } from '@/lib/sideshift-client';
import { parseSideShiftError } from '@/lib/validator';
import type { QuoteRequest } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body: QuoteRequest = await req.json();

    if (!body.depositCoin || !body.depositNetwork || !body.settleCoin || !body.settleNetwork) {
      return NextResponse.json(
        { error: 'Campos depositCoin, depositNetwork, settleCoin e settleNetwork são obrigatórios.' },
        { status: 400 }
      );
    }

    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const userIp = forwarded ? forwarded.split(',')[0].trim() : (realIp || undefined);

    const quote = await createQuote(body, userIp);
    return NextResponse.json(quote);
  } catch (error: any) {
    console.error('API Error /quote:', error);
    const friendlyError = parseSideShiftError(error?.message || error);
    return NextResponse.json(
      { error: friendlyError },
      { status: 400 }
    );
  }
}
