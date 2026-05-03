import mongoose from 'mongoose';

const collectionName = 'ad_banners';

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
      { key: { bannerId: 1 }, name: 'uniq_ad_banner_id', unique: true },
      { key: { title: 1 }, name: 'idx_title' },
      { key: { visible: 1 }, name: 'idx_visible' },
      { key: { adType: 1 }, name: 'idx_ad_type' },
      { key: { 'category.categoryId': 1 }, name: 'idx_category_id' },
      { key: { 'category.categoryName': 1 }, name: 'idx_category_name' },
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
      'uniq_ad_banner_id',
      'idx_title',
      'idx_visible',
      'idx_ad_type',
      'idx_category_id',
      'idx_category_name',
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
