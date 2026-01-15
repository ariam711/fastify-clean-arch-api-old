import path from 'node:path';
import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.test') });
