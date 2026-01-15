import { type Db, MongoClient } from 'mongodb';
import { config } from '../../config/index.js';
import { logger } from '../../logger/index.js';

export class MongoDatabase {
  private client: MongoClient | null = null;
  private db: Db | null = null;

  async connect(uriOverride?: string): Promise<Db> {
    const uri = uriOverride || config.db.mongo.uri;

    this.client = new MongoClient(uri);
    await this.client.connect();
    this.db = this.client.db(config.db.mongo.name);

    logger.info(`Connected to MongoDB at ${uri}`);

    // Create indexes
    await this.createIndexes();

    return this.db;
  }

  async disconnect() {
    if (this.client) {
      await this.client.close();
      logger.info('Disconnected from MongoDB');
    }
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
