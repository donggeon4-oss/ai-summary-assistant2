import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// -----------------------------
//      AI 요청 처리
// -----------------------------
app.post("/generate", async (req, res) => {
  const { userInput, mode, length } = req.body;

  let style = "";
  if (length === "short") style = "아주 짧고 핵심만 간단하게.";
  if (length === "normal") style = "보통 길이로 자연스럽게.";
  if (length === "long") style = "좀 더 자세하고 길게.";

  const warmTone =
    "전체 문장은 너무 딱딱하거나 기계적이지 않게, 사람이 친절하게 설명해주는 느낌으로, 부드럽고 자연스럽게 작성해줘.";

  let prompt = "";

  if (mode === "summary")
    prompt = `다음 내용을 ${style} 따뜻하고 부드러운 톤으로 요약해줘. ${warmTone}\n\n${userInput}`;

  if (mode === "email")
    prompt = `아래 내용을 기반으로, 정중하면서도 따뜻한 톤의 이메일을 작성해줘. ${warmTone}\n\n${userInput}`;

  if (mode === "reply")
    prompt = `다음 메시지에 대해, 상대가 기분 좋게 받아들일 수 있는 따뜻하고 자연스러운 답장을 만들어줘. ${warmTone}\n\n${userInput}`;

  if (mode === "report")
    prompt = `아래 내용을 바탕으로 1페이지 분량의 보고서를 작성해줘. 너무 딱딱하지 않고, 읽기 편한 따뜻한 톤으로. ${warmTone}\n\n${userInput}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 400
    });

    // 🌟 안전하게 result 추출 (undefined 방지)
    const result =
      response?.choices?.[0]?.message?.content ||
      response?.choices?.[0]?.content?.[0]?.text ||
      response?.choices?.[0]?.content ||
      "결과를 불러오지 못했습니다.";

    return res.json({ result });

  } catch (error) {
    console.error("🔥 OpenAI Error 발생:", error);

    // 에러 내용도 사용자에게 보내서 확인 가능하게
    return res.json({
      result: `서버 오류가 발생했습니다.\nError: ${error.message || "Unknown Error"}`
    });
  }
});

// -----------------------------
//      정적 파일 제공
// -----------------------------
app.use(express.static("public"));

// -----------------------------
//      서버 실행
// -----------------------------
app.listen(3000, () => {
  console.log("🚀 Server is running on port 3000");
});
