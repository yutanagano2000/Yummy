import { z } from "zod";

export const menuSchema = z.object({
  name: z.string().min(1, "メニュー名は必須です"),
  price: z.number().min(0, "価格は0以上で入力してください").default(0),
  duration: z.number().min(1, "所要時間は1分以上で入力してください").default(60),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.number().default(0),
});

export const menuUpdateSchema = z.object({
  name: z.string().min(1, "メニュー名は必須です").optional(),
  price: z.number().min(0, "価格は0以上で入力してください").optional(),
  duration: z.number().min(1, "所要時間は1分以上で入力してください").optional(),
  description: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().optional(),
});

export type MenuInput = z.infer<typeof menuSchema>;
export type MenuUpdateInput = z.infer<typeof menuUpdateSchema>;
