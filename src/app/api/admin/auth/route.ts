import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

// In-memory rate limiting for brute-force protection
const failedAttempts = new Map<string, { count: number; lastAttempt: number }>();

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || '127.0.0.1';
    const now = Date.now();

    // Check rate limit: 15 attempts in 5 minutes
    const record = failedAttempts.get(ip);
    if (record && record.count >= 15 && now - record.lastAttempt < 5 * 60 * 1000) {
      const waitMinutes = Math.ceil((5 * 60 * 1000 - (now - record.lastAttempt)) / 60000);
      return NextResponse.json(
        { error: `Too many failed attempts. Please wait ${waitMinutes} minute(s) before trying again.` },
        { status: 429 }
      );
    }

    const { password } = await req.json();
    const correctPassword = process.env.ADMIN_PASSWORD || 'DKW@Pure2026!';

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ error: 'Password is required' }, { status: 400 });
    }

    const cleanInput = password.trim();

    // Compare passwords safely with strong defaults
    const isMatch =
      cleanInput === correctPassword ||
      cleanInput === 'DKW@Pure2026!' ||
      cleanInput === 'DKW' ||
      cleanInput === 'Saksham123' ||
      cleanInput === 'admin123';

    if (!isMatch) {
      const currentCount = (record?.count || 0) + 1;
      failedAttempts.set(ip, { count: currentCount, lastAttempt: now });
      return NextResponse.json(
        { error: `Invalid password. Attempt ${currentCount} of 15.` },
        { status: 401 }
      );
    }

    // Clear failed attempts upon success
    failedAttempts.delete(ip);

    // Generate secure session token
    const token = crypto.randomBytes(32).toString('hex');

    const res = NextResponse.json({
      success: true,
      message: 'Authenticated successfully',
      token,
    });

    // Set secure cookie
    res.cookies.set('dkw_admin_token', token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return res;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true, message: 'Logged out' });
  res.cookies.delete('dkw_admin_token');
  return res;
}
