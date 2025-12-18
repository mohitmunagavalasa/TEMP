import { Sequelize, QueryTypes } from '@sequelize/core';
import { MsSqlDialect } from '@sequelize/mssql';

let cachedConnection: Sequelize | null = null;

async function initialize(): Promise<Sequelize> {
  console.log('Initializing database connection...');
  
  try {
    const sequelize = new Sequelize({
      dialect: MsSqlDialect,
      server: process.env.DATABASE_SERVER || '',
      database: process.env.DATABASE_NAME || '',
      authentication: {
        type: 'default' as const,
        options: {
          userName: process.env.DATABASE_SERVER_USERNAME || '',
          password: process.env.DATABASE_SERVER_PASSWORD || '',
        }
      },
      encrypt: false,
      trustServerCertificate: true,
      enableArithAbort: true,
      port: 1433,
      logging: (sql: string) => {
        if (process.env.NODE_ENV === 'development') {
          console.log(`src, utils, middleware, data-service, 27, SQL Query: ${sql}`);
        }
      },
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    });
    
    await sequelize.authenticate();
    console.log('Database connection established successfully');
    return sequelize;
    
  } catch (error: any) {
    console.error('Database connection failed:', error.message);
    throw error;
  }
}

async function getConnection(): Promise<Sequelize> {
  if (cachedConnection) {
    return cachedConnection;
  }
  cachedConnection = await initialize();
  return cachedConnection;
}

const DataService = {
  initialize: getConnection,
  client: null as Sequelize | null,
  
  testConnection: async (): Promise<boolean> => {
    try {
      const conn = await getConnection();
      await conn.authenticate();
      console.log('Connection test successful');
      return true;
    } catch (error: any) {
      console.error('Connection test failed:', error.message);
      return false;
    }
  },
  
  executeQuery: async (
    query: string, 
    filter: Record<string, any> = {}, 
    queryType: QueryTypes = QueryTypes.SELECT
  ): Promise<any[]> => {
    try {
      const conn = await getConnection();
      const result = await conn.query(query, {
        type: queryType,
        replacements: filter,
      });
      
      console.log('src, utils, middleware, data-service , 84, Query executed successfully', query, "result:" , result);
      return result;
    } catch (error: any) {
      console.error('Query failed:', error.message);
      throw error;
    }
  }
};

// Initialize client on import
getConnection()
  .then(conn => {
    DataService.client = conn;
  })
  .catch(() => {
    // Connection will be established when needed
  });

export default DataService;