import { z } from "zod";

// 日本の電話番号形式（ハイフンあり/なし両対応）
const phoneRegex = /^(0\d{1,4}-?\d{1,4}-?\d{3,4}|0\d{9,10})$/;
// 日付形式（YYYY-MM-DD）
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const customerSchema = z.object({
  name: z.string().min(1, "名前を入力してください").max(100, "名前は100文字以内です"),
  nameKana: z.string().max(100, "フリガナは100文字以内です").optional(),
  phone: z.string()
    .refine((val) => !val || phoneRegex.test(val.replace(/-/g, "").replace(/ /g, "")), {
      message: "有効な電話番号を入力してください（例: 090-1234-5678）",
    })
    .optional()
    .or(z.literal("")),
  email: z.string()
    .email("有効なメールアドレスを入力してください")
    .max(255, "メールアドレスは255文字以内です")
    .optional()
    .or(z.literal("")),
  birthDate: z.string()
    .refine((val) => !val || dateRegex.test(val), {
      message: "日付はYYYY-MM-DD形式で入力してください",
    })
    .optional()
    .or(z.literal("")),
  memo: z.string().max(1000, "メモは1000文字以内です").optional(),
});

export const visitSchema = z.object({
  customerId: z.string().min(1, "顧客IDが必要です"),
  visitDate: z.string().min(1, "来店日を入力してください"),
  menuName: z.string().min(1, "メニュー名を入力してください"),
  amount: z.number().min(0, "金額は0以上で入力してください"),
  memo: z.string().optional(),
});

export const visitUpdateSchema = z.object({
  visitDate: z.string().min(1, "来店日を入力してください").optional(),
  menuName: z.string().min(1, "メニュー名を入力してください").optional(),
  amount: z.number().min(0, "金額は0以上で入力してください").optional(),
  memo: z.string().optional().nullable(),
});

export type CustomerInput = z.infer<typeof customerSchema>;
export type VisitInput = z.infer<typeof visitSchema>;
export type VisitUpdateInput = z.infer<typeof visitUpdateSchema>;
