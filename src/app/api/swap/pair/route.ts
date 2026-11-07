import { NextRequest, NextResponse } from 'next/server';
import { fetchPair } from '@/lib/sideshift-client';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const fromCoin = searchParams.get('fromCoin');
    const fromNetwork = searchParams.get('fromNetwork');
    const toCoin = searchParams.get('toCoin');
    const toNetwork = searchParams.get('toNetwork');

    if (!fromCoin || !fromNetwork || !toCoin || !toNetwork) {
      return NextResponse.json(
        { error: 'Parâmetros fromCoin, fromNetwork, toCoin e toNetwork são obrigatórios.' },
        { status: 400 }
      );
    }

    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const userIp = forwarded ? forwarded.split(',')[0].trim() : (realIp || undefined);

    const pair = await fetchPair(fromCoin, fromNetwork, toCoin, toNetwork, userIp);
    if (!pair) {
      return NextResponse.json(
        { error: 'Par indisponível ou não suportado no momento.' },
        { status: 404 }
      );
    }

    return NextResponse.json(pair);
  } catch (error: any) {
    console.error('API Error /pair:', error);
    return NextResponse.json(
      { error: error?.message || 'Erro ao consultar par' },
      { status: 500 }
    );
  }
}
