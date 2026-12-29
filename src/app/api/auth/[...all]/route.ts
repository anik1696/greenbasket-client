import { toNextJsHandler } from 'better-auth/next-js';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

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

export const GET = auth ? toNextJsHandler(auth).GET : unavailable;
export const POST = auth ? toNextJsHandler(auth).POST : unavailable;
