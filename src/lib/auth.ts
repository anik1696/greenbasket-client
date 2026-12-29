import { betterAuth } from 'better-auth';
import { MongoClient } from 'mongodb';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';

const mongoUri = process.env.MONGODB_URI || '';
const dbName = process.env.DB_NAME || 'greenbasket';

let cachedClient: MongoClient | null = null;

function getMongoDb() {
  if (!mongoUri) return null;
  if (!cachedClient) {
    cachedClient = new MongoClient(mongoUri);
  }
  return cachedClient.db(dbName);
}

const db = getMongoDb();

export const auth = db
  ? betterAuth({
      database: mongodbAdapter(db),
      secret: process.env.BETTER_AUTH_SECRET || 'greenbasket-better-auth-dev-secret-change-me',
      baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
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
      user: {
        additionalFields: {
          role: {
            type: 'string',
            required: false,
            defaultValue: 'customer',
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
    })
  : null;
