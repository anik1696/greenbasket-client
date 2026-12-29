import { betterAuth } from 'better-auth';
import { MongoClient, ObjectId } from 'mongodb';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';

const mongoUri = process.env.MONGODB_URI || '';
const dbName = process.env.DB_NAME || 'greenbasket';

const globalForMongo = globalThis as typeof globalThis & {
  __gbMongoClient?: MongoClient;
};

function getMongoDb() {
  if (!mongoUri) return null;
  if (!globalForMongo.__gbMongoClient) {
    globalForMongo.__gbMongoClient = new MongoClient(mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
    globalForMongo.__gbMongoClient.connect().catch(() => {});
  }
  return globalForMongo.__gbMongoClient.db(dbName);
}

const db = getMongoDb();

const trustedOrigins = Array.from(
  new Set(
    [
      process.env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_API_URL,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : '',
      'https://greenbasket-client-theta.vercel.app',
      'https://greenbasket-server-ykji.onrender.com',
      'https://*.vercel.app',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5000',
    ]
      .filter((v): v is string => Boolean(v))
      .map((v) => v.replace(/\/+$/, ''))
  )
);

const resolvedBaseURL = (
  (process.env.BETTER_AUTH_URL && !process.env.BETTER_AUTH_URL.includes('localhost')
    ? process.env.BETTER_AUTH_URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : process.env.BETTER_AUTH_URL) || 'http://localhost:3000'
).replace(/\/+$/, '');

export const auth = db
  ? betterAuth({
      database: mongodbAdapter(db),
      secret: process.env.BETTER_AUTH_SECRET || 'greenbasket-better-auth-dev-secret-change-me',
      baseURL: resolvedBaseURL,
      trustedOrigins,
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
      },
      socialProviders:
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
          ? {
              google: {
                clientId: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
              },
            }
          : {},
      session: {
        cookieCache: {
          enabled: false,
        },
      },
      user: {
        additionalFields: {
          role: {
            type: 'string',
            required: false,
            defaultValue: 'customer',
            input: true,
          },
          storeId: {
            type: 'string',
            required: false,
          },
          isActive: {
            type: 'boolean',
            required: false,
            defaultValue: true,
          },
        },
      },
      databaseHooks: {
        session: {
          create: {
            before: async (session) => {
              try {
                const rawId = String(session.userId || '');
                const filter =
                  ObjectId.isValid(rawId) && rawId.length === 24
                    ? { $or: [{ _id: new ObjectId(rawId) }, { id: rawId }] }
                    : { $or: [{ id: rawId }, { email: rawId }] };
                const userDoc = await db.collection('user').findOne(filter, {
                  projection: { isActive: 1 },
                });
                if (userDoc && userDoc.isActive === false) {
                  return false;
                }
              } catch {
                // Allow session creation if check encounters unexpected ID type
              }
              return { data: session };
            },
          },
        },
      },
    })
  : null;
