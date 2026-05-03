import mongoose from 'mongoose';

const collectionName = 'platform_ledger_records';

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
      { key: { ledgerRecordId: 1 }, name: 'uniq_ledger_record_id', unique: true },
      { key: { role: 1 }, name: 'idx_role' },
      { key: { direction: 1 }, name: 'idx_direction' },
      { key: { orderNo: 1 }, name: 'idx_order_no' },
      { key: { recordedAt: -1 }, name: 'idx_recorded_at_desc' },
      { key: { 'owner.ownerId': 1 }, name: 'idx_owner_id' },
      { key: { 'owner.nickname': 1 }, name: 'idx_owner_nickname' },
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
      'uniq_ledger_record_id',
      'idx_role',
      'idx_direction',
      'idx_order_no',
      'idx_recorded_at_desc',
      'idx_owner_id',
      'idx_owner_nickname',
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
