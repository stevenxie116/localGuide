import mongoose from 'mongoose';

const collectionName = 'browsing_records';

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
      { key: { browseRecordId: 1 }, name: 'uniq_browse_record_id', unique: true },
      { key: { 'user.userId': 1 }, name: 'idx_user_id' },
      { key: { 'user.nickname': 1 }, name: 'idx_user_nickname' },
      { key: { 'user.phone': 1 }, name: 'idx_user_phone' },
      { key: { 'post.postId': 1 }, name: 'idx_post_id' },
      { key: { latestViewedAt: -1 }, name: 'idx_latest_viewed_at_desc' },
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
      'uniq_browse_record_id',
      'idx_user_id',
      'idx_user_nickname',
      'idx_user_phone',
      'idx_post_id',
      'idx_latest_viewed_at_desc',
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
