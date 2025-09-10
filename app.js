import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import usersRouter from "./controller/RESTcontroller.js";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 공통 미들웨어
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API 라우트
app.use("/api/users", usersRouter);

// 헬스체크
app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// 정적 서빙: client/dist 있으면 React 빌드, 없으면 기존 view/
const reactBuildDir = path.join(__dirname, "client", "dist");
if (fs.existsSync(reactBuildDir)) {
  app.use(express.static(reactBuildDir));
  app.get("*", (req, res) => {
    res.sendFile(path.join(reactBuildDir, "index.html"));
  });
} else {
  app.use(express.static(path.join(__dirname, "view")));
}

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: { message: err.message || "Server Error" } });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`✅ Express running at http://localhost:${port}`);
});
