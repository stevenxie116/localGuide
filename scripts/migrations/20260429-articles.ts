import mongoose from 'mongoose';

const collectionName = 'articles';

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
      { key: { articleId: 1 }, name: 'uniq_article_id', unique: true },
      { key: { title: 1 }, name: 'idx_title' },
      { key: { categoryName: 1 }, name: 'idx_category_name' },
      { key: { visible: 1 }, name: 'idx_visible' },
      { key: { sort: -1 }, name: 'idx_sort_desc' },
      { key: { publishedAt: -1 }, name: 'idx_published_at_desc' },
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
      'uniq_article_id',
      'idx_title',
      'idx_category_name',
      'idx_visible',
      'idx_sort_desc',
      'idx_published_at_desc',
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
