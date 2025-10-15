import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const wallet = searchParams.get('wallet');

  if (!wallet) {
    return NextResponse.json({ error: 'Wallet address required' }, { status: 400 });
  }

  try {
    const response = await fetch(`https://monadclip.fun/api/check-wallet?wallet=${wallet}`);
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch username' }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Username API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
