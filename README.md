# Login and Register System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

HTML/CSS/Node.js(+Express)/MySQL 기반 회원 CRUD 시스템

## 🏗️ 아키텍처

- **프론트엔드**: React (Vite) - 뷰 레이어
- **백엔드**: Express (ESM) - 컨트롤러/서비스/리포지토리/DB 레이어
- **데이터베이스**: MySQL
- **암호화**: bcrypt

## 📁 폴더 구조

```
.
├── app.js                    # Express 서버 메인
├── package.json              # 루트 의존성
├── database.sql              # DB 스키마
├── controller/
│   └── RESTcontroller.js     # API 라우터
├── service/
│   └── functions.js          # 비즈니스 로직
├── repository/
│   └── dao.js               # 데이터 액세스
├── model/
│   └── dto.js               # 데이터 전송 객체
├── db/
│   └── connectDB.js         # MySQL 연결
└── client/                  # React 앱
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        └── App.css
```

## 🚀 설치 및 실행

### 1. 의존성 설치

```bash
# 루트 의존성 설치
npm install

# React 클라이언트 의존성 설치
cd client
npm install
cd ..
```

### 2. 환경 변수 설정

`.env` 파일을 생성하고 다음 내용을 추가하세요:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_user
DB_PASS=your_password
DB_NAME=node_js_register
BCRYPT_ROUNDS=12
```

### 3. 데이터베이스 설정

MySQL에서 다음 명령을 실행하세요:

```bash
mysql -u your_user -p < database.sql
```

### 4. 개발 서버 실행

```bash
# 백엔드만 실행
npm run dev

# React 개발 서버만 실행
npm run dev:client

# 백엔드 + React 동시 실행
npm run dev:all
```

### 5. 프로덕션 빌드

```bash
# React 빌드
npm run build:client

# 프로덕션 서버 실행
npm start
```

## 📡 API 엔드포인트

### 1. 중복 확인
```
GET /api/users/check-duplicate?username=&email=
```

### 2. 회원가입
```
POST /api/users/register
```

### 3. 로그인
```
POST /api/users/login
```

### 4. 프로필 수정
```
PATCH /api/users/me
```

### 5. 회원탈퇴
```
DELETE /api/users/me
```

### 6. 헬스체크
```
GET /api/health
```

## 🔐 보안 기능

- **비밀번호 해시화**: bcrypt 사용 (라운드 수 환경변수로 설정)
- **SQL 인젝션 방지**: Prepared Statements 사용
- **입력 검증**: 서비스 레이어에서 모든 입력 검증
- **에러 처리**: 일관된 JSON 응답 형식

## 📱 React 클라이언트

- **개발 서버**: http://localhost:5173
- **프록시**: `/api` 요청을 백엔드로 자동 전달
- **반응형 디자인**: 모바일 친화적 UI
- **상태 관리**: React Hooks 사용

## 🎯 주요 기능

- ✅ 회원가입 (입력 검증, 중복 확인, 비밀번호 해시화)
- ✅ 로그인 (사용자명/이메일 로그인, 비밀번호 검증)
- ✅ 프로필 수정 (부분 업데이트, 비밀번호 변경)
- ✅ 회원탈퇴 (안전 확인)
- ✅ 중복 확인 (사용자명, 이메일)
- ✅ 에러 처리 (일관된 응답 형식)

## 🛠️ 기술 스택

- **백엔드**: Node.js, Express, MySQL2
- **프론트엔드**: React, Vite
- **암호화**: bcrypt
- **개발 도구**: nodemon, concurrently

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 [`LICENSE`](LICENSE) 파일을 참고하세요.

```text
MIT License

Copyright (c) 2025 YOUR_NAME

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
