import mongoose from 'mongoose';

const collectionName = 'escort_ledger_records';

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
      { key: { ledgerRecordId: 1 }, name: 'uniq_escort_ledger_record_id', unique: true },
      { key: { 'escort.escortId': 1 }, name: 'idx_escort_id' },
      { key: { 'escort.nickname': 1 }, name: 'idx_escort_nickname' },
      { key: { 'escort.phone': 1 }, name: 'idx_escort_phone' },
      { key: { direction: 1 }, name: 'idx_direction' },
      { key: { changeType: 1 }, name: 'idx_change_type' },
      { key: { sourceOrderNo: 1 }, name: 'idx_source_order_no' },
      { key: { recordedAt: -1 }, name: 'idx_recorded_at_desc' },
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
      'uniq_escort_ledger_record_id',
      'idx_escort_id',
      'idx_escort_nickname',
      'idx_escort_phone',
      'idx_direction',
      'idx_change_type',
      'idx_source_order_no',
      'idx_recorded_at_desc',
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
