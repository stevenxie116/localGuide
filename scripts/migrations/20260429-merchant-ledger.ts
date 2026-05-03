import mongoose from 'mongoose';

const collectionName = 'merchant_ledger_records';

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
      { key: { ledgerRecordId: 1 }, name: 'uniq_merchant_ledger_record_id', unique: true },
      { key: { 'merchant.merchantId': 1 }, name: 'idx_merchant_id' },
      { key: { 'merchant.shopName': 1 }, name: 'idx_merchant_shop_name' },
      { key: { 'merchant.phone': 1 }, name: 'idx_merchant_phone' },
      { key: { paymentMethod: 1 }, name: 'idx_payment_method' },
      { key: { direction: 1 }, name: 'idx_direction' },
      { key: { sceneType: 1 }, name: 'idx_scene_type' },
      { key: { createdAt: -1 }, name: 'idx_created_at_desc' },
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
      'uniq_merchant_ledger_record_id',
      'idx_merchant_id',
      'idx_merchant_shop_name',
      'idx_merchant_phone',
      'idx_payment_method',
      'idx_direction',
      'idx_scene_type',
      'idx_created_at_desc',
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
