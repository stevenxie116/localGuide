import mongoose from 'mongoose';

const collectionName = 'withdrawal_accounts';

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
      { key: { withdrawalAccountId: 1 }, name: 'uniq_withdrawal_account_id', unique: true },
      { key: { role: 1 }, name: 'idx_role' },
      { key: { accountType: 1 }, name: 'idx_account_type' },
      { key: { accountNo: 1 }, name: 'idx_account_no' },
      { key: { phone: 1 }, name: 'idx_phone' },
      { key: { 'owner.ownerId': 1 }, name: 'idx_owner_id' },
      { key: { updatedAt: -1 }, name: 'idx_updated_at_desc' },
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
      'uniq_withdrawal_account_id',
      'idx_role',
      'idx_account_type',
      'idx_account_no',
      'idx_phone',
      'idx_owner_id',
      'idx_updated_at_desc',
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
