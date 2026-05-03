import mongoose from 'mongoose';

const collectionName = 'agencies';

async function createConnection() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is required');
  const dbName = process.env.MONGO_DB_EVALUATION ?? 'hp_evaluation';
  return mongoose.createConnection(uri, { dbName }).asPromise();
}

export async function up(): Promise<void> {
  const connection = await createConnection();
  try {
    const collection = connection.collection(collectionName);
    await collection.createIndexes([
      { key: { agencyId: 1 }, name: 'uniq_agency_id', unique: true },
      { key: { name: 1 }, name: 'idx_name' },
      { key: { phone: 1 }, name: 'idx_phone' },
      { key: { serviceCity: 1 }, name: 'idx_service_city' },
      { key: { disabled: 1 }, name: 'idx_disabled' },
      { key: { cooperationStartedAt: -1 }, name: 'idx_cooperation_started_at_desc' },
      { key: { 'boundUser.userId': 1 }, name: 'idx_bound_user_id' },
    ]);
  } finally {
    await connection.close();
  }
}

export async function down(): Promise<void> {
  const connection = await createConnection();
  try {
    const collection = connection.collection(collectionName);
    const indexes = await collection.indexes();
    const removable = new Set([
      'uniq_agency_id',
      'idx_name',
      'idx_phone',
      'idx_service_city',
      'idx_disabled',
      'idx_cooperation_started_at_desc',
      'idx_bound_user_id',
    ]);
    await Promise.all(
      indexes
        .filter((item) => item.name && removable.has(item.name))
        .map((item) => collection.dropIndex(item.name as string)),
    );
  } finally {
    await connection.close();
  }
}

if (require.main === module) {
  const command = process.argv[2] ?? 'up';
  const task = command === 'down' ? down() : up();
  task.catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
