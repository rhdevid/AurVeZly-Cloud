import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    { status: 'ok', service: 'aurvezly-gateway' },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
