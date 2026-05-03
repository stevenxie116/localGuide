import mongoose from 'mongoose';

const collectionName = 'refund_records';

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
      { key: { refundRecordId: 1 }, name: 'uniq_refund_record_id', unique: true },
      { key: { refundNo: 1 }, name: 'idx_refund_no' },
      { key: { sourceOrderNo: 1 }, name: 'idx_source_order_no' },
      { key: { refundStatus: 1 }, name: 'idx_refund_status' },
      { key: { orderType: 1 }, name: 'idx_order_type' },
      { key: { recordedAt: -1 }, name: 'idx_recorded_at_desc' },
      { key: { 'user.userId': 1 }, name: 'idx_user_id' },
      { key: { 'user.nickname': 1 }, name: 'idx_user_nickname' },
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
      'uniq_refund_record_id',
      'idx_refund_no',
      'idx_source_order_no',
      'idx_refund_status',
      'idx_order_type',
      'idx_recorded_at_desc',
      'idx_user_id',
      'idx_user_nickname',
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
