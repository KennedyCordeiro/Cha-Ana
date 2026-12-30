import mongoose, { Mongoose } from "mongoose";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

/**
 * Estabelece e reutiliza uma conexão singleton com o MongoDB
 * para evitar múltiplas conexões em ambientes Serverless (Vercel).
 */
export async function connectToDatabase(): Promise<Mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const rawUri = process.env.MONGODB_URI;
  const mongoUri = rawUri ? rawUri.trim().replace(/^["']|["']$/g, "") : "";

  if (!mongoUri) {
    throw new Error(
      "A variável de ambiente MONGODB_URI não está definida. Configure-a no arquivo .env.local ou nas variáveis da Vercel."
    );
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
