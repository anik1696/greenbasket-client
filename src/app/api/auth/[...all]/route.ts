import { toNextJsHandler } from 'better-auth/next-js';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

const unavailable = async () =>
  NextResponse.json(
    {
      message:
        'Social auth requires MONGODB_URI and Google OAuth credentials in .env.local.',
    },
    { status: 503 }
  );

export const GET = auth ? toNextJsHandler(auth).GET : unavailable;
export const POST = auth ? toNextJsHandler(auth).POST : unavailable;
