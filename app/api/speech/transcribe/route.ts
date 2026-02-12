import { NextRequest } from "next/server";
import Groq from "groq-sdk";
import { env } from "@/lib/env";
import { badRequest, success, handleApiError } from "@/lib/api-utils";

const ALLOWED_EXTENSIONS = [".mp3", ".mp4", ".m4a", ".wav", ".webm", ".ogg", ".flac"];
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export async function POST(request: NextRequest) {
  try {
    // GROQ_API_KEY のチェック
    if (!env.GROQ_API_KEY) {
      return badRequest("音声認識機能が設定されていません。GROQ_API_KEYを設定してください。");
    }

    const formData = await request.formData();
    const audio = formData.get("audio") as File | null;

    if (!audio) {
      return badRequest("音声ファイルが必要です");
    }

    // ファイル拡張子チェック
    const filename = audio.name || "audio.wav";
    const ext = filename.includes(".")
      ? "." + filename.split(".").pop()?.toLowerCase()
      : "";

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return badRequest(`非対応のファイル形式です。対応形式: ${ALLOWED_EXTENSIONS.join(", ")}`);
    }

    // ファイルサイズチェック
    if (audio.size > MAX_FILE_SIZE) {
      return badRequest(`ファイルサイズが大きすぎます。最大: ${MAX_FILE_SIZE / (1024 * 1024)}MB`);
    }

    // Groq APIで文字起こし
    const groq = new Groq({
      apiKey: env.GROQ_API_KEY,
    });

    const transcription = await groq.audio.transcriptions.create({
      file: audio,
      model: "whisper-large-v3",
      language: "ja",
      temperature: 0,
      response_format: "verbose_json",
    });

    const result = transcription as unknown as {
      text: string;
      language?: string;
      duration?: number;
    };

    return success({
      success: true,
      text: result.text,
      language: result.language ?? "ja",
      duration: result.duration ?? null,
      filename,
    });
  } catch (error) {
    return handleApiError(error, "文字起こしに失敗しました");
  }
}
