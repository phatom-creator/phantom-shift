import { NextRequest, NextResponse } from 'next/server';
import { checkPermissions } from '@/lib/sideshift-client';

export async function GET(req: NextRequest) {
  try {
    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const userIp = forwarded ? forwarded.split(',')[0].trim() : (realIp || undefined);
    const permissions = await checkPermissions(userIp);
    return NextResponse.json(permissions);
  } catch {
    return NextResponse.json({ createShift: true });
  }
}
