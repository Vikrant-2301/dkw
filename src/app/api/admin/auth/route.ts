import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { ADMIN_COOKIE_NAME, createAdminSessionToken, isAdminRequest } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

// In-memory rate limiting for brute-force protection
const failedAttempts = new Map<string, { count: number; lastAttempt: number }>();

function safeEqual(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

export async function GET(req: NextRequest) {
  return NextResponse.json(
    { authenticated: isAdminRequest(req) },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
    const now = Date.now();

    // Check rate limit: 10 attempts in 10 minutes
    const record = failedAttempts.get(ip);
    if (record && record.count >= 10 && now - record.lastAttempt < 10 * 60 * 1000) {
      const waitMinutes = Math.ceil((10 * 60 * 1000 - (now - record.lastAttempt)) / 60000);
      return NextResponse.json(
        { error: `Too many failed attempts. Please wait ${waitMinutes} minute(s) before trying again.` },
        { status: 429 }
      );
    }

    const { password } = await req.json();
    const correctPassword = process.env.ADMIN_PASSWORD;

    if (!correctPassword) {
      return NextResponse.json(
        { error: 'Admin password is not configured on the server.' },
        { status: 500 }
      );
    }

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ error: 'Password is required' }, { status: 400 });
    }

    const cleanInput = password.trim();
    const isMatch = safeEqual(cleanInput, correctPassword);

    if (!isMatch) {
      const currentCount = (record?.count || 0) + 1;
      failedAttempts.set(ip, { count: currentCount, lastAttempt: now });
      return NextResponse.json(
        { error: `Invalid password. Attempt ${currentCount} of 10.` },
        { status: 401 }
      );
    }

    // Clear failed attempts upon success
    failedAttempts.delete(ip);

    const token = createAdminSessionToken();

    const res = NextResponse.json({
      success: true,
      message: 'Authenticated successfully',
    });

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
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
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
