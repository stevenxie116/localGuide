import { Db, MongoClient } from 'mongodb';

const MONGO_URL = process.env['MONGO_URL'] ?? 'mongodb://localhost:27017';
const DB_NAME = process.env['MONGO_DB_EVALUATION'] ?? 'hp_evaluation';

async function up(): Promise<void> {
  const client = new MongoClient(MONGO_URL);
  try {
    await client.connect();
    const db: Db = client.db(DB_NAME);
    const collection = db.collection('escorts');

    await collection.createIndex({ escortId: 1 }, { unique: true });
    await collection.createIndex({ nickname: 1, phone: 1 });
    await collection.createIndex({ serviceCity: 1, accountStatus: 1, reviewStatus: 1 });
    await collection.createIndex({ agencyId: 1, distributorId: 1 });
    await collection.createIndex({ level: 1 });
    await collection.createIndex({ sort: -1, createdAt: -1 });

    console.log('[migration] escorts collection indexes created');
  } finally {
    await client.close();
  }
}

async function down(): Promise<void> {
  const client = new MongoClient(MONGO_URL);
  try {
    await client.connect();
    const db: Db = client.db(DB_NAME);
    const collection = db.collection('escorts');

    await collection.dropIndex('escortId_1').catch(() => {});
    await collection.dropIndex('nickname_1_phone_1').catch(() => {});
    await collection.dropIndex('serviceCity_1_accountStatus_1_reviewStatus_1').catch(() => {});
    await collection.dropIndex('agencyId_1_distributorId_1').catch(() => {});
    await collection.dropIndex('level_1').catch(() => {});
    await collection.dropIndex('sort_-1_createdAt_-1').catch(() => {});

    console.log('[migration] escorts collection indexes dropped');
  } finally {
    await client.close();
  }
}

const command = process.argv[2];
if (command === 'down') {
  down().catch(console.error);
} else {
  up().catch(console.error);
}
