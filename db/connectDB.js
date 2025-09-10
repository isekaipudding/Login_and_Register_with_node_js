import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'user_id',
  password: process.env.DB_PASS || 'user_password',
  database: process.env.DB_NAME || 'user_DB_name',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

// 연결 테스트
pool.getConnection()
  .then(connection => {
    console.log('✅ MySQL 연결 성공');
    connection.release();
  })
  .catch(err => {
    console.error('❌ MySQL 연결 실패:', err.message);
  });

export default pool;
