import { NextRequest, NextResponse } from 'next/server';
import { fetchShiftDetails } from '@/lib/sideshift-client';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'ID do shift não informado.' }, { status: 400 });
    }

    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const userIp = forwarded ? forwarded.split(',')[0].trim() : (realIp || undefined);

    const details = await fetchShiftDetails(id, userIp);
    if (!details) {
      return NextResponse.json({ error: 'Shift não encontrado.' }, { status: 404 });
    }

    return NextResponse.json(details);
  } catch (error: any) {
    console.error('API Error /shift/[id]:', error);
    return NextResponse.json(
      { error: error?.message || 'Erro ao consultar detalhes do shift.' },
      { status: 500 }
    );
  }
}
