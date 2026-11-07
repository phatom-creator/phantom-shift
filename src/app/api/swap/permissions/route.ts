import { NextRequest, NextResponse } from 'next/server';
import { checkPermissions } from '@/lib/sideshift-client';

export async function GET(req: NextRequest) {
  try {
    const forwarded = req.headers.get('x-forwarded-for');
    const userIp = forwarded ? forwarded.split(',')[0].trim() : undefined;
    const permissions = await checkPermissions(userIp);
    return NextResponse.json(permissions);
  } catch {
    return NextResponse.json({ createShift: true });
  }
}
