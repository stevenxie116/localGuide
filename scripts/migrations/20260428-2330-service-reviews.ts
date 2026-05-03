import mongoose from 'mongoose';

const collectionName = 'service_reviews';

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
      { key: { reviewId: 1 }, name: 'uniq_review_id', unique: true },
      { key: { auditStatus: 1, createdAt: -1 }, name: 'idx_audit_created' },
      {
        key: { reviewType: 1, auditStatus: 1, createdAt: -1 },
        name: 'idx_type_audit_created',
      },
      { key: { 'order.orderNo': 1 }, name: 'idx_order_no' },
      { key: { 'order.orderId': 1 }, name: 'idx_order_id' },
      { key: { 'user.nickname': 1, 'escort.nickname': 1 }, name: 'idx_user_escort_name' },
      { key: { tags: 1 }, name: 'idx_tags' },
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
      'uniq_review_id',
      'idx_audit_created',
      'idx_type_audit_created',
      'idx_order_no',
      'idx_order_id',
      'idx_user_escort_name',
      'idx_tags',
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
