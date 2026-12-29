import { toNextJsHandler } from 'better-auth/next-js';
import { NextResponse } from 'next/server';
import { auth, ensureAuthDbConnected } from '@/lib/auth';

const unavailable = async (req: Request) => {
  const url = new URL(req.url);
  if (req.method === 'GET' && url.pathname.endsWith('/get-session')) {
    return NextResponse.json({ session: null, user: null }, { status: 200 });
  }
  return NextResponse.json(
    {
      message:
        'Social auth requires MONGODB_URI and Google OAuth credentials in .env.local.',
    },
    { status: 503 }
  );
};

const handlers = auth ? toNextJsHandler(auth) : null;

export async function GET(req: Request) {
  if (!handlers) return unavailable(req);
  try {
    await ensureAuthDbConnected();
  } catch (err) {
    console.error('[auth GET] DB connection warning:', (err as Error)?.message);
  }
  return handlers.GET(req);
}

export async function POST(req: Request) {
  if (!handlers) return unavailable(req);
  try {
    await ensureAuthDbConnected();
  } catch (err) {
    console.error('[auth POST] DB connection warning:', (err as Error)?.message);
  }
  return handlers.POST(req);
}
