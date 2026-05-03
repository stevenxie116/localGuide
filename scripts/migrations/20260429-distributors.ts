import mongoose from 'mongoose';

const collectionName = 'distributors';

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
      { key: { distributorId: 1 }, name: 'uniq_distributor_id', unique: true },
      { key: { displayName: 1 }, name: 'idx_display_name' },
      { key: { realName: 1 }, name: 'idx_real_name' },
      { key: { phone: 1 }, name: 'idx_phone' },
      { key: { city: 1 }, name: 'idx_city' },
      { key: { disabled: 1 }, name: 'idx_disabled' },
      { key: { cooperationStartedAt: -1 }, name: 'idx_cooperation_started_at_desc' },
      { key: { 'boundUser.userId': 1 }, name: 'idx_bound_user_id' },
      { key: { 'agency.agencyId': 1 }, name: 'idx_agency_id' },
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
      'uniq_distributor_id',
      'idx_display_name',
      'idx_real_name',
      'idx_phone',
      'idx_city',
      'idx_disabled',
      'idx_cooperation_started_at_desc',
      'idx_bound_user_id',
      'idx_agency_id',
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
