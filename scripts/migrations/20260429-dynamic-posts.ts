import mongoose from 'mongoose';

const collectionName = 'dynamic_posts';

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
      { key: { postId: 1 }, name: 'uniq_post_id', unique: true },
      { key: { auditStatus: 1, createdAt: -1 }, name: 'idx_audit_created' },
      { key: { dynamicType: 1, dataType: 1, auditStatus: 1, createdAt: -1 }, name: 'idx_type_data_audit_created' },
      { key: { recommended: 1 }, name: 'idx_recommended' },
      { key: { 'author.nickname': 1 }, name: 'idx_author_nickname' },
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
      'uniq_post_id',
      'idx_audit_created',
      'idx_type_data_audit_created',
      'idx_recommended',
      'idx_author_nickname',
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
