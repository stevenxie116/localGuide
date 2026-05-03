import mongoose from 'mongoose';

const collectionName = 'task_bids';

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
      { key: { bidId: 1 }, name: 'uniq_bid_id', unique: true },
      { key: { 'task.taskId': 1 }, name: 'idx_task_id' },
      { key: { 'escort.nickname': 1 }, name: 'idx_escort_nickname' },
      { key: { 'publisher.nickname': 1 }, name: 'idx_publisher_nickname' },
      { key: { auditStatus: 1 }, name: 'idx_audit_status' },
      { key: { bidAt: -1 }, name: 'idx_bid_at_desc' },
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
      'uniq_bid_id',
      'idx_task_id',
      'idx_escort_nickname',
      'idx_publisher_nickname',
      'idx_audit_status',
      'idx_bid_at_desc',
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
