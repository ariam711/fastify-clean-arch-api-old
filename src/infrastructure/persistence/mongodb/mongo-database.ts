import { type Db, MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';

export class MongoDatabase {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private mongod: MongoMemoryServer | null = null;

  async connect(): Promise<Db> {
    let uri = process.env.MONGO_URI;

    if (!uri && process.env.NODE_ENV !== 'production') {
      console.log('Starting MongoDB In-Memory Server...');
      this.mongod = await MongoMemoryServer.create();
      uri = this.mongod.getUri();
      console.log(`MongoDB In-Memory Server started at ${uri}`);
    }

    if (!uri) {
      throw new Error('MONGO_URI is not defined and not in dev/test mode');
    }

    this.client = new MongoClient(uri);
    await this.client.connect();
    this.db = this.client.db(process.env.MONGO_DB_NAME || 'clean-arch-api');

    // Create indexes
    await this.createIndexes();

    return this.db;
  }

  async disconnect() {
    if (this.client) await this.client.close();
    if (this.mongod) await this.mongod.stop();
  }

  getDb(): Db {
    if (!this.db) throw new Error('Database not connected');
    return this.db;
  }

  private async createIndexes() {
    if (!this.db) return;

    // Project Indexes
    await this.db.collection('projects').createIndex({ slug: 1 }, { unique: true });

    // Label Indexes
    await this.db.collection('labels').createIndex({ name: 1 }, { unique: true });

    // Task Indexes
    await this.db.collection('tasks').createIndex({ projectId: 1 });
    await this.db.collection('tasks').createIndex({ status: 1 });
    // Multikey index for labelIds
    await this.db.collection('tasks').createIndex({ labelIds: 1 });
  }
}
