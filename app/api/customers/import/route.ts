import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { unauthorized, badRequest, success, handleApiError } from "@/lib/api-utils";

interface CSVRow {
  name: string;
  nameKana?: string;
  phone?: string;
  email?: string;
  birthDate?: string;
  memo?: string;
}

function parseCSV(csvText: string): CSVRow[] {
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return []; // ヘッダー + 1行以上必要

  const headers = parseCSVLine(lines[0]);
  const rows: CSVRow[] = [];

  // ヘッダーのインデックスを取得
  const nameIndex = headers.findIndex((h) => h === "名前" || h.toLowerCase() === "name");
  const nameKanaIndex = headers.findIndex((h) => h === "フリガナ" || h.toLowerCase() === "namekana");
  const phoneIndex = headers.findIndex((h) => h === "電話番号" || h.toLowerCase() === "phone");
  const emailIndex = headers.findIndex((h) => h === "メールアドレス" || h.toLowerCase() === "email");
  const birthDateIndex = headers.findIndex((h) => h === "生年月日" || h.toLowerCase() === "birthdate");
  const memoIndex = headers.findIndex((h) => h === "メモ" || h.toLowerCase() === "memo");

  if (nameIndex === -1) {
    throw new Error("名前列が見つかりません");
  }

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const name = values[nameIndex]?.trim();

    if (!name) continue; // 名前が空の行はスキップ

    rows.push({
      name,
      nameKana: nameKanaIndex >= 0 ? values[nameKanaIndex]?.trim() : undefined,
      phone: phoneIndex >= 0 ? values[phoneIndex]?.trim() : undefined,
      email: emailIndex >= 0 ? values[emailIndex]?.trim() : undefined,
      birthDate: birthDateIndex >= 0 ? values[birthDateIndex]?.trim() : undefined,
      memo: memoIndex >= 0 ? values[memoIndex]?.trim() : undefined,
    });
  }

  return rows;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        current += '"';
        i++; // 次の " をスキップ
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        result.push(current);
        current = "";
      } else {
        current += char;
      }
    }
  }
  result.push(current);

  return result;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return unauthorized();
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return badRequest("ファイルが必要です");
    }

    // ファイル内容を読み込み
    const text = await file.text();
    // BOMを除去
    const csvText = text.replace(/^\uFEFF/, "");

    let rows: CSVRow[];
    try {
      rows = parseCSV(csvText);
    } catch (e) {
      return badRequest(e instanceof Error ? e.message : "CSVの解析に失敗しました");
    }

    if (rows.length === 0) {
      return badRequest("インポートするデータがありません");
    }

    // 既存顧客の名前を一括取得（N+1対策）
    const existingCustomers = await prisma.customer.findMany({
      where: {
        userId: user.id,
        name: { in: rows.map((r) => r.name) },
      },
      select: { name: true },
    });
    const existingNames = new Set(existingCustomers.map((c) => c.name));

    // 新規顧客のみフィルタリング
    const newRows = rows.filter((row) => !existingNames.has(row.name));
    const skippedCount = rows.length - newRows.length;

    // バルクインサート（トランザクション内で実行）
    const results = {
      imported: 0,
      skipped: skippedCount,
      errors: [] as string[],
    };

    if (newRows.length > 0) {
      try {
        await prisma.$transaction(async (tx) => {
          for (const row of newRows) {
            try {
              await tx.customer.create({
                data: {
                  userId: user.id,
                  name: row.name,
                  nameKana: row.nameKana || null,
                  phone: row.phone || null,
                  email: row.email || null,
                  birthDate: row.birthDate ? new Date(row.birthDate) : null,
                  memo: row.memo || null,
                },
              });
              results.imported++;
            } catch (e) {
              results.errors.push(`${row.name}: ${e instanceof Error ? e.message : "エラー"}`);
            }
          }
        });
      } catch (e) {
        return handleApiError(e, "トランザクション中にエラーが発生しました");
      }
    }

    return success({
      success: true,
      imported: results.imported,
      skipped: results.skipped,
      errors: results.errors,
    });
  } catch (error) {
    return handleApiError(error, "インポートに失敗しました");
  }
}
