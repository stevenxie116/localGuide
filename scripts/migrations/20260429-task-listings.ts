import mongoose from 'mongoose';

const collectionName = 'task_listings';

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
      { key: { taskId: 1 }, name: 'uniq_task_id', unique: true },
      { key: { taskType: 1, createdAt: -1 }, name: 'idx_task_type_created' },
      { key: { status: 1, createdAt: -1 }, name: 'idx_status_created' },
      { key: { title: 1 }, name: 'idx_title' },
      { key: { 'publisher.nickname': 1 }, name: 'idx_publisher_nickname' },
      { key: { 'publisher.phone': 1 }, name: 'idx_publisher_phone' },
      { key: { appointmentAt: 1 }, name: 'idx_appointment_at' },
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
      'uniq_task_id',
      'idx_task_type_created',
      'idx_status_created',
      'idx_title',
      'idx_publisher_nickname',
      'idx_publisher_phone',
      'idx_appointment_at',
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
