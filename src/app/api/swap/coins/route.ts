import { NextResponse } from 'next/server';
import { fetchCoins } from '@/lib/sideshift-client';

export async function GET() {
  try {
    const coins = await fetchCoins();
    return NextResponse.json(coins, {
      headers: {
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
      },
    });
  } catch (error: any) {
    console.error('API Error /coins:', error);
    return NextResponse.json(
      { error: error?.message || 'Falha ao buscar moedas' },
      { status: 500 }
    );
  }
}
