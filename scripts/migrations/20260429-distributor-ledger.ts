import mongoose from 'mongoose';

const collectionName = 'distributor_ledger_records';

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
      { key: { ledgerRecordId: 1 }, name: 'uniq_distributor_ledger_record_id', unique: true },
      { key: { 'distributor.distributorId': 1 }, name: 'idx_distributor_id' },
      { key: { 'distributor.nickname': 1 }, name: 'idx_distributor_nickname' },
      { key: { 'distributor.phone': 1 }, name: 'idx_distributor_phone' },
      { key: { direction: 1 }, name: 'idx_direction' },
      { key: { sourceOrderNo: 1 }, name: 'idx_source_order_no' },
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
      'uniq_distributor_ledger_record_id',
      'idx_distributor_id',
      'idx_distributor_nickname',
      'idx_distributor_phone',
      'idx_direction',
      'idx_source_order_no',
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
