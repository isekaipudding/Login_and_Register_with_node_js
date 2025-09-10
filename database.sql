-- 데이터베이스 생성
CREATE DATABASE IF NOT EXISTS node_js_register
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE node_js_register;

-- users 테이블 생성
CREATE TABLE IF NOT EXISTS users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(32) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  name VARCHAR(50) NOT NULL,
  birthdate DATE NOT NULL,
  address VARCHAR(255),
  email VARCHAR(100) NOT NULL UNIQUE,
  gender ENUM('M','F','U') DEFAULT 'U',
  pw_question VARCHAR(255) NOT NULL,
  pw_answer_hash VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 테이블 생성 확인
DESCRIBE users;
