import { Pool, PoolClient } from 'pg';
import { databaseConfig, validateDatabaseConfig } from '../config/database';
import { logger } from '../../shared/utils/logger';

/**
 * PostgresConnection
 * Manages PostgreSQL connection pool
 * Singleton pattern to ensure only one pool instance
 */
export class PostgresConnection {
  private static instance: PostgresConnection;
  private pool: Pool;
  private isConnected: boolean = false;

  private constructor() {
    // Validate configuration before creating pool
    validateDatabaseConfig();

    this.pool = new Pool(databaseConfig);

    // Event handlers for connection monitoring
    this.pool.on('connect', () => {
      logger.info('New client connected to PostgreSQL');
    });

    this.pool.on('error', (err) => {
      logger.error({ err }, 'Unexpected error on idle PostgreSQL client');
    });

    this.pool.on('remove', () => {
      logger.info('Client removed from PostgreSQL pool');
    });
  }

  /**
   * Gets the singleton instance of PostgresConnection
   */
  public static getInstance(): PostgresConnection {
    if (!PostgresConnection.instance) {
      PostgresConnection.instance = new PostgresConnection();
    }
    return PostgresConnection.instance;
  }

  /**
   * Tests database connection
   * @returns Promise<boolean> indicating connection success
   */
  public async connect(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      const result = await client.query('SELECT NOW()');
      client.release();

      this.isConnected = true;
      logger.info(
        { timestamp: result.rows[0].now },
        'Successfully connected to PostgreSQL database'
      );
      return true;
    } catch (error) {
      this.isConnected = false;
      logger.error({ error }, 'Failed to connect to PostgreSQL database');
      throw error;
    }
  }

  /**
   * Gets a client from the connection pool
   */
  public async getClient(): Promise<PoolClient> {
    if (!this.isConnected) {
      await this.connect();
    }
    return this.pool.connect();
  }

  /**
   * Executes a query using the pool
   */
  public async query(text: string, params?: any[]) {
    if (!this.isConnected) {
      await this.connect();
    }

    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;

      logger.debug(
        {
          query: text,
          duration,
          rows: result.rowCount,
        },
        'Query executed successfully'
      );

      return result;
    } catch (error) {
      const duration = Date.now() - start;
      logger.error(
        {
          error,
          query: text,
          duration,
        },
        'Query execution failed'
      );
      throw error;
    }
  }

  /**
   * Closes all connections in the pool
   */
  public async disconnect(): Promise<void> {
    try {
      await this.pool.end();
      this.isConnected = false;
      logger.info('PostgreSQL connection pool closed');
    } catch (error) {
      logger.error({ error }, 'Error closing PostgreSQL connection pool');
      throw error;
    }
  }

  /**
   * Gets the raw pool instance (use with caution)
   */
  public getPool(): Pool {
    return this.pool;
  }

  /**
   * Checks if database is connected
   */
  public isReady(): boolean {
    return this.isConnected;
  }
}