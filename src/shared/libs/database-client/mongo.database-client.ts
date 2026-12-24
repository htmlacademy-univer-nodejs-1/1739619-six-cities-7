import * as Mongoose from 'mongoose';
import { inject, injectable } from 'inversify';
import { setTimeout } from 'node:timers/promises';
import { DatabaseClient } from './database-client.interface.js';
import { Component } from '../../types/index.js';
import { Logger } from '../logger/index.js';

const RetrySettings = {
  Count: 5,
  Timeout: 1000,
} as const;

@injectable()
export class MongoDatabaseClient implements DatabaseClient {
  private mongoose: typeof Mongoose;
  private isConnected: boolean;

  constructor(
    @inject(Component.Logger) private readonly logger: Logger
  ) {
    this.isConnected = false;
  }

  public hasConnection() {
    return this.isConnected;
  }

  public async connect(uri: string): Promise<void> {
    if (this.hasConnection()) {
      throw new Error('MongoDB client already connected');
    }

    this.logger.logInfo('Trying to connect to MongoDB');

    let attempt = 0;
    while (attempt < RetrySettings.Count) {
      try {
        this.mongoose = await Mongoose.connect(uri);
        this.isConnected = true;
        this.logger.logInfo('Database connection established.');
        return;
      } catch (err) {
        attempt++;
        this.logger.logError(`Failed to connect to the database. Attempt ${attempt}`, err as Error);
        if (attempt < RetrySettings.Count) {
          await setTimeout(RetrySettings.Timeout);
        }
      }
    }

    throw new Error(`Unable to establish database connection after ${RetrySettings.Count}`);
  }

  public async disconnect(): Promise<void> {
    if (!this.hasConnection()) {
      throw new Error('Not connected to the database');
    }

    await this.mongoose.disconnect?.();
    this.isConnected = false;
    this.logger.logInfo('Database connection closed.');
  }
}
