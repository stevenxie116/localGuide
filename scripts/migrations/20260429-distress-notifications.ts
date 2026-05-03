import mongoose from 'mongoose';

const collectionName = 'distress_notifications';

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
      { key: { notificationId: 1 }, name: 'uniq_distress_notification_id', unique: true },
      { key: { readStatus: 1 }, name: 'idx_read_status' },
      { key: { pushedAt: -1 }, name: 'idx_pushed_at_desc' },
      { key: { 'escort.escortId': 1 }, name: 'idx_escort_id' },
      { key: { 'escort.nickname': 1 }, name: 'idx_escort_nickname' },
      { key: { 'escort.realName': 1 }, name: 'idx_escort_real_name' },
      { key: { 'escort.phone': 1 }, name: 'idx_escort_phone' },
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
      'uniq_distress_notification_id',
      'idx_read_status',
      'idx_pushed_at_desc',
      'idx_escort_id',
      'idx_escort_nickname',
      'idx_escort_real_name',
      'idx_escort_phone',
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
