import { NextRequest, NextResponse } from 'next/server';
import { createQuote } from '@/lib/sideshift-client';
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
    const userIp = forwarded ? forwarded.split(',')[0].trim() : undefined;

    const quote = await createQuote(body, userIp);
    return NextResponse.json(quote);
  } catch (error: any) {
    console.error('API Error /quote:', error);
    return NextResponse.json(
      { error: error?.message || 'Falha ao gerar cotação com a rede SideShift.' },
      { status: 500 }
    );
  }
}
