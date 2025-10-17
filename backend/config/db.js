// Database configuration
const mongoose = require('mongoose');
const { Pool } = require('pg');
const mysql = require('mysql2');
const supabase = require('./supabase');

// Get database type from environment variables
const dbType = process.env.DB_TYPE || 'mongodb';

// MongoDB connection
const connectMongoDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/giphydb');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// PostgreSQL connection
const connectPostgreSQL = async () => {
  try {
    const pool = new Pool({
      connectionString: process.env.POSTGRES_URI || 'postgresql://user:password@localhost:5432/giphydb',
    });
    
    // Test the connection
    await pool.query('SELECT NOW()');
    console.log('PostgreSQL Connected');
    return pool;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// MySQL connection
const connectMySQL = async () => {
  try {
    const connection = mysql.createConnection({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || 'password',
      database: process.env.MYSQL_DATABASE || 'giphydb'
    });
    
    connection.connect((err) => {
      if (err) {
        console.error(`Error: ${err.message}`);
        process.exit(1);
      } else {
        console.log('MySQL Connected');
      }
    });
    
    return connection;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Supabase connection
const connectSupabase = async () => {
  try {
    // Test the connection by fetching users table info
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .limit(1);

    if (error) {
      console.error(`Supabase connection error: ${error.message}`);
      // Don't exit here as the table might not exist yet
    } else {
      console.log('Supabase Connected');
    }
    
    return supabase;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Mock database connection for testing purposes
console.log('Using in-memory storage for testing');

// Mock connection object
const dbConnection = {
  then: (callback) => {
    console.log('Mock database connected');
    callback && callback();
    return this;
  }
};

module.exports = connectSupabase;
