const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// PostgreSQL 연결 설정
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "memo_app",
  password: "dkffprtksemfh34*",
  port: 5432,
});

// 서버 확인용
app.get("/health", (req, res) => {
  res.send("서버 정상 작동");
});

// DB 연결 확인용
app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "DB 연결 성공",
      time: result.rows[0].now,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "DB 연결 실패",
      error: error.message,
    });
  }
});

// 메모 목록 조회
app.get("/memo", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM memos ORDER BY id DESC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "메모 조회 실패",
      error: error.message,
    });
  }
});

// 메모 저장
app.post("/memo", async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "메모 내용을 입력하세요.",
      });
    }

    const result = await pool.query(
      "INSERT INTO memos (content) VALUES ($1) RETURNING *",
      [content]
    );

    res.json({
      message: "메모 저장 완료",
      memo: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "메모 저장 실패",
      error: error.message,
    });
  }
});

// 메모 수정
app.put("/memo/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "수정할 메모 내용을 입력하세요.",
      });
    }

    const result = await pool.query(
      "UPDATE memos SET content = $1 WHERE id = $2 RETURNING *",
      [content, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "수정할 메모를 찾을 수 없습니다.",
      });
    }

    res.json({
      message: "메모 수정 완료",
      memo: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "메모 수정 실패",
      error: error.message,
    });
  }
});

// 메모 삭제
app.delete("/memo/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    await pool.query(
      "DELETE FROM memos WHERE id = $1",
      [id]
    );

    res.json({
      message: "메모 삭제 완료",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "메모 삭제 실패",
      error: error.message,
    });
  }
});

app.listen(3000, () => {
  console.log("서버 실행 중: http://localhost:3000");
});