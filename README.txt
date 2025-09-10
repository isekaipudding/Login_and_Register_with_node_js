3번째 개인 프로젝트입니다.
여기서부터 난이도가 수직 상승한 느낌이 듭니다.
아무래도 node.js로 CRUD + MVC + service + repository를 함께 고려해야 하기 때문입니다.
+ view 역할은 client(React.js)가 맡기로 했습니다.

+ 이 프로젝트는 그냥 node.js로 하면 그만인 줄 알았는데...
이 때 저는 몰랐죠. Express.js, React.js를 사용해서 난이도가 어마어마하게 어려울 줄은...
GPT-5 + Cursor AI의 힘을 빌려서 수많은 시도 끝에 CRUD 테스트 성공했습니다!

[VS Code에서 프로젝트 구조를 파악할 수 있는 명령어]
tree /F /A > structure.txt

1. db 폴더 안에 있는 connectDB.js에서
  user: process.env.DB_USER || 'user_id',
  password: process.env.DB_PASS || 'user_password',
  database: process.env.DB_NAME || 'user_DB_name',
여기에 MySQL의 아이디와 비밀번호를 입력합니다.
... 라고 했으나 제가 소스 코드를 수정하여 굳이 안 해도 됩니다.
2. .env.example 파일 안에 있는
DB_USER=user_id
DB_PASS=user_password
DB_NAME=user_DB_name
여기서 MySQL의 아이디와 비밀번호, 그리고 DB 이름을 입력합니다.
그 뒤 .env.example 파일 안에 있는 소스 코드를 그대로 .env 파일 생성해서 복붙해주세요.
3. 프로젝트 폴더 루트 부분에서 Terminal에 "npm run dev:all" 실헹
4. Terminal에서 다음과 같은 메시지가 뜨면 성공적으로 애플리케이션 실행된 것입니다.
[dev] ✅ Express running at http://localhost:3000
[dev] ✅ MySQL 연결 성공
5. http://localhost:5173/ <- 여기에 접속해서 CRUD 작업을 시작해보세요!

client 폴더의 node_modules 폴더가 존재하지 않습니다.
자세한 내용은 for_beginner.txt에 확인해주세요.