import mongoose from 'mongoose';

const collectionName = 'itinerary_records';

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
      { key: { itineraryRecordId: 1 }, name: 'uniq_itinerary_record_id', unique: true },
      { key: { orderId: 1 }, name: 'idx_order_id' },
      { key: { orderNo: 1 }, name: 'idx_order_no' },
      { key: { acceptedAt: -1 }, name: 'idx_accepted_at_desc' },
      { key: { 'escort.nickname': 1 }, name: 'idx_escort_nickname' },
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
      'uniq_itinerary_record_id',
      'idx_order_id',
      'idx_order_no',
      'idx_accepted_at_desc',
      'idx_escort_nickname',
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
