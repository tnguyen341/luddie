import { NextRequest, NextResponse } from 'next/server';
import { getEstablished } from '@/lib/db/restaurants';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const zip = searchParams.get('zip');

  if (!zip) {
    return NextResponse.json(
      { error: 'zip parameter is required' },
      { status: 400 }
    );
  }

  const established = await getEstablished(1);

  // TODO: once written, add these two the same way:
  // const mid = await getMid(1);
  // const wildcard = await getWildcard(1);

  const cards = [
    ...established.map((r) => ({ ...r, slotType: 'established' })),
    // ...mid.map((r) => ({ ...r, slotType: 'mid' })),
    // ...wildcard.map((r) => ({ ...r, slotType: 'wildcard' })),
  ];

  return NextResponse.json({ cards });
}